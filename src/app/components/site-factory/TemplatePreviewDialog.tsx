import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy, Download, ExternalLink, Monitor, Smartphone, X, Lock, Loader2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { templateDescription, templateName, type FactoryTemplate } from './factoryUtils';
import { CATEGORY_LABELS, CATEGORY_TINT, displayCategory } from './templateCategories';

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
}: {
  templates: FactoryTemplate[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
  onUse: (template: FactoryTemplate) => void;
}) {
  const { t, language } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mobile, setMobile] = useState(false);
  const [busyAction, setBusyAction] = useState<Action | null>(null);
  const [paid, setPaid] = useState(false);
  const [msg, setMsg] = useState('');
  const [promptDone, setPromptDone] = useState(false);
  const [promptDown, setPromptDown] = useState(false);
  const promptTimer = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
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
    setPromptDown(false);
    if (promptTimer.current) window.clearTimeout(promptTimer.current);
  }, [template?.slug]);

  useEffect(
    () => () => {
      if (promptTimer.current) window.clearTimeout(promptTimer.current);
    },
    [],
  );

  const thock = () => {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ac = audioRef.current || new Ctx();
    audioRef.current = ac;
    void ac.resume();
    const o = ac.createOscillator();
    const g = ac.createGain();
    const t = ac.currentTime;
    o.type = 'triangle';
    o.frequency.setValueAtTime(320, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.08);
    g.gain.setValueAtTime(0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t);
    o.stop(t + 0.12);
  };

  const markPromptCopied = () => {
    thock();
    setPromptDown(true);
    window.setTimeout(() => setPromptDown(false), 110);
    setPromptDone(true);
    if (promptTimer.current) window.clearTimeout(promptTimer.current);
    promptTimer.current = window.setTimeout(() => setPromptDone(false), 1800);
  };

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
  const demoUrl = `/templates/${template.slug}/`;
  const bucket = displayCategory(template.category, template.slug);
  const go = (delta: number) => {
    const next = index + delta;
    if (next >= 0 && next < templates.length) onNavigate(next);
  };

  async function handleAsset(action: Action) {
    if (!template || busyAction) return;
    setMsg('');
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
                markPromptCopied();
                setMsg(t({ ar: 'تم نسخ البرومبت.', fr: 'Prompt copié.', en: 'Prompt copied.' }));
              } else {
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
          <iframe key={template.slug} src={demoUrl} title={t({ ar: `معاينة ${templateName(template, language)}`, fr: `Aperçu de ${templateName(template, language)}`, en: `${templateName(template, language)} preview` })} className="h-[min(58vh,520px)] min-h-[300px] w-full border-0" />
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
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-foreground">{t({ ar: 'احصل على البرومبت وملف القالب', fr: 'Obtenir le prompt et le fichier du template', en: 'Get the prompt and template file' })}</p>
            <p className="text-[11px] text-muted-foreground">{t({ ar: paid ? 'تم الدفع - يمكنك النسخ والتحميل الآن.' : 'الدفع عبر SlickPay يفتح الوصول فوراً.', fr: paid ? 'Paiement confirmé - vous pouvez copier et télécharger.' : 'Le paiement via SlickPay débloque l\'accès immédiatement.', en: paid ? 'Payment confirmed - you can copy and download now.' : 'Payment via SlickPay unlocks access instantly.' })}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleAsset('prompt')}
            disabled={busyAction !== null}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border-0 px-4 text-xs font-bold transition-[transform,box-shadow,background-color] duration-75 disabled:opacity-60"
            style={
              promptDone
                ? {
                    background: 'linear-gradient(#3b8f72, #1e6b53)',
                    color: '#fff',
                    boxShadow: promptDown
                      ? '0 1px 0 #154d3c, 0 2px 4px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.3)'
                      : '0 6px 0 #154d3c, 0 9px 10px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.3)',
                    transform: promptDown ? 'translateY(5px)' : 'translateY(0)',
                  }
                : {
                    background: 'linear-gradient(#f8f6f2, #ddd6cc)',
                    color: '#1a1714',
                    boxShadow: promptDown
                      ? '0 1px 0 #a89d8f, 0 2px 4px rgba(0,0,0,.25), inset 0 1px 0 #fff'
                      : '0 6px 0 #a89d8f, 0 9px 10px rgba(0,0,0,.25), inset 0 1px 0 #fff',
                    transform: promptDown ? 'translateY(5px)' : 'translateY(0)',
                  }
            }
          >
            {busyAction === 'prompt' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : paid ? (
              promptDone ? (
                <span aria-hidden="true" className="text-sm font-black leading-none">✓</span>
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            {promptDone
              ? t({ ar: 'تم النسخ', fr: 'Copié', en: 'Copied' })
              : t({ ar: 'نسخ البرومبت', fr: 'Copier le prompt', en: 'Copy prompt' })}
          </button>
          <button type="button" onClick={() => void handleAsset('download')} disabled={busyAction !== null} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 text-xs font-bold text-primary transition hover:bg-primary/10 disabled:opacity-60">
            {busyAction === 'download' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : paid ? <Download className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
            {t({ ar: 'تحميل ملف القالب', fr: 'Télécharger le fichier', en: 'Download template file' })}
          </button>
        </div>
        {msg && <p className="mt-2 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{msg}</p>}
      </div>
    </dialog>
  );
}
