import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy, Download, ExternalLink, Monitor, Smartphone, X, Lock, Loader2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { getAccessToken } from '../../utils/api';
import { templateDescription, templateName, type FactoryTemplate } from './factoryUtils';
import { CATEGORY_LABELS, CATEGORY_TINT, displayCategory } from './templateCategories';
import { getPreviewVersion } from './previewManifest';

type Action = 'prompt' | 'download';

function unlockKey(slug: string) { return `aos_tpl_unlock_${slug}`; }
function getStoredToken(slug: string) { try { return localStorage.getItem(unlockKey(slug)) || ''; } catch { return ''; } }
function storeToken(slug: string, token: string) { try { localStorage.setItem(unlockKey(slug), token); } catch {} }

async function fetchUnlock(token: string) {
  const res = await fetch('/api/site-factory/public/templates/unlock/' + encodeURIComponent(token));
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'unlock_error');
  return data as { ok: boolean; paid: boolean; slug: string; action: Action; token: string; prompt?: string };
}

async function startCheckout(slug: string, action: Action) {
  const token = getAccessToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch('/api/site-factory/public/templates/' + encodeURIComponent(slug) + '/checkout', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ action }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'checkout_error');
  if (data?.token) storeToken(slug, data.token);
  if (data?.paid) return data as { ok: boolean; paid: boolean; token: string; slug: string; action: Action; prompt?: string };
  if (!data?.checkoutUrl) throw new Error(data?.error || 'checkout_error');
  window.location.href = data.checkoutUrl;
  return null;
}

