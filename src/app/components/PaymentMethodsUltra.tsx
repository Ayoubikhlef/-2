'use client';

import { type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent, useEffect, useRef } from 'react';

export interface PaymentMethodOption<T extends string = string> {
  id: T;
  label: string;
  description: string;
  colors: [string, string];
  tag: string;
  /** Extra fee note appended to the row description. */
  fee?: string;
  /** Small pill shown next to the title (e.g. "Coming soon"). */
  badge?: string;
  disabled?: boolean;
  /** Show the cash variant of the card face instead of a payment card. */
  cash?: { currency: string; note: string };
}

interface Props<T extends string> {
  options: PaymentMethodOption<T>[];
  selected: T | null;
  onSelect: (id: T) => void;
  title: string;
  hint: string;
  holder: string;
  footer?: string;
  dir?: 'rtl' | 'ltr';
  disabled?: boolean;
}

type DragState = { x: number; y: number; ry: number; moved: boolean } | null;

const LINES = Array.from(
  { length: 22 },
  (_, i) => `M0 ${i * 13} C90 ${i * 13 - 70} 220 ${i * 13 + 80} 360 ${i * 8}`,
);

const CSS = `
.ultra{width:100%;max-width:460px;font-family:inherit}
.ultra-title{margin:0 0 14px;font-size:18px;font-weight:800;color:hsl(var(--foreground))}
.ultra-room{position:relative;padding:34px 22px 14px;margin-bottom:16px;border-radius:26px;overflow:hidden;color:#fff;
 background:#05070d;
 background:radial-gradient(120% 95% at 50% 0%,color-mix(in srgb,var(--g) 62%,#05070d),#05070d 74%)}
.ultra-stage{perspective:1000px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;outline:none}
.ultra-stage:active{cursor:grabbing}
.ultra-stage:focus-visible .ultra-card>div{box-shadow:0 0 0 3px #fff}
.ultra-card{position:relative;aspect-ratio:1.586;transform-style:preserve-3d;will-change:transform}
.ultra-card>div{position:absolute;inset:0;border-radius:18px}
.ultra-edge{background:linear-gradient(90deg,var(--e),#e9e3d2,var(--e))}
.ultra-face{overflow:hidden;color:#fff;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:translateZ(3.6px);
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}
.ultra-back{transform:rotateY(180deg) translateZ(3.6px)}
.ultra-face>*{position:absolute}
.ultra-face::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(100deg,rgba(255,255,255,.055) 0 1px,transparent 1px 3px)}
.ultra-face::after{content:"";position:absolute;inset:0;pointer-events:none;
 background:linear-gradient(115deg,transparent calc(var(--lx,50%) - 30%),rgba(255,255,255,.3) var(--lx,50%),transparent calc(var(--lx,50%) + 30%))}
.ultra-lines{inset:0;width:100%;height:100%;fill:none;stroke:rgba(255,255,255,.13);stroke-width:.7}
.ultra-name{top:7%;left:6%;max-width:58%;font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ultra-tag{top:7%;right:6%;max-width:38%;font-size:18px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}
.ultra-chip{top:33%;left:7%;width:48px;height:36px;border-radius:8px;box-shadow:0 1px 4px rgba(0,0,0,.55);
 background:repeating-linear-gradient(0deg,transparent 0 11px,#80601d 11px 12px),linear-gradient(135deg,#fff3c4,#b4862a 48%,#fbe08f 70%,#9c7120)}
.ultra-chip::after{content:"";position:absolute;inset:0 15px;border:1px solid #80601d;border-radius:6px}
.ultra-wave{top:35%;left:24%}
.ultra-num{top:59%;left:7%;white-space:nowrap;font-size:21px;letter-spacing:3px;color:transparent;
 background:linear-gradient(#fff,#aeb6c4 55%,#fff);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 1px 1px rgba(0,0,0,.8))}
.ultra-big{top:28%;left:0;right:0;text-align:center;font-size:64px;font-weight:800;text-shadow:0 3px 8px rgba(0,0,0,.5)}
.ultra-holder{bottom:8%;left:7%;max-width:65%;font-size:14px;text-shadow:0 1px 2px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ultra-holo{bottom:8%;right:6%;width:46px;height:32px;border-radius:8px;background:conic-gradient(from var(--h,30deg),#ff8fd0,#ffe77a,#7dffc0,#7ac4ff,#cf93ff,#ff8fd0)}
.ultra-stripe{top:13%;left:0;right:0;height:21%;background:linear-gradient(#000,#222,#000)}
.ultra-sign{top:45%;left:7%;right:7%;padding:7px 12px;border-radius:4px;background:repeating-linear-gradient(-45deg,#f4f4f4 0 5px,#e2e2e2 5px 10px);color:#222;text-align:right;letter-spacing:3px}
.ultra-glow{height:16px;margin:26px 14% 6px;border-radius:50%;background:var(--g);filter:blur(16px)}
.ultra-hint{margin:8px 0 0;text-align:center;font-size:12px;color:#fff;opacity:.6}
.ultra-list{display:grid;gap:10px}
.ultra-row{display:flex;align-items:center;gap:12px;width:100%;padding:14px;border-radius:16px;border:1.5px solid rgba(128,128,128,.28);
 background:transparent;color:hsl(var(--foreground));font:inherit;text-align:start;cursor:pointer;transition:.25s}
.ultra-row:disabled{cursor:not-allowed;opacity:.6}
.ultra-row[aria-checked=true]{border-color:var(--k);background:color-mix(in srgb,var(--k) 11%,transparent);
 box-shadow:0 10px 22px -14px var(--k);transform:scale(1.015)}
.ultra-row:focus-visible{outline:3px solid #f5b301;outline-offset:3px}
.ultra-row:not(:disabled):hover{border-color:var(--k)}
.ultra-row b{display:block;font-size:15px}
.ultra-row small{display:block;margin-top:2px;font-size:12px;line-height:1.5;opacity:.7}
.ultra-badge{display:inline-block;margin-inline-start:8px;padding:2px 8px;border-radius:999px;background:rgba(128,128,128,.18);font-size:10px;font-weight:700;vertical-align:middle}
.ultra-mini{flex:none;position:relative;width:48px;height:31px;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
.ultra-mini::after{content:"";position:absolute;left:6px;top:10px;width:11px;height:9px;border-radius:2px;background:#f2d27a}
.ultra-radio{flex:none;margin-inline-start:auto;width:20px;height:20px;border-radius:50%;border:2px solid rgba(128,128,128,.5);transition:.2s}
.ultra-row[aria-checked=true] .ultra-radio{border:6px solid var(--k)}
.ultra-foot{margin:12px 0 0;text-align:center;font-size:12px;line-height:1.6;color:var(--muted-foreground,#64748b)}
@media (prefers-reduced-motion:reduce){.ultra-card{transform:none!important}.ultra-row{transition:none!important}}
`;

