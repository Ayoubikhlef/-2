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
  voiceEnabled: boolean;
  delayMinutes: number;
  since: { orders: string | null; services: string | null; sites: string | null };
  voiceSince: string | null;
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
    voice: {
      configured: boolean;
      provider: 'twilio' | 'none';
    };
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
  const [testing, setTesting] = useState(false);
  const [testPhone, setTestPhone] = useState('');
  const [testLanguage, setTestLanguage] = useState<'ar' | 'fr' | 'en'>('ar');
  const [error, setError] = useState('');

  const locale = language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US';

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError('');
    try {
      const res = await api.get<AutoConfirmResponse>('/whatsapp/admin/auto-confirm');
      setData(res);
      setDraft({
        ...res.settings,
        voiceEnabled: !!res.settings.voiceEnabled,
        voiceSince: res.settings.voiceSince ?? null,
      });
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
      saved.voiceEnabled !== draft.voiceEnabled ||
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
        voiceEnabled: draft.voiceEnabled,
        delayMinutes: delay,
      });
      setData((prev) => (prev ? { ...prev, settings: res.settings } : prev));
      setDraft({
        ...res.settings,
        voiceEnabled: !!res.settings.voiceEnabled,
        voiceSince: res.settings.voiceSince ?? null,
      });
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

  const placeTestCall = async () => {
    const phone = testPhone.trim();
    if (!phone || testing) return;
    setTesting(true);
    try {
      await api.post<{ ok: boolean; callSid?: string; status?: string }>('/whatsapp/admin/test-call', {
        phone,
        language: testLanguage,
      });
      toast.success(t({
        ar: 'تم بدء المكالمة التجريبية. أجب على الهاتف واضغط 1 للتأكيد أو 2 للرفض.',
        fr: 'L’appel de test est lancé. Répondez et appuyez sur 1 pour confirmer ou 2 pour refuser.',
        en: 'Test call started. Answer and press 1 to confirm or 2 to reject.',
      }));
    } catch (err: any) {
      toast.error(err?.message || t({
        ar: 'تعذّر إجراء المكالمة التجريبية',
        fr: 'Impossible de passer l’appel de test',
        en: 'Could not place the test call',
      }));
    } finally {
      setTesting(false);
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

  const voiceConfigured = data.config.voice?.configured === true;
  const voiceProviderLabel = voiceConfigured
    ? t({ ar: 'المكالمات الصوتية: Twilio جاهز', fr: 'Appels vocaux : Twilio prêt', en: 'Voice calls: Twilio ready' })
    : t({ ar: 'المكالمات الصوتية غير مهيأة', fr: 'Appels vocaux non configurés', en: 'Voice calls not configured' });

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
    ar: 'عند التفعيل يتواصل النظام تلقائياً مع رقم هاتف الزبون عبر واتساب، وعبر مكالمة صوتية حقيقية إذا كانت قناة المكالمات مفعّلة، لتأكيد الطلب (منتج، خدمة، أو موقع) بعد المدة المحددة. عند الإيقاف يبقى التأكيد اليدوي متاحاً من زر واتساب في صفحة الطلبات.',
    fr: 'Une fois activé, le système contacte automatiquement le client au numéro fourni sur WhatsApp et, si le canal vocal est activé, par un véritable appel téléphonique pour confirmer la commande (produit, service ou site) après le délai choisi. Désactivé, la confirmation manuelle reste disponible via le bouton WhatsApp des commandes.',
    en: 'When enabled, the system automatically contacts the customer at the order phone number on WhatsApp and, when the voice channel is enabled, by a real phone call to confirm the order (product, service or website) after the chosen delay. When off, manual confirmation stays available from the WhatsApp button on orders.',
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
                ar: 'إعدادات التواصل التلقائي مع الزبون عبر الهاتف (واتساب ومكالمات صوتية) لتأكيد جميع الطلبات: المنتجات، الخدمات، وإنشاء المواقع. يمكن للزبون تأكيد أو رفض الطلب بالرد أو بزر الهاتف لتحديث حالته تلقائياً.',
                fr: 'Paramètres de contact automatique du client (WhatsApp et appels vocaux) pour confirmer toutes les commandes : produits, services et création de sites. Le client peut confirmer ou refuser par message ou via le clavier du téléphone pour mettre à jour la commande.',
                en: 'Settings for automatically contacting the customer (WhatsApp and voice calls) to confirm all orders: products, services, and website creation. The customer can confirm or reject by message or phone keypad to update the order.',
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
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                voiceConfigured
                  ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-400/25 bg-amber-500/15 text-amber-300'
              }`}>
                {voiceConfigured ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {voiceProviderLabel}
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

      {/* Voice call channel */}
      <section className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-6">
        <div className="flex flex-col gap-4 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/15">
              <PhoneCall className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white sm:text-base">
                {t({ ar: 'المكالمات الصوتية التلقائية للطلبات', fr: 'Appels vocaux automatiques des commandes', en: 'Automatic order voice calls' })}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/50">
                {t({
                  ar: 'يتصل النظام تلقائياً بالزبون على رقم هاتفه ويقرأ له تفاصيل الطلب بصوت عربي أو فرنسي أو إنجليزي: اضغط 1 للتأكيد أو 2 للرفض. تتبع المكالمات نفس أنواع الطلبات والمهلة أعلاه.',
                  fr: 'Le système appelle automatiquement le client et lit les détails de la commande en arabe, français ou anglais : appuyez sur 1 pour confirmer ou 2 pour refuser. Les appels suivent les mêmes types de commandes et le même délai que ci-dessus.',
                  en: 'The system automatically calls the customer and reads the order details in Arabic, French or English: press 1 to confirm or 2 to reject. Calls follow the same order types and delay as above.',
                })}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3 self-start sm:self-auto">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              voiceConfigured
                ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/25 bg-amber-500/15 text-amber-300'
            }`}>
              {voiceConfigured ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
              {voiceProviderLabel}
            </span>
            <Toggle
              checked={draft.voiceEnabled}
              disabled={!draft.enabled || (!voiceConfigured && !draft.voiceEnabled)}
              onChange={(v) => setDraft({ ...draft, voiceEnabled: v })}
              label={t({ ar: 'تفعيل المكالمات الصوتية التلقائية', fr: 'Activer les appels vocaux automatiques', en: 'Enable automatic voice calls' })}
            />
          </div>
        </div>

        {!voiceConfigured && (
          <p className="rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-200/90">
            {t({
              ar: 'قناة المكالمات غير مهيأة على الخادم. أضف متغيرات Twilio (TWILIO_ACCOUNT_SID و TWILIO_AUTH_TOKEN و TWILIO_FROM_NUMBER) في إعدادات الخادم ثم أعد النشر لتفعيل زر المكالمات. في الحساب التجريبي المجاني يمكن الاتصال بالأرقام الموثقة فقط.',
              fr: 'Le canal vocal n’est pas configuré sur le serveur. Ajoutez les variables Twilio (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER) puis redéployez pour activer l’interrupteur des appels. Un compte d’essai gratuit ne peut appeler que des numéros vérifiés.',
              en: 'The voice channel is not configured on the server. Add the Twilio variables (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER) and redeploy to enable the call switch. A free trial account can only call verified numbers.',
            })}
          </p>
        )}

        {voiceConfigured && draft.voiceEnabled && (
          <p className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs leading-relaxed text-emerald-200/85">
            {t({
              ar: 'المكالمات مفعّلة. عند أول تفعيل تبدأ المكالمات فقط بالطلبات الجديدة التي تُنشأ من لحظة الحفظ. يمكنك تجربة القناة الآن برقم هاتفك.',
              fr: 'Les appels sont activés. Lors de la première activation, seules les nouvelles commandes créées à partir de l’enregistrement sont appelées. Vous pouvez tester le canal maintenant avec votre téléphone.',
              en: 'Calls are enabled. On first activation only new orders created from the moment of saving are called. You can test the channel now with your phone.',
            })}
          </p>
        )}

        {voiceConfigured && (
          <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
            <div className="mb-2 flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-primary" />
              <label htmlFor="auto-confirm-test-phone" className="text-sm font-bold text-white">
                {t({ ar: 'مكالمة تجريبية (اختياري)', fr: 'Appel de test (optionnel)', en: 'Test call (optional)' })}
              </label>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                id="auto-confirm-test-phone"
                type="tel"
                dir="ltr"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+213 5 55 12 34 56"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-left text-sm text-white outline-none placeholder:text-white/30 focus:border-primary/60"
              />
              <select
                aria-label={t({ ar: 'لغة المكالمة التجريبية', fr: 'Langue de l’appel de test', en: 'Test call language' })}
                value={testLanguage}
                onChange={(e) => setTestLanguage(e.target.value as 'ar' | 'fr' | 'en')}
                className="w-full rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-primary/60 sm:w-36"
              >
                <option value="ar">العربية</option>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
              <button
                type="button"
                onClick={() => void placeTestCall()}
                disabled={testing || !testPhone.trim()}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <PhoneCall className="h-4 w-4" />}
                {testing
                  ? t({ ar: 'جاري الاتصال...', fr: 'Appel en cours...', en: 'Calling...' })
                  : t({ ar: 'اتصال تجريبي', fr: 'Appel de test', en: 'Test call' })}
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/45">
              {t({
                ar: 'يرن هاتفك برسالة تجريبية: اضغط 1 أو 2 للتحقق من عمل لوحة المفاتيح. لا يرتبط هذا الاختبار بأي طلب. في التجربة المجانية من Twilio يجب أولاً توثيق الرقم المستلم من لوحة Twilio.',
                fr: 'Votre téléphone sonne avec un message de test : appuyez sur 1 ou 2 pour vérifier le clavier. Cet appel ne touche aucune commande. Avec l’essai gratuit Twilio, le numéro destinataire doit d’abord être vérifié dans la console Twilio.',
                en: 'Your phone rings with a test message: press 1 or 2 to verify the keypad. This call does not touch any order. On a Twilio free trial, the destination number must first be verified in the Twilio console.',
              })}
            </p>
          </div>
        )}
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
