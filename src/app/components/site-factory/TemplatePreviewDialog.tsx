import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy, Download, ExternalLink, Monitor, Smartphone, X, Lock, Loader2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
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
  const res = await fetch('/api/site-factory/public/templates/' + encodeURIComponent(slug) + '/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.checkoutUrl) throw new Error(data?.error || 'checkout_error');
  storeToken(slug, data.token);
  window.location.href = data.checkoutUrl;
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
      // Not paid -> go to SlickPay
      await startCheckout(template.slug, action);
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
      className="m-auto w-[min(920px,calc(100vw-16px))] max-h-[calc(100dvh-16px)] overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-slate-950/70"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-border bg-card px-4 py-3">
        <h3 className="min-w-0 flex-1 truncate text-sm font-bold sm:text-base">{templateName(template, language)}</h3>
        <div className="flex items-center gap-0.5 rounded-full bg-muted p-0.5" role="group" aria-label={t({ ar: 'حجم المعاينة', fr: "Taille de l'aperçu", en: 'Preview size' })}>
          <button type="button" onClick={() => setMobile(false)} aria-pressed={!mobile} className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${!mobile ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
            <Monitor className="h-4 w-4" aria-hidden="true" />
            {t({ ar: 'حاسوب', fr: 'Ordinateur', en: 'Desktop' })}
          </button>
          <button type="button" onClick={() => setMobile(true)} aria-pressed={mobile} className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${mobile ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            {t({ ar: 'هاتف', fr: 'Mobile', en: 'Mobile' })}
          </button>
        </div>
        <button type="button" autoFocus onClick={onClose} aria-label={t({ ar: 'إغلاق المعاينة', fr: "Fermer l'aperçu", en: 'Close preview' })} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground transition hover:bg-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className={`flex justify-center px-4 py-5 ${CATEGORY_TINT[bucket]}`}>
        <div className={`w-full overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-slate-900/10 ${mobile ? 'max-w-[390px]' : ''}`}>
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
          .tpl-actions{display:flex;flex-wrap:wrap;gap:14px;margin-top:10px}
          .tpl-btn{position:relative;display:block;flex:1 1 240px;height:66px;padding:0;border:0;border-radius:99px;background:#0b1328;color:#fff;font:inherit;cursor:pointer;box-shadow:0 16px 26px -16px #0b1328;transition:transform .25s;text-align:inherit}
          .tpl-btn:hover{transform:translateY(-2px)}
          .tpl-btn:active{transform:scale(.96)}
          .tpl-btn:focus-visible{outline:3px solid #19bfb0;outline-offset:4px}
          .tpl-btn:disabled{cursor:not-allowed}
          .tpl-btn .fill{position:absolute;top:6px;bottom:6px;inset-inline-start:6px;inset-inline-end:calc(100% - 60px);border-radius:99px;overflow:hidden;background:var(--a);transition:inset-inline-end var(--move),inset-inline-start var(--move),background .3s}
          .tpl-btn[data-state=locked] .fill{background:#35446a}
          .tpl-btn[data-state=busy] .fill{inset-inline-end:6px;background:var(--dim)}
          .tpl-btn[data-state=done] .fill{inset-inline-end:6px;inset-inline-start:calc(100% - 60px);background:#0c9c62;animation:tpl-ring .8s .5s}
          .tpl-btn .bar{position:absolute;top:0;bottom:0;inset-inline-start:0;width:0;background:var(--a);opacity:0}
          .tpl-btn[data-state=busy] .bar{opacity:1}
          .tpl-btn .icon{position:absolute;top:6px;inset-inline-start:6px;width:54px;height:54px;display:grid;place-items:center;transition:inset-inline-start var(--move)}
          .tpl-btn[data-state=done] .icon{inset-inline-start:calc(100% - 60px)}
          .tpl-btn svg{grid-area:1/1;width:24px;height:24px;fill:none;stroke:#fff;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;opacity:0;scale:.3;rotate:-90deg;transition:.35s}
          .tpl-btn[data-state=locked] .lock,.tpl-btn[data-state=opening] .lock,.tpl-btn[data-state=ready] .act,.tpl-btn[data-state=error] .act,.tpl-btn[data-action=copy][data-state=busy] .act,.tpl-btn[data-action=file][data-state=busy] .stop,.tpl-btn[data-state=done] .ok{opacity:1;scale:1;rotate:0deg}
          .tpl-btn .shackle{transform-origin:16px 11px;transition:transform .35s}
          .tpl-btn[data-state=opening] .shackle{transform:translateY(-2px) rotate(34deg)}
          .tpl-btn[data-state=ready]:hover .act{translate:0 3px}
          .tpl-btn .ok path{stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .4s .55s}
          .tpl-btn[data-state=done] .ok path{stroke-dashoffset:0}
          .tpl-btn .label{position:absolute;top:0;bottom:0;inset-inline-start:64px;inset-inline-end:14px;display:grid;align-content:center;line-height:1.45;text-align:center;transition:inset-inline-start var(--move),inset-inline-end var(--move)}
          .tpl-btn[data-state=busy] .label{inset-inline-end:64px}
          .tpl-btn[data-state=done] .label{inset-inline-start:14px;inset-inline-end:64px}
          .tpl-btn b{font-size:16px}
          .tpl-btn small{font-size:12px;opacity:.8}
          .tpl-btn .pct{position:absolute;inset-inline-end:22px;top:22px;font-weight:700;font-size:15px;font-variant-numeric:tabular-nums;opacity:0;transition:opacity .2s;direction:ltr}
          .tpl-btn[data-state=busy] .pct{opacity:1;transition-delay:.3s}
          @keyframes tpl-ring{from{box-shadow:0 0 0 0 #1fd995cc}to{box-shadow:0 0 0 18px #1fd99500}}
          @media (prefers-reduced-motion:reduce){.tpl-btn,.tpl-btn *{transition:none!important;animation:none!important}}
        `}</style>
        <div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-foreground">{t({ ar: 'احصل على البرومبت وملف القالب', fr: 'Obtenir le prompt et le fichier du template', en: 'Get the prompt and template file' })}</p>
            <span className="inline-flex shrink-0 items-center rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-[11px] font-extrabold text-primary" dir="ltr">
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
                locked: [t({ar:'نسخ البرومبت',fr:'Copier le prompt',en:'Copy prompt'}), t({ar:'يُفتح بعد الدفع',fr:'Débloqué après paiement',en:'Unlocks after payment'})],
                ready: [t({ar:'نسخ البرومبت',fr:'Copier le prompt',en:'Copy prompt'}), t({ar:'اضغط للنسخ',fr:'Cliquez pour copier',en:'Click to copy'})],
                busy: [t({ar:'جارٍ النسخ',fr:'Copie en cours',en:'Copying'}), t({ar:'لحظة واحدة',fr:'Un instant',en:'One moment'})],
                done: [t({ar:'تم النسخ',fr:'Copié',en:'Copied'}), t({ar:'الصقه أينما تريد',fr:'Collez-le où vous voulez',en:'Paste it anywhere'})],
                error: [t({ar:'تعذّر النسخ',fr:'Copie impossible',en:'Copy failed'}), t({ar:'حاول مجدداً',fr:'Réessayez',en:'Try again'})],
              } : {
                locked: [t({ar:'تحميل ملف القالب',fr:'Télécharger le fichier',en:'Download template file'}), t({ar:'يُفتح بعد الدفع',fr:'Débloqué après paiement',en:'Unlocks after payment'})],
                ready: [t({ar:'تحميل ملف القالب',fr:'Télécharger le fichier',en:'Download template file'}), t({ar:'اضغط للتحميل',fr:'Cliquez pour télécharger',en:'Click to download'})],
                busy: [t({ar:'جارٍ التحميل',fr:'Téléchargement',en:'Downloading'}), t({ar:'لحظة واحدة',fr:'Un instant',en:'One moment'})],
                done: [t({ar:'تم التحميل',fr:'Téléchargé',en:'Downloaded'}), t({ar:'تجده في التنزيلات',fr:'Dans vos téléchargements',en:'Check your downloads'})],
                error: [t({ar:'تعذّر التحميل',fr:'Téléchargement impossible',en:'Download failed'}), t({ar:'حاول مجدداً',fr:'Réessayez',en:'Try again'})],
              };
              const key = state === 'opening' ? 'ready' : (state as 'locked'|'ready'|'busy'|'done'|'error');
              const [title, sub] = labels[key];
              const pct = isBusy ? (isPrompt ? 72 : 55) : isDone ? 100 : 0;
              return (
                <button key={action} type="button" data-action={isPrompt ? 'copy' : 'file'} data-state={state} className="tpl-btn" style={{ ['--a' as string]: isPrompt ? '#0b8f84' : '#1f6fff', ['--dim' as string]: isPrompt ? '#083f3c' : '#0c2a66', ['--move' as string]: '.65s cubic-bezier(.65,-.25,.25,1.3)' } as React.CSSProperties} onClick={() => void handleAsset(action)} disabled={busyAction !== null && !isBusy}>
                  <span className="fill"><span className="bar" style={{ width: isBusy || isDone ? pct + '%' : '0%' }} /></span>
                  <span className="icon" aria-hidden="true">
                    <svg className="lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path className="shackle" d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
                    <svg className="act" viewBox="0 0 24 24">{isPrompt ? <><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V6a2 2 0 0 1 2-2h9v1"/></> : <path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>}</svg>
                    <svg className="stop" viewBox="0 0 24 24"><path d="m7 7 10 10M17 7 7 17"/></svg>
                    <svg className="ok" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
                  </span>
                  <span className="label" aria-live="polite"><b>{title}</b><small>{sub}</small></span>
                  <span className="pct" aria-hidden="true">{pct}%</span>
                </button>
              );
            };
            return [common('download'), common('prompt')];
          })()}
        </div>
        {msg && <p className="mt-2 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{msg}</p>}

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