export function PaymentMethodsUltra<T extends string>({
  options,
  selected,
  onSelect,
  title,
  hint,
  holder,
  footer,
  dir = 'ltr',
  disabled = false,
}: Props<T>) {
  const card = useRef<HTMLDivElement | null>(null);
  const phys = useRef<{ ry: number; rx: number; v: number; to: number; drag: DragState }>({
    ry: -360,
    rx: 0,
    v: 0,
    to: 0,
    drag: null,
  });

  const current = options.find((option) => option.id === selected) || options[0];

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id = 0;
    const frame = (time: number) => {
      const s = phys.current;
      if (!s.drag) {
        s.v = (s.v + (s.to - s.ry) * 0.045) * 0.84;
        s.ry = still ? s.to : s.ry + s.v;
        s.rx *= 0.9;
      }
      const idle = still || s.drag ? 0 : 1;
      const y = s.ry + idle * Math.sin(time / 1300) * 10;
      const x = s.rx + idle * Math.cos(time / 1700) * 5;
      el.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
      el.style.setProperty('--lx', `${50 + Math.sin((y * Math.PI) / 180) * 110 + x * 2}%`);
      el.style.setProperty('--h', `${y * 4 + x * 8}deg`);
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, []);

  if (!current) return null;

  const down = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    phys.current.drag = {
      x: event.clientX,
      y: event.clientY,
      ry: phys.current.ry,
      moved: false,
    };
  };

  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = phys.current;
    const drag = s.drag;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const next = drag.ry + dx * 0.8;
    if (Math.abs(dx) > 6) drag.moved = true;
    s.v = next - s.ry;
    s.ry = next;
    s.rx = Math.max(-22, Math.min(22, (drag.y - event.clientY) * 0.25));
  };

  const up = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = phys.current;
    if (!s.drag) return;
    if (!s.drag.moved && event.type === 'pointerup') s.to += 180;
    else s.to = Math.round((s.ry + s.v * 10) / 180) * 180;
    s.drag = null;
  };

  const flipFromKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    phys.current.to += 180;
  };

  const pick = (option: PaymentMethodOption<T>) => {
    if (disabled || option.disabled || option.id === selected) return;
    onSelect(option.id);
    const s = phys.current;
    s.to = Math.round(s.ry / 360) * 360;
    s.ry = s.to - 360;
    s.v = 0;
    if (typeof navigator !== 'undefined') navigator.vibrate?.(8);
  };

  const face = {
    background: `linear-gradient(135deg, ${current.colors[0]}, ${current.colors[1]} 60%, ${current.colors[0]})`,
  } as CSSProperties;
  const lines = (
    <svg className="ultra-lines" viewBox="0 0 360 227" preserveAspectRatio="none" aria-hidden="true">
      {LINES.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );

  return (
    <div className="ultra" dir={dir} style={{ '--g': current.colors[1] } as CSSProperties}>
      <style>{CSS}</style>
      <h3 className="ultra-title">{title}</h3>

      <div className="ultra-room">
        <div
          className="ultra-stage"
          dir="ltr"
          role="button"
          tabIndex={0}
          aria-label={hint}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={flipFromKeyboard}
        >
          <div className="ultra-card" ref={card} style={{ '--e': current.colors[0] } as CSSProperties}>
            {[-2.4, -1.2, 0, 1.2, 2.4].map((z) => (
              <div key={z} className="ultra-edge" style={{ transform: `translateZ(${z}px)` }} />
            ))}
            <div className="ultra-face" style={face}>
              {lines}
              <span className="ultra-name" dir="auto">{current.label}</span>
              {current.cash ? (
                <>
                  <b className="ultra-big">{current.cash.currency}</b>
                  <span className="ultra-holder" dir="auto">{current.cash.note}</span>
                </>
              ) : (
                <>
                  <span className="ultra-tag" dir="auto">{current.tag}</span>
                  <span className="ultra-chip" />
                  <svg
                    className="ultra-wave"
                    width="26"
                    height="30"
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M4 10q4 5 0 10M11 6q8 9 0 18M18 2q12 13 0 26" />
                  </svg>
                  <span className="ultra-num">•••• •••• •••• ••••</span>
                  <span className="ultra-holder" dir="auto">{holder}</span>
                </>
              )}
              <span className="ultra-holo" />
            </div>
            <div className="ultra-face ultra-back" style={face}>
              {lines}
              <span className="ultra-stripe" />
              <span className="ultra-sign">•••</span>
              <span className="ultra-holder" dir="auto">{current.label}</span>
              <span className="ultra-holo" />
            </div>
          </div>
        </div>
        <div className="ultra-glow" />
        <p className="ultra-hint">{hint}</p>
      </div>

      <div className="ultra-list" role="radiogroup" aria-label={title}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected === option.id}
            aria-label={option.badge ? `${option.label} (${option.badge})` : option.label}
            disabled={disabled || option.disabled}
            className="ultra-row"
            style={{ '--k': option.colors[1] } as CSSProperties}
            onClick={() => pick(option)}
          >
            <span
              className="ultra-mini"
              aria-hidden="true"
              style={{ background: `linear-gradient(135deg, ${option.colors[0]}, ${option.colors[1]})` }}
            />
            <span className="min-w-0">
              <b>
                {option.label}
                {option.badge && <span className="ultra-badge">{option.badge}</span>}
              </b>
              <small>
                {option.description}
                {option.fee ? ` · ${option.fee}` : ''}
              </small>
            </span>
            <span className="ultra-radio" aria-hidden="true" />
          </button>
        ))}
      </div>

      {footer && <p className="ultra-foot">{footer}</p>}
    </div>
  );
}
