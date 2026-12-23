import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Defers mounting below-the-fold sections until they approach the viewport.
 * Keeps the homepage critical path free of their JS and network calls, while
 * the reserved min-height keeps the scroll position stable. While hidden the
 * wrapper owns the section's anchor id so header links can still scroll to it.
 */
export function NearViewport({
  children,
  id,
  eager = false,
  rootMargin = '700px 0px',
  minHeight = 360,
}: {
  children: ReactNode;
  id?: string;
  eager?: boolean;
  rootMargin?: string;
  minHeight?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(eager);

  useEffect(() => {
    if (eager) setVisible(true);
  }, [eager]);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, visible]);

  return (
    <div
      ref={ref}
      id={visible ? undefined : id}
      data-near-viewport={visible ? undefined : 'pending'}
      style={visible ? undefined : { minHeight }}
    >
      {visible ? children : null}
    </div>
  );
}
