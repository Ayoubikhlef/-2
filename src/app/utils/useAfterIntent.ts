import { useEffect, useState } from 'react';

/**
 * Becomes true after the first sign of visitor intent (scroll, touch, pointer,
 * key) or after a fallback delay. Used to keep floating widgets (WhatsApp
 * bubble, AI assistant) off the initial mobile critical path while still
 * appearing almost instantly as soon as someone interacts with the page.
 */
export function useAfterIntent(delay = 6000): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    let timer = 0;
    const trigger = () => setReady(true);
    const events: Array<keyof WindowEventMap> = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'];
    for (const event of events) {
      window.addEventListener(event, trigger, { passive: true, once: true });
    }
    timer = window.setTimeout(trigger, delay);
    return () => {
      window.clearTimeout(timer);
      for (const event of events) {
        window.removeEventListener(event, trigger);
      }
    };
  }, [ready, delay]);

  return ready;
}
