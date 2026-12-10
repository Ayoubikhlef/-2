/**
 * Small resilience toolkit for outbound calls.
 *
 * Render's free instance is a single, memory-limited process: one slow
 * provider (Telegram, Resend, PayPal, an AI endpoint) must never hold request
 * handlers open indefinitely or keep retrying while the provider is down.
 * Everything here is dependency-free and safe to use from any service.
 */

export type CircuitState = 'closed' | 'open' | 'half-open';

type BreakerOptions = {
  failureThreshold?: number;
  cooldownMs?: number;
  halfOpenSuccesses?: number;
};

type BreakerSnapshot = {
  name: string;
  state: CircuitState;
  failures: number;
  openedAt: number | null;
  nextAttemptAt: number | null;
  totalSuccesses: number;
  totalFailures: number;
  rejected: number;
};

export class CircuitOpenError extends Error {
  readonly code = 'CIRCUIT_OPEN';
  readonly retryAfterMs: number;

  constructor(name: string, retryAfterMs: number) {
    super(`Circuit "${name}" is open; retry in ${Math.ceil(retryAfterMs / 1000)}s`);
    this.name = 'CircuitOpenError';
    this.retryAfterMs = retryAfterMs;
  }
}

export class UpstreamTimeoutError extends Error {
  readonly code = 'UPSTREAM_TIMEOUT';

  constructor(label: string, timeoutMs: number) {
    super(`${label} timed out after ${timeoutMs}ms`);
    this.name = 'UpstreamTimeoutError';
  }
}

class CircuitBreaker {
  private state: CircuitState = 'closed';
  private failures = 0;
  private openedAt: number | null = null;
  private halfOpenSuccesses = 0;
  private totalSuccesses = 0;
  private totalFailures = 0;
  private rejected = 0;

  constructor(
    private readonly name: string,
    private readonly options: Required<BreakerOptions>
  ) {}

  private transitionTo(next: CircuitState) {
    if (this.state === next) return;
    this.state = next;
    if (next === 'open') {
      this.openedAt = Date.now();
      this.halfOpenSuccesses = 0;
    }
    if (next === 'closed') {
      this.failures = 0;
      this.openedAt = null;
      this.halfOpenSuccesses = 0;
    }
  }

  canRequest(): { allowed: boolean; retryAfterMs: number } {
    if (this.state === 'closed') return { allowed: true, retryAfterMs: 0 };

    if (this.state === 'open') {
      const elapsed = Date.now() - (this.openedAt || 0);
      if (elapsed >= this.options.cooldownMs) {
        this.transitionTo('half-open');
        return { allowed: true, retryAfterMs: 0 };
      }
      this.rejected += 1;
      return {
        allowed: false,
        retryAfterMs: Math.max(0, this.options.cooldownMs - elapsed),
      };
    }

    // Half-open: allow a single probe at a time. The caller reports the
    // outcome through onSuccess/onFailure before the next request arrives.
    return { allowed: true, retryAfterMs: 0 };
  }

  onSuccess() {
    this.totalSuccesses += 1;
    if (this.state === 'half-open') {
      this.halfOpenSuccesses += 1;
      if (this.halfOpenSuccesses >= this.options.halfOpenSuccesses) {
        this.transitionTo('closed');
      }
      return;
    }
    this.failures = 0;
  }

  onFailure() {
    this.totalFailures += 1;
    if (this.state === 'half-open') {
      this.transitionTo('open');
      return;
    }
    this.failures += 1;
    if (this.failures >= this.options.failureThreshold) {
      this.transitionTo('open');
    }
  }

  snapshot(): BreakerSnapshot {
    return {
      name: this.name,
      state: this.state,
      failures: this.failures,
      openedAt: this.openedAt,
      nextAttemptAt:
        this.state === 'open' && this.openedAt
          ? this.openedAt + this.options.cooldownMs
          : null,
      totalSuccesses: this.totalSuccesses,
      totalFailures: this.totalFailures,
      rejected: this.rejected,
    };
  }
}

const breakers = new Map<string, CircuitBreaker>();

export function getCircuitBreaker(name: string, options: BreakerOptions = {}) {
  const existing = breakers.get(name);
  if (existing) return existing;
  const breaker = new CircuitBreaker(name, {
    failureThreshold: options.failureThreshold ?? 5,
    cooldownMs: options.cooldownMs ?? 30_000,
    halfOpenSuccesses: options.halfOpenSuccesses ?? 1,
  });
  breakers.set(name, breaker);
  return breaker;
}