export function TemplatePreviewDialog({
  templates,
  index,
  onNavigate,
  onClose,
  onUse,
  templateAssetPrice = 500,
  templateAssetPrices = {},
}: {
  templates: FactoryTemplate[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
  onUse: (template: FactoryTemplate) => void;
  templateAssetPrice?: number;
  templateAssetPrices?: Record<string, number>;
}) {
  const { t, language } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mobile, setMobile] = useState(false);
  const [busyAction, setBusyAction] = useState<Action | null>(null);
  const [paid, setPaid] = useState(false);
  const [msg, setMsg] = useState('');
  const [promptDone, setPromptDone] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [promptError, setPromptError] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [promptOpening, setPromptOpening] = useState(false);
  const [downloadOpening, setDownloadOpening] = useState(false);
  const [demoVersion, setDemoVersion] = useState('');
  const promptTimer = useRef<number | null>(null);
  const downloadTimer = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const wasPaidRef = useRef(false);
  const template = templates[index];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog?.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    setMobile(false);
    setMsg('');
    setBusyAction(null);
    setPromptDone(false);
    setDownloadDone(false);
    setPromptError(false);
    setDownloadError(false);
    setPromptOpening(false);
    setDownloadOpening(false);
    wasPaidRef.current = false;
    if (promptTimer.current) window.clearTimeout(promptTimer.current);
    if (downloadTimer.current) window.clearTimeout(downloadTimer.current);
  }, [template?.slug]);

  useEffect(
    () => () => {
      if (promptTimer.current) window.clearTimeout(promptTimer.current);
      if (downloadTimer.current) window.clearTimeout(downloadTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (paid && !wasPaidRef.current) {
      wasPaidRef.current = true;
      setPromptOpening(true);
      setDownloadOpening(true);
      window.setTimeout(() => setDownloadOpening(false), 550);
      window.setTimeout(() => setPromptOpening(false), 730);
    }
    if (!paid) wasPaidRef.current = false;
  }, [paid]);

  const markDone = (action: Action) => {
    const setDone = action === 'prompt' ? setPromptDone : setDownloadDone;
    const timer = action === 'prompt' ? promptTimer : downloadTimer;
    setDone(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 2200);
  };

  useEffect(() => {
    let alive = true;
    setDemoVersion('');
    const slug = template?.slug;
    if (!slug) return;
    getPreviewVersion(slug).then((v) => { if (alive) setDemoVersion(v); });
    return () => { alive = false; };
  }, [template?.slug]);

  useEffect(() => {
    let alive = true;
    const slug = template?.slug;
    if (!slug) return;
    const token = getStoredToken(slug);
    if (!token) { setPaid(false); return; }
    (async () => {
      try {
        const data = await fetchUnlock(token);
        if (alive) setPaid(Boolean(data.paid));
      } catch { if (alive) setPaid(false); }
    })();
    return () => { alive = false; };
  }, [template?.slug]);

  if (!template) return null;
  const demoUrl = `/templates/${template.slug}/${demoVersion ? `?v=${encodeURIComponent(demoVersion)}` : ''}`;
  const bucket = displayCategory(template.category, template.slug);
  const go = (delta: number) => {
    const next = index + delta;
    if (next >= 0 && next < templates.length) onNavigate(next);
  };

  async function handleAsset(action: Action) {
    if (!template || busyAction) return;
    setMsg('');
    setPromptError(false);
    setDownloadError(false);
    setBusyAction(action);
    try {
      const token = getStoredToken(template.slug);
      if (token) {
        try {
          const data = await fetchUnlock(token);
          if (data.paid) {
            setPaid(true);
            if (action === 'download') {
              const a = document.createElement('a');
              a.href = `/api/site-factory/public/templates/${encodeURIComponent(template.slug)}/download?token=${encodeURIComponent(token)}`;
              a.download = '';
              document.body.appendChild(a); a.click(); a.remove();
              setMsg(t({ ar: 'بدأ التحميل.', fr: 'Téléchargement lancé.', en: 'Download started.' }));
              markDone('download');
              return;
            } else {
              let prompt = data.prompt || '';
              if (!prompt) {
                const pRes = await fetch(`/api/site-factory/public/templates/${encodeURIComponent(template.slug)}/prompt?token=${encodeURIComponent(token)}`);
                const pData = await pRes.json().catch(() => ({}));
                prompt = pData?.prompt || '';
              }
              if (prompt) {
                await navigator.clipboard.writeText(prompt);
                markDone('prompt');
                setMsg(t({ ar: 'تم نسخ البرومبت.', fr: 'Prompt copié.', en: 'Prompt copied.' }));
              } else {
                setPromptError(true);
                setMsg(t({ ar: 'تعذر تحميل البرومبت.', fr: 'Impossible de charger le prompt.', en: 'Could not load prompt.' }));
              }
              return;
            }
          }
        } catch { /* fall through to checkout */ }
      }
      // Not paid -> checkout (or free for owner email)
      const res = await startCheckout(template.slug, action);
      if (res && (res as any).paid) {
        setPaid(true);
        if ((res as any).token) storeToken(template.slug, (res as any).token);
        if (action === 'download') {
          const dlToken = (res as any).token || '';
          const a = document.createElement('a');
          a.href = `/api/site-factory/public/templates/${encodeURIComponent(template.slug)}/download?token=${encodeURIComponent(dlToken)}`;
          a.download = '';
          document.body.appendChild(a); a.click(); a.remove();
          setMsg(t({ ar: 'بدأ التحميل.', fr: 'Téléchargement lancé.', en: 'Download started.' }));
          markDone('download');
        } else {
          const prompt = (res as any).prompt || '';
          if (prompt) {
            await navigator.clipboard.writeText(prompt);
            markDone('prompt');
            setMsg(t({ ar: 'تم نسخ البرومبت.', fr: 'Prompt copié.', en: 'Prompt copied.' }));
          } else if ((res as any).token) {
            const pRes = await fetch(`/api/site-factory/public/templates/${encodeURIComponent(template.slug)}/prompt?token=${encodeURIComponent((res as any).token)}`);
            const pData = await pRes.json().catch(() => ({}));
            if (pData?.prompt) {
              await navigator.clipboard.writeText(pData.prompt);
              markDone('prompt');
              setMsg(t({ ar: 'تم نسخ البرومبت.', fr: 'Prompt copié.', en: 'Prompt copied.' }));
            } else {
              setPromptError(true);
              setMsg(t({ ar: 'تعذر تحميل البرومبت.', fr: 'Impossible de charger le prompt.', en: 'Could not load prompt.' }));
            }
          }
        }
      }
    } catch (err: any) {
      const code = String(err?.message || '');
      if (action === 'prompt') setPromptError(true);
      if (action === 'download') setDownloadError(true);
      if (code.includes('slickpay_not_configured')) {
        setMsg(t({ ar: 'الدفع غير متاح حالياً. تواصل معنا.', fr: 'Paiement indisponible pour le moment. Contactez-nous.', en: 'Payment is unavailable right now. Please contact us.' }));
      } else {
        setMsg(t({ ar: 'حدث خطأ. حاول مرة أخرى.', fr: 'Une erreur est survenue. Réessayez.', en: 'Something went wrong. Please try again.' }));
      }
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={t({ ar: 'معاينة القالب', fr: 'Aperçu du modèle', en: 'Template preview' })}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') { event.preventDefault(); go(language === 'ar' ? -1 : 1); }
        else if (event.key === 'ArrowLeft') { event.preventDefault(); go(language === 'ar' ? 1 : -1); }
      }}
      className="m-auto w-[min(920px,calc(100vw-16px))] max-h-[calc(100dvh-16px)] overflow-y-auto rounded-xl border border-border bg-card p-0 text-foreground backdrop:bg-slate-950/70"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-border bg-card px-4 py-3">
        <h3 className="min-w-0 flex-1 truncate text-sm font-bold sm:text-base">{templateName(template, language)}</h3>
        <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5" role="group" aria-label={t({ ar: 'حجم المعاينة', fr: "Taille de l'aperçu", en: 'Preview size' })}>
          <button type="button" onClick={() => setMobile(false)} aria-pressed={!mobile} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition ${!mobile ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
            <Monitor className="h-4 w-4" aria-hidden="true" />
            {t({ ar: 'حاسوب', fr: 'Ordinateur', en: 'Desktop' })}
          </button>
          <button type="button" onClick={() => setMobile(true)} aria-pressed={mobile} className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition ${mobile ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            {t({ ar: 'هاتف', fr: 'Mobile', en: 'Mobile' })}
          </button>
        </div>
        <button type="button" autoFocus onClick={onClose} aria-label={t({ ar: 'إغلاق المعاينة', fr: "Fermer l'aperçu", en: 'Close preview' })} className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground transition hover:bg-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className={`flex justify-center px-4 py-5 ${CATEGORY_TINT[bucket]}`}>
        <div className={`w-full overflow-hidden rounded-xl bg-white ring-1 ring-slate-900/10 ${mobile ? 'max-w-[390px]' : ''}`}>
          <iframe key={`${template.slug}-${demoVersion}`} src={demoUrl} title={t({ ar: `معاينة ${templateName(template, language)}`, fr: `Aperçu de ${templateName(template, language)}`, en: `${templateName(template, language)} preview` })} className="h-[min(58vh,520px)] min-h-[300px] w-full border-0" />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center">
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {templateDescription(template, language)}
          <span className="mt-1 block text-[11px] font-semibold">
            {CATEGORY_LABELS[bucket][language]} • AR / FR / EN
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => go(-1)} disabled={index <= 0} aria-label={t({ ar: 'القالب السابق', fr: 'Modèle précédent', en: 'Previous template' })} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card transition hover:border-primary disabled:opacity-40">
            <ArrowRight className={`h-4 w-4 ${language === 'ar' ? '' : 'rotate-180'}`} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => go(1)} disabled={index >= templates.length - 1} aria-label={t({ ar: 'القالب التالي', fr: 'Modèle suivant', en: 'Next template' })} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card transition hover:border-primary disabled:opacity-40">
            <ArrowLeft className={`h-4 w-4 ${language === 'ar' ? '' : 'rotate-180'}`} aria-hidden="true" />
          </button>
          <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-bold transition hover:border-primary">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t({ ar: 'تبويب جديد', fr: 'Nouvel onglet', en: 'New tab' })}</span>
          </a>
          <button type="button" onClick={() => onUse(template)} className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground transition hover:brightness-110 sm:flex-none sm:text-sm">
            {t({ ar: 'استخدام هذا القالب', fr: 'Utiliser ce modèle', en: 'Use this template' })}
          </button>
        </div>
      </div>

      <div className="border-t border-border bg-muted/30 px-4 py-3">
        <style>{`
          .tpl-actions{display:flex;flex-wrap:wrap;gap:18px;margin-top:14px;padding-bottom:18px}
          .button-40 {
            --glow-color: rgb(217, 176, 255);
            --glow-spread-color: rgba(191, 123, 255, 0.781);
            --enhanced-glow-color: rgb(231, 206, 255);
            --btn-color: rgb(100, 61, 136);
            flex:1 1 220px;
            border: .25em solid var(--glow-color);
            padding: 0.9em 1.4em;
            color: var(--glow-color);
            font-size: 14px;
            font-weight: bold;
            background-color: var(--btn-color);
            border-radius: 1em;
            outline: none;
            box-shadow: 0 0 1em .25em var(--glow-color),
                  0 0 4em 1em var(--glow-spread-color),
                  inset 0 0 .75em .25em var(--glow-color);
            text-shadow: 0 0 .5em var(--glow-color);
            position: relative;
            transition: all 0.3s;
            cursor: pointer;
            display:inline-flex;
            align-items:center;
            justify-content:center;
            gap:10px;
            min-height:56px;
            text-align:center;
          }
          .button-40::after {
            pointer-events: none;
            content: "";
            position: absolute;
            top: 120%;
            left: 0;
            height: 100%;
            width: 100%;
            background: radial-gradient(ellipse at center, var(--glow-spread-color) 0%, transparent 72%);
            opacity: .85;
            transform: scaleY(.6);
            transform-origin: top center;
          }
          .button-40:hover:not(:disabled) {
            color: var(--btn-color);
            background-color: var(--glow-color);
            box-shadow: 0 0 1em .25em var(--glow-color),
                  0 0 4em 2em var(--glow-spread-color),
                  inset 0 0 .75em .25em var(--glow-color);
          }
          .button-40:active:not(:disabled) {
            box-shadow: 0 0 0.6em .25em var(--glow-color),
                  0 0 2.5em 2em var(--glow-spread-color),
                  inset 0 0 .5em .25em var(--glow-color);
          }
          .button-40:focus-visible{outline:3px solid #fff;outline-offset:4px}
          .button-40:disabled{cursor:not-allowed;opacity:.75;filter:saturate(.7)}
          .button-40 .btn-icon{width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}
          .button-40 .btn-icon svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
          .button-40 .btn-label{display:flex;flex-direction:column;line-height:1.2}
          .button-40 .btn-label b{font-size:14px}
          .button-40 .btn-label small{font-size:11px;opacity:.88;font-weight:600}
          .button-40[data-state=busy] .btn-icon svg{animation:tpl-spin .9s linear infinite}
          .button-40[data-state=done]{--glow-color: rgb(176,255,219);--glow-spread-color: rgba(123,255,191,0.55);--btn-color: rgb(30, 90, 72);}
          .button-40[data-state=error]{--glow-color: rgb(255, 176, 190);--glow-spread-color: rgba(255, 123, 150,0.45);--btn-color: rgb(110, 45, 60);}
          @keyframes tpl-spin{to{transform:rotate(360deg)}}
          @media (prefers-reduced-motion:reduce){.button-40,.button-40 *{transition:none!important;animation:none!important}}
        `}</style>
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-foreground">{t({ ar: 'احصل على البرومبت وملف القالب', fr: 'Obtenir le prompt et le fichier du template', en: 'Get the prompt and template file' })}</p>
            <span className="inline-flex shrink-0 items-center rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-[11px] font-extrabold text-primary" dir="ltr">
              {(templateAssetPrices[template?.slug] ?? templateAssetPrice ?? 500).toLocaleString('en-US')} DZD
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground">{t({ ar: paid ? 'تم الدفع - يمكنك النسخ والتحميل الآن.' : 'الدفع عبر SlickPay يفتح الوصول فوراً.', fr: paid ? 'Paiement confirmé - vous pouvez copier et télécharger.' : "Le paiement via SlickPay débloque l'accès immédiatement.", en: paid ? 'Payment confirmed - you can copy and download now.' : 'Payment via SlickPay unlocks access instantly.' })}</p>
        </div>
        <div className="tpl-actions">
          {(() => {
            const common = (action: Action) => {
              const isPrompt = action === 'prompt';
              const isDone = isPrompt ? promptDone : downloadDone;
              const isBusy = busyAction === action;
              const isError = (isPrompt ? promptError : downloadError) && !isBusy && !isDone;
              let state = paid ? 'ready' : 'locked';
              if ((isPrompt ? promptOpening : downloadOpening) && !isBusy && !isDone) state = 'opening';
              if (isBusy) state = 'busy';
              if (isDone) state = 'done';
              if (isError) state = 'error';
              const labels = isPrompt ? {
                locked: [t({ar:'نسخ البرومبت',fr:'Copier le prompt',en:'Copy prompt'}), t({ar:'يتفتح بعد الدفع',fr:'Débloqué après paiement',en:'Unlocks after payment'})],
                ready: [t({ar:'نسخ البرومبت',fr:'Copier le prompt',en:'Copy prompt'}), t({ar:'اضغط للنسخ',fr:'Cliquez pour copier',en:'Click to copy'})],
                busy: [t({ar:'جاري النسخ',fr:'Copie en cours',en:'Copying'}), t({ar:'لحظة واحدة',fr:'Un instant',en:'One moment'})],
                done: [t({ar:'تم النسخ',fr:'Copié',en:'Copied'}), t({ar:'يمكنك لصقه الآن',fr:'Collez-le où vous voulez',en:'Paste it anywhere'})],
                error: [t({ar:'فشل النسخ',fr:'Copie impossible',en:'Copy failed'}), t({ar:'حاول مجدداً',fr:'Réessayez',en:'Try again'})],
              } : {
                locked: [t({ar:'تحميل ملف القالب',fr:'Télécharger le fichier',en:'Download template file'}), t({ar:'يتفتح بعد الدفع',fr:'Débloqué après paiement',en:'Unlocks after payment'})],
                ready: [t({ar:'تحميل ملف القالب',fr:'Télécharger le fichier',en:'Download template file'}), t({ar:'اضغط للتحميل',fr:'Cliquez pour télécharger',en:'Click to download'})],
                busy: [t({ar:'جاري التحميل',fr:'Téléchargement',en:'Downloading'}), t({ar:'لحظة واحدة',fr:'Un instant',en:'One moment'})],
                done: [t({ar:'تم التحميل',fr:'Téléchargé',en:'Downloaded'}), t({ar:'تفقد التنزيلات',fr:'Dans vos téléchargements',en:'Check your downloads'})],
                error: [t({ar:'فشل التحميل',fr:'Téléchargement impossible',en:'Download failed'}), t({ar:'حاول مجدداً',fr:'Réessayez',en:'Try again'})],
              };
              const key = state === 'opening' ? 'ready' : (state as 'locked'|'ready'|'busy'|'done'|'error');
              const [title, sub] = labels[key];
              const pct = isBusy ? (isPrompt ? 72 : 55) : isDone ? 100 : 0;
              return (
                <button key={action} type="button" data-action={isPrompt ? 'copy' : 'file'} data-state={state} className="button-40" onClick={() => void handleAsset(action)} disabled={busyAction !== null && !isBusy}>
                  <span className="btn-icon" aria-hidden="true">
                    {isBusy ? (
                      <svg viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/></svg>
                    ) : isDone ? (
                      <svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
                    ) : isError ? (
                      <svg viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
                    ) : isPrompt ? (
                      <svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V6a2 2 0 0 1 2-2h9v1"/></svg>
                    ) : (
                      <svg viewBox="0 0 24 24"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>
                    )}
                  </span>
                  <span className="btn-label" aria-live="polite"><b>{title}</b><small>{sub}</small></span>
                </button>
              );
            };
            return [common('download'), common('prompt')];
          })()}
        </div>
        {msg && <p className="mt-2 text-[11px] font-medium text-primary">{msg}</p>}

        <details className="mt-3 rounded-xl border border-border bg-background/70 px-3 py-2">
          <summary className="cursor-pointer select-none text-[11px] font-bold text-foreground">
            {t({ ar: 'كيفية تحميل المشروع واستخدامه في OpenCode / Claude Code', fr: 'Comment télécharger et utiliser le projet dans OpenCode / Claude Code', en: 'How to download and use the project in OpenCode / Claude Code' })}
          </summary>
          <div className="mt-2 space-y-1.5 text-[11px] leading-5 text-muted-foreground">
            <p>{t({
              ar: '1) حمّل ملف القالب (ZIP) ثم فك الضغط عن المجلد.',
              fr: '1) Téléchargez le fichier du template (ZIP) puis décompressez le dossier.',
              en: '1) Download the template file (ZIP), then unzip the folder.',
            })}</p>
            <p>{t({
              ar: '2) افتح المجلد في OpenCode أو Claude Code (أو VS Code): File → Open Folder واختر مجلد المشروع.',
              fr: '2) Ouvrez le dossier dans OpenCode ou Claude Code (ou VS Code) : File → Open Folder, puis choisissez le dossier du projet.',
              en: '2) Open the folder in OpenCode or Claude Code (or VS Code): File → Open Folder, then select the project folder.',
            })}</p>
            <p>{t({
              ar: '3) للمعاينة: افتح index.html مباشرة، أو شغّل سيرفر محلي داخل المجلد (مثال: npx serve .).',
              fr: '3) Pour l’aperçu : ouvrez index.html directement, ou lancez un serveur local dans le dossier (ex. : npx serve .).',
              en: '3) To preview: open index.html directly, or run a local server inside the folder (e.g. npx serve .).',
            })}</p>
            <p>{t({
              ar: '4) للتعديل بالذكاء الاصطناعي: انسخ البرومبت والصقه في OpenCode/Claude Code داخل نفس المجلد، ثم اطلب التغييرات التي تريدها.',
              fr: '4) Pour modifier avec l’IA : copiez le prompt et collez-le dans OpenCode/Claude Code dans le même dossier, puis demandez les changements souhaités.',
              en: '4) To customize with AI: copy the prompt and paste it into OpenCode/Claude Code inside the same folder, then ask for the changes you want.',
            })}</p>
          </div>
        </details>
      </div>
    </dialog>
  );
}
