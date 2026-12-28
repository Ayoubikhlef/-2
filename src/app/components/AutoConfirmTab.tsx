import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  MessageCircle,
  Package,
  PhoneCall,
  RefreshCw,
  Save,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../utils/api';
import { useLanguage } from '../contexts/LanguageContext';

type AutoConfirmSettings = {
  enabled: boolean;
  orders: boolean;
  services: boolean;
  sites: boolean;
  delayMinutes: number;
  since: { orders: string | null; services: string | null; sites: string | null };
  updatedAt: string | null;
};

type AutoConfirmResponse = {
  settings: AutoConfirmSettings;
  counts: { orders: number; services: number; sites: number };
  config: {
    configured: boolean;
    provider: 'graph' | 'webhook' | 'link';
    decisionLinks: boolean;
    envDelayMinutes: number;
  };
};

function Toggle({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`inline-flex h-7 w-12 shrink-0 items-center rounded-full border p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
        checked ? 'justify-end border-primary bg-primary' : 'justify-start border-white/15 bg-slate-800'
      } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
    >
      <span className="h-5 w-5 rounded-full bg-white shadow-sm" />
    </button>
  );
}

export function AutoConfirmTab() {
  const { t, language } = useLanguage();
  const [data, setData] = useState<AutoConfirmResponse | null>(null);
  const [draft, setDraft] = useState<AutoConfirmSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US';

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError('');
    try {
      const res = await api.get<AutoConfirmResponse>('/whatsapp/admin/auto-confirm');
      setData(res);
      setDraft(res.settings);
    } catch (err: any) {
      setError(err?.message || t({ ar: 'تعذّر تحميل الإعدادات', fr: 'Impossible de charger les paramètres', en: 'Could not load settings' }));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dirty = useMemo(() => {
    if (!data || !draft) return false;
    const saved = data.settings;
    return (
      saved.enabled !== draft.enabled ||
      saved.orders !== draft.orders ||
      saved.services !== draft.services ||
      saved.sites !== draft.sites ||
      saved.delayMinutes !== draft.delayMinutes
    );
  }, [data, draft]);

  const save = async () => {
    if (!draft || saving) return;
    const delay = Math.max(0, Math.min(1440, Math.floor(Number(draft.delayMinutes) || 0)));
    setSaving(true);
    try {
      const res = await api.put<{ ok: boolean; settings: AutoConfirmSettings }>('/whatsapp/admin/auto-confirm', {
        enabled: draft.enabled,
        orders: draft.orders,
        services: draft.services,
        sites: draft.sites,
        delayMinutes: delay,
      });
      setData((prev) => (prev ? { ...prev, settings: res.settings } : prev));
      setDraft(res.settings);
      toast.success(t({
        ar: 'تم حفظ إعدادات التأكيد التلقائي',
        fr: 'Paramètres de confirmation automatique enregistrés',
        en: 'Auto-confirmation settings saved',
      }));
      void load(false);
    } catch (err: any) {
      toast.error(err?.message || t({
        ar: 'تعذّر حفظ الإعدادات',
        fr: 'Impossible d’enregistrer les paramètres',
        en: 'Could not save settings',
      }));
    } finally {
      setSaving(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-white/50">
            {t({ ar: 'جاري تحميل الإعدادات...', fr: 'Chargement des paramètres...', en: 'Loading settings...' })}
          </p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-6 text-center">
        <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-red-400" />
        <p className="text-sm font-bold text-red-200">{error}</p>
        <button
          type="button"
          onClick={() => void load()}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
        >
          <RefreshCw className="h-4 w-4" />
          {t({ ar: 'إعادة المحاولة', fr: 'Réessayer', en: 'Retry' })}
        </button>
      </div>
    );
  }

  if (!data || !draft) return null;

  const providerLabel =
    data.config.provider === 'graph'
      ? t({ ar: 'القناة: WhatsApp Cloud API (Meta)', fr: 'Canal : WhatsApp Cloud API (Meta)', en: 'Channel: WhatsApp Cloud API (Meta)' })
      : data.config.provider === 'webhook'
        ? t({ ar: 'القناة: Webhook واتساب', fr: 'Canal : Webhook WhatsApp', en: 'Channel: WhatsApp webhook' })
        : t({ ar: 'القناة غير مهيأة — سيُنشأ رابط فقط', fr: 'Canal non configuré — lien uniquement', en: 'Channel not configured — link only' });

  const kinds = [
    {
      key: 'orders' as const,
      icon: Package,
      title: { ar: 'طلبات المنتجات', fr: 'Commandes produits', en: 'Product orders' },
      desc: {
        ar: 'تأكيد طلبات المنتجات من نموذج الدفع أو الطلب السريع مع صورة المنتج.',
        fr: 'Confirmation des commandes produits (formulaire ou commande rapide) avec la photo du produit.',
        en: 'Confirms product orders from checkout or quick order with the product photo.',
      },
      count: data.counts.orders,
    },
    {
      key: 'services' as const,
      icon: Wrench,
      title: { ar: 'حجوزات الخدمات', fr: 'Réservations services', en: 'Service bookings' },
      desc: {
        ar: 'تأكيد حجوزات الخدمات المكتبية والتقنية مع تفاصيل الخدمة.',
        fr: 'Confirmation des réservations de services avec le détail de la prestation.',
        en: 'Confirms office/tech service bookings with the service details.',
      },
      count: data.counts.services,
    },
    {
      key: 'sites' as const,
      icon: Globe,
      title: { ar: 'طلبات إنشاء المواقع', fr: 'Demandes de site web', en: 'Website requests' },
      desc: {
        ar: 'تأكيد طلبات مصنع المواقع مع صورة القالب المختار.',
        fr: 'Confirmation des demandes de l’usine à sites avec l’aperçu du modèle choisi.',
        en: 'Confirms website-factory requests with the chosen template image.',
      },
      count: data.counts.sites,
    },
  ];

  const pendingLabel = (count: number) =>
    count === 0
      ? t({ ar: 'لا توجد طلبات بانتظار التأكيد', fr: 'Aucune commande en attente', en: 'No orders awaiting confirmation' })
      : t({
          ar: `${count} طلب جديد بانتظار التأكيد`,
          fr: `${count} nouvelle(s) commande(s) en attente`,
          en: `${count} new order(s) awaiting confirmation`,
        });

  const masterDescription = t({
    ar: 'عند التفعيل يتواصل النظام تلقائياً عبر واتساب مع رقم هاتف الزبون ويؤكد له الطلب (منتج، خدمة، أو موقع) بعد المدة المحددة. عند الإيقاف يبقى التأكيد اليدوي متاحاً من زر واتساب في صفحة الطلبات.',
    fr: 'Une fois activé, le système contacte automatiquement le client sur WhatsApp au numéro de téléphone fourni dans la commande et confirme la commande (produit, service ou site) après le délai choisi. Désactivé, la confirmation manuelle reste disponible via le bouton WhatsApp des commandes.',
    en: 'When enabled, the system automatically contacts the customer on WhatsApp at the phone number in the order and confirms it (product, service or website) after the chosen delay. When off, manual confirmation stays available from the WhatsApp button on orders.',
  });

  return (
    <div className="max-w-4xl space-y-5">
      {/* Intro */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/15">
            <PhoneCall className="h-6 w-6 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-white">
              {t({ ar: 'الرد والتأكيد التلقائي للطلبات', fr: 'Réponse et confirmation automatiques des commandes', en: 'Automatic Order Reply & Confirmation' })}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-white/60">
              {t({
                ar: 'إعدادات التواصل التلقائي مع الزبون عبر الهاتف (واتساب) لتأكيد جميع الطلبات: المنتجات، الخدمات، وإنشاء المواقع. يمكن للزبون بعدها الرد بتأكيد أو رفض الطلب لتحديث حالته.',
                fr: 'Paramètres de contact automatique du client sur WhatsApp pour confirmer toutes les commandes : produits, services et création de sites. Le client peut ensuite répondre pour confirmer ou refuser la commande.',
                en: 'Settings for automatically contacting the customer on WhatsApp to confirm all orders: products, services, and website creation. The customer can reply to confirm or reject the order.',
              })}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                data.config.configured
                  ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-400/25 bg-amber-500/15 text-amber-300'
              }`}>
                {data.config.configured ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {providerLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/50 px-3 py-1 text-xs font-semibold text-white/55">
                <MessageCircle className="h-3.5 w-3.5" />
                {t({ ar: 'التواصل عبر رقم هاتف الطلب', fr: 'Contact via le téléphone de la commande', en: 'Contact via the order phone number' })}
              </span>
            </div>
            {!data.config.configured && (
              <p className="mt-3 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-200/90">
                {t({
                  ar: 'مزود واتساب غير مهيأ على الخادم حالياً؛ لن تُرسل الرسائل تلقائياً إلى الزبون حتى يتم ضبط إعدادات واتساب. الإعدادات أدناه تُحفظ وتُطبّق فور توفر القناة.',
                  fr: 'Aucun fournisseur WhatsApp n’est configuré sur le serveur ; les messages ne seront pas envoyés automatiquement tant que WhatsApp n’est pas configuré. Les réglages ci-dessous sont enregistrés et s’appliqueront dès que le canal sera disponible.',
                  en: 'No WhatsApp provider is configured on the server; messages will not be sent automatically until WhatsApp is configured. The settings below are saved and will apply as soon as the channel is available.',
                })}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Toggle + types + delay */}
      <section className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="min-w-0">
            <p className="text-sm font-bold text-white sm:text-base">
              {t({ ar: 'تفعيل التأكيد التلقائي لكل الطلبات', fr: 'Activer la confirmation automatique de toutes les commandes', en: 'Enable automatic confirmation for all orders' })}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/50">{masterDescription}</p>
          </div>
          <Toggle
            checked={draft.enabled}
            onChange={(v) => setDraft({ ...draft, enabled: v })}
            label={t({ ar: 'تفعيل التأكيد التلقائي لكل الطلبات', fr: 'Activer la confirmation automatique', en: 'Enable automatic confirmation' })}
          />
        </div>

        <div className={`grid grid-cols-1 gap-3 md:grid-cols-3 ${draft.enabled ? '' : 'opacity-55'}`}>
          {kinds.map(({ key, icon: Icon, title, desc, count }) => (
            <div key={key} className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-950/40 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <p className="text-sm font-bold text-white">{t(title)}</p>
                </div>
                <Toggle
                  checked={draft[key]}
                  disabled={!draft.enabled}
                  onChange={(v) => setDraft({ ...draft, [key]: v })}
                  label={t(title)}
                />
              </div>
              <p className="text-xs leading-relaxed text-white/50">{t(desc)}</p>
              <p className="mt-auto text-[11px] font-semibold text-white/40">{pendingLabel(count)}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
          <div className="mb-2 flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <label htmlFor="auto-confirm-delay" className="text-sm font-bold text-white">
              {t({ ar: 'المهلة قبل الإرسال التلقائي (بالدقائق)', fr: 'Délai avant envoi automatique (minutes)', en: 'Delay before automatic send (minutes)' })}
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="auto-confirm-delay"
              type="number"
              min={0}
              max={1440}
              inputMode="numeric"
              value={draft.delayMinutes}
              onChange={(e) => {
                const next = e.target.value === '' ? 0 : Math.max(0, Math.min(1440, Math.floor(Number(e.target.value) || 0)));
                setDraft({ ...draft, delayMinutes: next });
              }}
              className="w-28 rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-primary/60"
            />
            {[0, 5, 15, 30, 60].map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => setDraft({ ...draft, delayMinutes: minutes })}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                  draft.delayMinutes === minutes
                    ? 'border-primary bg-primary text-slate-950'
                    : 'border-white/10 bg-slate-800 text-white/60 hover:bg-slate-700'
                }`}
              >
                {minutes === 0
                  ? t({ ar: 'فوري', fr: 'Immédiat', en: 'Immediate' })
                  : `${minutes} ${t({ ar: 'د', fr: 'min', en: 'min' })}`}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/45">
            {t({
              ar: 'يفحص النظام الطلبات الجديدة كل دقيقتين. القيمة 0 ترسل في أقرب دورة. إعادة التفعيل بعد الإيقاف تبدأ فقط بالطلبات الجديدة من لحظة التفعيل.',
              fr: 'Le système vérifie les nouvelles commandes toutes les 2 minutes. 0 envoie au prochain passage. Après une réactivation, seules les commandes créées à partir de ce moment sont concernées.',
              en: 'The system checks new orders every 2 minutes. 0 sends on the next pass. Re-enabling only applies to orders created from that moment on.',
            })}
          </p>
        </div>
      </section>

      {/* Footer actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-white/40">
          {data.settings.updatedAt
            ? `${t({ ar: 'آخر تحديث:', fr: 'Dernière mise à jour :', en: 'Last updated:' })} ${new Date(data.settings.updatedAt).toLocaleString(locale)}`
            : t({ ar: 'الإعدادات الافتراضية: مفعّل لكل الطلبات', fr: 'Réglages par défaut : activé pour toutes les commandes', en: 'Default settings: enabled for all orders' })}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900 px-4 py-2.5 text-sm font-bold text-white/75 transition-colors hover:bg-slate-800 disabled:opacity-40"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {t({ ar: 'تحديث', fr: 'Actualiser', en: 'Refresh' })}
          </button>
          <button
            type="button"
            onClick={() => setDraft(data.settings)}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900 px-4 py-2.5 text-sm font-bold text-white/75 transition-colors hover:bg-slate-800 disabled:opacity-40"
          >
            {t({ ar: 'استرجاع', fr: 'Rétablir', en: 'Reset' })}
          </button>
          <button
            type="button"
            onClick={() => void save()}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-slate-950 transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {t({ ar: 'حفظ الإعدادات', fr: 'Enregistrer', en: 'Save Settings' })}
          </button>
        </div>
      </div>
    </div>
  );
}
