'use client';

import { type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { Lock } from 'lucide-react';
import { PAYMENT_GATEWAYS, PaymentMethod, getPaymentLabel } from '../utils/paymentProvider';
import { useLanguage } from '../contexts/LanguageContext';

interface Props {
  selectedMethod: PaymentMethod | null;
  onSelect: (methodId: PaymentMethod) => void;
}

// Gradient palette per payment method, matching the PaymentMethods.jsx card design.
const CARD_STYLE: Record<PaymentMethod, { c: [string, string]; tag: string }> = {
  cod: { c: ['#0b4d38', '#1c9a68'], tag: 'دج' },
  cib: { c: ['#0b1f4d', '#2f63dc'], tag: 'CIB' },
  dzapi: { c: ['#2b1670', '#7a4fe0'], tag: 'DZAPI' },
  paypal: { c: ['#062a63', '#0d86c9'], tag: 'PayPal' },
};

const CSS = `
.pm{width:100%;font-family:inherit}
.pm-card{position:relative;display:block;width:100%;height:116px;margin:0 0 14px;padding:18px;border:0;border-radius:18px;overflow:hidden;color:#fff;text-align:start;font:inherit;cursor:pointer;
 box-shadow:0 10px 22px -10px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.3);
 transform:perspective(800px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));
 transition:height .5s cubic-bezier(.2,.9,.2,1),transform .2s,box-shadow .3s,filter .3s,opacity .3s}
.pm-card::before{content:"";position:absolute;inset:0;background:repeating-radial-gradient(circle at 115% -10%,transparent 0 13px,rgba(255,255,255,.07) 14px 15px);pointer-events:none}
.pm-card::after{content:"";position:absolute;top:-50%;bottom:-50%;width:35%;left:-60%;rotate:20deg;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);pointer-events:none}
.pm-card[aria-checked=true]{height:218px;box-shadow:0 0 0 3px #fff,0 0 0 6px var(--g),0 20px 34px -12px var(--g)}
.pm-card[aria-checked=true]::after{animation:pm-shine 2.8s ease-in-out infinite}
.pm.has .pm-card[aria-checked=false]{filter:saturate(.6) brightness(.88)}
.pm-card[aria-checked=false]:hover{filter:saturate(.9) brightness(.98)}
.pm-card:focus-visible{outline:3px solid #f5b301;outline-offset:5px}
.pm-card:disabled{cursor:not-allowed;opacity:.55;filter:saturate(.4)}
.pm-top{position:relative;display:flex;justify-content:space-between;gap:12px}
.pm-top b{display:block;font-size:17px;margin-bottom:4px}
.pm-top small{display:block;font-size:13px;line-height:1.5;opacity:.85}
.pm-check{flex:none;width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.7);display:grid;place-items:center;font-weight:800;color:transparent;transition:.3s}
[aria-checked=true] .pm-check{background:#fff;border-color:#fff;color:#111;scale:1.1}
.pm-more{position:absolute;inset-inline:18px;top:112px;height:88px;display:flex;flex-direction:column;justify-content:space-between;opacity:0;pointer-events:none;transition:opacity .35s}
[aria-checked=true] .pm-more{opacity:1;transition-delay:.15s}
.pm-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.pm-chip{width:46px;height:34px;border-radius:7px;position:relative;background:linear-gradient(135deg,#fbe7a8,#b98a2c 50%,#f6d981)}
.pm-chip::before{content:"";position:absolute;inset:8px 0;border-block:1px solid #7a5a18}
.pm-chip::after{content:"";position:absolute;inset:0 14px;border:1px solid #7a5a18;border-radius:5px}
.pm-num{direction:ltr;font-size:20px;letter-spacing:3px;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.pm-tag-wrap{display:flex;flex-direction:column;align-items:flex-end;gap:2px;text-align:end}
.pm-tag{font-size:19px;font-weight:800;font-style:italic}
.pm-fee{font-size:11px;opacity:.8}
.pm-cash{font-size:15px;font-weight:700}
.pm-note-wrap{position:relative;width:96px;height:44px}
.pm-bill{position:absolute;inset:0;border-radius:6px;border:2px solid #d9f5e4;background:#2f9e6e;display:grid;place-items:center;font-weight:800;animation:pm-float 2.4s ease-in-out infinite}
.pm-bill:nth-child(1){rotate:-8deg;opacity:.55;animation-delay:-.8s}
.pm-bill:nth-child(2){rotate:4deg}
.pm-badge{position:relative;display:inline-block;margin-top:6px;padding:2px 9px;border-radius:999px;background:rgba(255,255,255,.2);font-size:11px;font-weight:700}
.pm-hint{text-align:center;font-size:13px;color:var(--muted-foreground,#64748b);margin:2px 0 0;line-height:1.6}
@keyframes pm-shine{0%{left:-60%}55%,100%{left:140%}}
@keyframes pm-float{50%{translate:0 -6px}}
@media (prefers-reduced-motion:reduce){.pm *,.pm *::after,.pm *::before{animation:none!important;transition:none!important}}
`;

const tilt = (e: ReactPointerEvent<HTMLButtonElement>) => {
  const el = e.currentTarget;
  if (el.disabled) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
  el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
};

const reset = (e: ReactPointerEvent<HTMLButtonElement>) => {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
};

export function PaymentMethodSelector({ selectedMethod, onSelect }: Props) {
  const { t, language } = useLanguage();
  const title = t({ ar: 'اختر طريقة الدفع', fr: 'Choisissez le moyen de paiement', en: 'Choose payment method' });
  const feeLabel = t({ ar: 'رسوم', fr: 'de frais', en: 'fees' });
  const soonLabel = t({ ar: 'قريباً', fr: 'Bientôt', en: 'Coming soon' });
  const cashNote = t({
    ar: 'ادفع للموزّع عند الباب',
    fr: 'Payez le livreur à la porte',
    en: 'Pay the courier at your door',
  });

  return (
    <div className={`pm ${selectedMethod ? 'has' : ''}`}>
      <style>{CSS}</style>

      <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground mb-3">
        <Lock className="w-4 h-4" aria-hidden="true" />
        {title}
      </div>

      <div role="radiogroup" aria-label={title}>
        {PAYMENT_GATEWAYS.map((gateway) => {
          const style = CARD_STYLE[gateway.id];
          const checked = selectedMethod === gateway.id;
          const isCash = gateway.id === 'cod';
          const fee = gateway.fees.percentage || 0;
          const desc = gateway.description[language] || gateway.description.en;
          const cardStyle = {
            background: `linear-gradient(135deg, ${style.c[0]}, ${style.c[1]})`,
            '--g': style.c[1],
          } as CSSProperties;

          return (
            <button
              key={gateway.id}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={getPaymentLabel(gateway.id, language)}
              disabled={!gateway.available}
              className="pm-card"
              onClick={() => onSelect(gateway.id)}
              onPointerMove={tilt}
              onPointerLeave={reset}
              onPointerCancel={reset}
              style={cardStyle}
            >
              <span className="pm-top">
                <span>
                  <b>{getPaymentLabel(gateway.id, language)}</b>
                  <small>{desc}</small>
                  {!gateway.available && <span className="pm-badge">{soonLabel}</span>}
                </span>
                <span className="pm-check" aria-hidden="true">✓</span>
              </span>
              <span className="pm-more" aria-hidden="true">
                <span className="pm-row">
                  {isCash ? (
                    <span className="pm-note-wrap">
                      <span className="pm-bill" />
                      <span className="pm-bill">{language === 'ar' ? 'دج' : 'DA'}</span>
                    </span>
                  ) : (
                    <span className="pm-chip" />
                  )}
                  <span className="pm-tag-wrap">
                    <span className="pm-tag">{style.tag}</span>
                    {fee > 0 && (
                      <span className="pm-fee">
                        ~{fee}% {feeLabel}
                      </span>
                    )}
                  </span>
                </span>
                {isCash ? (
                  <span className="pm-cash">{cashNote}</span>
                ) : (
                  <span className="pm-num">•••• •••• •••• ••••</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <p className="pm-hint">
        {t({
          ar: 'اختر الطريقة المفضلة لديك وسنتواصل معك لتأكيد الدفع',
          fr: 'Choisissez votre moyen de paiement préféré et nous vous contacterons pour confirmer',
          en: 'Choose your preferred payment method and we will contact you to confirm',
        })}
      </p>
    </div>
  );
}