export function circuitSnapshots(): BreakerSnapshot[] {
  return [...breakers.values()].map((breaker) => breaker.snapshot());
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function jitter(ms: number): number {
  const spread = Math.max(1, Math.floor(ms * 0.2));
  return ms - spread + Math.floor(Math.random() * spread * 2);
}

export type FetchResilienceOptions = {
  /** Label used in logs and errors. */
  label?: string;
  /** Hard per-attempt timeout. Default 10s. */
  timeoutMs?: number;
  /** Total attempts, including the first one. Default 1. */
  attempts?: number;
  /** Base delay before retrying. Default 400ms. */
  retryDelayMs?: number;
  /** Circuit breaker name. Omit to disable the breaker. */
  breaker?: string;
  /** Status codes treated as transient. Default: 408, 425, 429, 500-599. */
  retryStatuses?: number[];
  /** Optional caller signal. The timeout signal wins when it fires first. */
  signal?: AbortSignal | null;
};

function isTransientStatus(status: number, statuses: number[]): boolean {
  return statuses.includes(status) || status >= 500;
}

/**
 * fetch() with a per-attempt timeout, bounded retries and an optional circuit
 * breaker. The response body is left unread for the caller.
 *
 * Retries default to one attempt because many callers are POST webhooks where
 * a blind retry could duplicate a message. Read-only callers can pass
 * `attempts: 2`.
 */
export async function fetchWithResilience(
  input: string | URL,
  init: RequestInit = {},
  options: FetchResilienceOptions = {}
): Promise<Response> {
  const label = options.label || String(input);
  const timeoutMs = options.timeoutMs ?? 10_000;
  const attempts = Math.max(1, Math.floor(options.attempts ?? 1));
  const retryDelayMs = options.retryDelayMs ?? 400;
  const retryStatuses = options.retryStatuses ?? [408, 425, 429];
  const breaker = options.breaker ? getCircuitBreaker(options.breaker) : null;

  if (breaker) {
    const gate = breaker.canRequest();
    if (!gate.allowed) {
      throw new CircuitOpenError(options.breaker || 'upstream', gate.retryAfterMs);
    }
  }

  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    if (options.signal) {
      if (options.signal.aborted) controller.abort();
      else options.signal.addEventListener('abort', onAbort, { once: true });
    }
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(input, { ...init, signal: controller.signal });

      if (response.ok || !isTransientStatus(response.status, retryStatuses)) {
        breaker?.onSuccess();
        return response;
      }

      lastError = new Error(`${label} returned HTTP ${response.status}`);
      // Drain the body so the connection can be reused; the caller only gets
      // the final response, which still has its body available.
      await response.arrayBuffer().catch(() => undefined);

      if (attempt < attempts) {
        await sleep(jitter(retryDelayMs * attempt));
        continue;
      }
    } catch (err) {
      lastError = err;
      const timedOut =
        controller.signal.aborted ||
        (err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError'));

      if (timedOut) {
        lastError = new UpstreamTimeoutError(label, timeoutMs);
      }

      if (attempt < attempts) {
        await sleep(jitter(retryDelayMs * attempt));
        continue;
      }
    } finally {
      clearTimeout(timer);
      if (options.signal) options.signal.removeEventListener('abort', onAbort);
    }
  }

  breaker?.onFailure();
  throw lastError instanceof Error ? lastError : new Error(`${label} failed`);
}

/**
 * Single-flight helper. Concurrent callers asking for the same key share one
 * promise, which prevents a cold cache from stampeding the database or a
 * provider with identical work.
 */
const inFlight = new Map<string, Promise<unknown>>();

export function singleFlight<T>(key: string, task: () => Promise<T>): Promise<T> {
  const existing = inFlight.get(key);
  if (existing) return existing as Promise<T>;
  const promise = task().finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, promise);
  return promise;
}

/** Bounded retry for code that does not use fetch. */
export async function retry<T>(
  task: () => Promise<T>,
  options: { attempts?: number; delayMs?: number; label?: string } = {}
): Promise<T> {
  const attempts = Math.max(1, Math.floor(options.attempts ?? 3));
  const delayMs = options.delayMs ?? 300;
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await task();
    } catch (err) {
      lastError = err;
      if (attempt < attempts) await sleep(jitter(delayMs * attempt));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`${options.label || 'task'} failed after ${attempts} attempts`);
}
