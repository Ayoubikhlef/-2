import { useEffect, useRef, useState } from 'react';
import styles from './Cursor.module.css';

export function Cursor() {
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  );
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    if (!dot) return;
    const root = document.documentElement;
    root.dataset.cursor = 'fine';

    let raf = 0;
    let lastTime = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let started = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = lastTime ? now - lastTime : 16.67;
      lastTime = now;
      const k = 1 - Math.pow(0.7, dt / 16.67);
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      dot.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    };

    const onMove = (event: PointerEvent) => {
      tx = event.clientX;
      ty = event.clientY;
      if (!started) {
        started = true;
        cx = tx;
        cy = ty;
        lastTime = 0;
        dot.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      }
      dot.style.opacity = '1';
    };

    const onOut = (event: MouseEvent) => {
      if (!event.relatedTarget) dot.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove);
    document.addEventListener('mouseout', onOut);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onOut);
      delete root.dataset.cursor;
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={dotRef}
      className={styles.cursor}
      data-cursor-dot
      aria-hidden="true"
    />
  );
}
