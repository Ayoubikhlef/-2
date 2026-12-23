/**
 * Shared near-viewport loader.
 *
 * Previously every TiltedCard attached its own scroll/resize listener and
 * called getBoundingClientRect inside the event handler. With a dozen cards
 * that meant a dozen layout reads per scroll event and a visible forced
 * reflow on phones. This module keeps one passive listener pair, reads all
 * pending rectangles together inside a single rAF, then notifies the cards
 * that entered the preload margin.
 */

type Entry = {
  node: Element;
  callback: () => void;
};

const entries = new Set<Entry>();
let listening = false;
let scheduled = false;
let rafId = 0;

const MARGIN = 300;

function removeListeners(): void {
  if (!listening) return;
  listening = false;
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', schedule);
}

function addListeners(): void {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
}

function check(): void {
  scheduled = false;
  if (!entries.size) {
    removeListeners();
    return;
  }

  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
  const ready: Entry[] = [];

  for (const entry of entries) {
    if (!entry.node.isConnected) {
      entries.delete(entry);
      continue;
    }
    const rect = entry.node.getBoundingClientRect();
    if (rect.top < viewportHeight + MARGIN && rect.bottom > -MARGIN) {
      ready.push(entry);
    }
  }

  for (const entry of ready) {
    entries.delete(entry);
    entry.callback();
  }

  if (!entries.size) removeListeners();
}

function schedule(): void {
  if (scheduled) return;
  scheduled = true;
  if (typeof window.requestAnimationFrame === 'function') {
    rafId = window.requestAnimationFrame(check);
  } else {
    window.setTimeout(check, 16);
  }
}

export function whenNearViewport(node: Element, callback: () => void): () => void {
  const entry: Entry = { node, callback };
  entries.add(entry);
  addListeners();
  schedule();

  return () => {
    entries.delete(entry);
    if (!entries.size) {
      removeListeners();
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      scheduled = false;
    }
  };
}
