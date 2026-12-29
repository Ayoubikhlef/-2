import { useEffect, useRef, useState } from 'react';
import { Loader2, RotateCw } from 'lucide-react';

/**
 * Cloudflare Turnstile widget for the customer sign-in form.
 *
 * The widget is optional at build time: when VITE_TURNSTILE_SITE_KEY is not
 * set the component renders nothing and the API skips verification, so local
 * development and preview builds keep working. The matching secret lives only
 * in the server environment.
 */

type TurnstileLanguage = 'ar' | 'fr' | 'en';

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export const TURNSTILE_SITE_KEY = String(
  (import.meta as any).env?.VITE_TURNSTILE_SITE_KEY || ''
).trim();

export const TURNSTILE_ENABLED = Boolean(TURNSTILE_SITE_KEY);

const SCRIPT_ID = 'aos-turnstile-script';
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const SCRIPT_TIMEOUT_MS = 12_000;

let loaderPromise: Promise<TurnstileApi> | null = null;

/**
 * Warm up the Cloudflare script before the user focuses/needs the widget so
 * the challenge is already ready by the time they submit the form.
 */
export function preloadTurnstile(): void {
  if (typeof window === 'undefined' || !TURNSTILE_SITE_KEY) return;
  void loadTurnstileScript().catch(() => {
    /* the widget shows its own retry UI if a later attempt also fails */
  });
}

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') return Promise.reject(new Error('NO_WINDOW'));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise<TurnstileApi>((resolve, reject) => {
    // A tag left behind by an earlier failed attempt never fires load/error
    // again; remove it so a retry starts a clean request.
    document.getElementById(SCRIPT_ID)?.remove();

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = SCRIPT_SRC;
    script.async = true;

    let settled = false;
    const timer = window.setTimeout(() => {
      fail(new Error('TURNSTILE_LOAD_TIMEOUT'));
    }, SCRIPT_TIMEOUT_MS);

    function cleanup() {
      window.clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
    }

    function fail(error: Error) {
      if (settled) return;
      settled = true;
      cleanup();
      loaderPromise = null;
      script.remove();
      reject(error);
    }

    function succeed() {
      if (settled) return;
      if (!window.turnstile) {
        fail(new Error('TURNSTILE_API_MISSING'));
        return;
      }
      settled = true;
      cleanup();
      resolve(window.turnstile);
    }

    script.onload = succeed;
    script.onerror = () => fail(new Error('TURNSTILE_LOAD_FAILED'));
    document.head.appendChild(script);
  });

  return loaderPromise;
}

const STATUS_COPY: Record<TurnstileLanguage, { loading: string; retry: string }> = {
  ar: { loading: 'جارٍ تجهيز التحقق الأمني…', retry: 'إعادة المحاولة' },
  fr: { loading: 'Préparation de la vérification de sécurité…', retry: 'Réessayer' },
  en: { loading: 'Preparing the security check…', retry: 'Retry' },
};

const LOAD_ERROR: Record<TurnstileLanguage, string> = {
  ar: 'تعذّر تحميل التحقق الأمني. تحقق من اتصالك ثم أعد المحاولة.',
  fr: 'Impossible de charger la vérification de sécurité. Vérifiez votre connexion puis réessayez.',
  en: 'The security check could not load. Check your connection and try again.',
};

type WidgetStatus = 'loading' | 'ready' | 'failed';

export function TurnstileWidget({
  language,
  onToken,
  action = 'customer-login',
  resetKey = 0,
  className = '',
  show = true,
}: {
  language: TurnstileLanguage;
  onToken: (token: string) => void;
  action?: string;
  resetKey?: number;
  className?: string;
  /** Only mount the widget when true (kept for callers that hide the form). */
  show?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<string | null>(null);
  const tokenHandler = useRef(onToken);
  tokenHandler.current = onToken;
  const [status, setStatus] = useState<WidgetStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!show || !TURNSTILE_SITE_KEY) return;
    let cancelled = false;
    setStatus('loading');

    const removeWidget = () => {
      if (widgetRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetRef.current);
        } catch {
          /* the widget was already removed */
        }
      }
      widgetRef.current = null;
    };

    removeWidget();

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        removeWidget();
        widgetRef.current = turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: 'light',
          appearance: 'always',
          language,
          action,
          callback: (token: string) => tokenHandler.current(token),
          'expired-callback': () => tokenHandler.current(''),
          'timeout-callback': () => tokenHandler.current(''),
          'error-callback': () => {
            tokenHandler.current('');
            if (!cancelled) setStatus('failed');
            return true;
          },
        });
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('failed');
      });

    return () => {
      cancelled = true;
      removeWidget();
      // Drop any token tied to the removed widget so a stale token is never
      // submitted after a reset, error or mode switch.
      tokenHandler.current('');
    };
  }, [action, attempt, language, resetKey, show]);

  if (!TURNSTILE_SITE_KEY || !show) return null;

  const copy = STATUS_COPY[language];

  return (
    <div className={`flex min-h-[65px] flex-col items-center justify-center gap-1 ${className}`}>
      <div className="relative flex min-h-[65px] w-full items-center justify-center">
        <div ref={containerRef} className={status === 'ready' ? '' : 'invisible'} />
        {status === 'loading' && (
          <p className="absolute inset-0 flex items-center justify-center gap-2 text-center text-[12px] font-medium text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            {copy.loading}
          </p>
        )}
        {status === 'failed' && (
          <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center">
            <p className="text-[11px] font-medium leading-relaxed text-rose-300">
              {LOAD_ERROR[language]}
            </p>
            <button
              type="button"
              onClick={() => setAttempt((value) => value + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11.5px] font-semibold text-slate-200 transition hover:border-sky-400/45 hover:bg-white/10 hover:text-white"
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              {copy.retry}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
