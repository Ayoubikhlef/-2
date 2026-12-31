import { useRef, useState, type ReactNode } from 'react';
import { TemplatePreviewMedia } from './TemplatePreviewMedia';
import {
  AlertCircle,
  BadgeCheck,
  Box,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  Globe,
  ImagePlus,
  Loader2,
  MessageCircle,
  Receipt,
  ShoppingBag,
  Smartphone,
  Trash2,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../utils/api';
import {
  IMAGE_LIMITS,
  STATUS_META,
  SITE_STATUS_META,
  categoryLabel,
  compressImage,
  copyText,
  fieldClass,
  formatDate,
  money,
  packageFeatures,
  pickLocalized,
  readAsDataURL,
  templateDescription,
  templateName,
  waLink,
  type FactoryPackage,
  type FactorySettings,
  type FactoryTemplate,
  type Localized,
} from './factoryUtils';
import { CATEGORY_TINT, displayCategory, isThreeDTemplate } from './templateCategories';

export function Field({
  label,
  required,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className || ''}`}>
      <span className="mb-1.5 flex items-center gap-1 text-[13px] font-semibold text-foreground/90">
        {label}
        {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-500">
          <AlertCircle className="h-3 w-3 shrink-0" />
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </label>
  );
}

export function StatusPill({ status, kind = 'request' }: { status: string; kind?: 'request' | 'site' }) {
  const { t } = useLanguage();
  const meta = (kind === 'site' ? SITE_STATUS_META : STATUS_META)[status] || {
    label: { ar: status, fr: status, en: status },
    classes: 'bg-gray-100 text-slate-600 dark:bg-gray-500/15 dark:text-slate-300',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${meta.classes}`}
    >
      {t(meta.label)}
    </span>
  );
}

const TEMPLATE_ICONS: Record<string, typeof CreditCard> = {
  store: Wallet,
  company: BadgeCheck,
  portfolio: ImagePlus,
  card: Smartphone,
  restaurant: Receipt,
  landing: MessageCircle,
  medical: BadgeCheck,
  pharmacy: Wallet,
  lawyer: BadgeCheck,
  realestate: BadgeCheck,
  education: BadgeCheck,
  fitness: MessageCircle,
  beauty: ImagePlus,
  photography: ImagePlus,
  wedding: ImagePlus,
  travel: MessageCircle,
  construction: BadgeCheck,
  agriculture: Wallet,
  electronics: Wallet,
  fashion: Wallet,
  bakery: Receipt,
  carrental: Wallet,
  'car-showroom-dz': Wallet,
  nonprofit: MessageCircle,
  events: MessageCircle,
  clinic: BadgeCheck,
  hotel: BadgeCheck,
  showroom: Wallet,
  digital: BadgeCheck,
  gym: MessageCircle,
  boutique: Wallet,
  saas: Smartphone,
  bistro: Receipt,
  agency: BadgeCheck,
  cleaning: BadgeCheck,
  salon: ImagePlus,

  // New visual styles
  'dark-gallery': ImagePlus,
  'gradient-corporate': BadgeCheck,
  'minimalist-portfolio': ImagePlus,
  'bold-branding': ImagePlus,
  neumorphic: Smartphone,
  'vibrant-commerce': Wallet,
  'elegant-portfolio': ImagePlus,
  'tech-dashboard': Smartphone,
  storyteller: ImagePlus,
  'premium-lifestyle': ImagePlus,
  'bold-portfolio': ImagePlus,
  'graphic-design': ImagePlus,
  'video-production': ImagePlus,

  // New niche templates
  'automotive-service': Wallet,
  'auto-tuning': Wallet,
  'insurance-company': BadgeCheck,
  'private-clinic': BadgeCheck,
  'dental-center': BadgeCheck,
  'mental-health': BadgeCheck,
  hospital: BadgeCheck,
  'bakery-patisserie': Receipt,
  pizzeria: Receipt,
  'coffee-cafe': Receipt,
  'restaurant-mediterranean': Receipt,
  'delivery-service': Receipt,
  'personal-trainer': MessageCircle,
  'dance-studio': MessageCircle,
  'yoga-studio': MessageCircle,
  'lawyer-corporate': BadgeCheck,
  'accounting-office': BadgeCheck,
  'financial-advisor': BadgeCheck,
  'translation-company': BadgeCheck,
  'cleaning-service': BadgeCheck,
  'plumbing-service': BadgeCheck,
  'electrician-service': BadgeCheck,
  'pest-control': BadgeCheck,
  'moving-service': BadgeCheck,
  landscaping: BadgeCheck,
  'web-development': Smartphone,
  'digital-marketing': BadgeCheck,
  'seo-services': BadgeCheck,
  'photography-studio': ImagePlus,
  'content-writer': BadgeCheck,
  'ecommerce-dz': Wallet,
  'fashion-boutique': Wallet,
  'jewelry-showroom': Wallet,
  handcrafts: Wallet,
  'digital-products': Wallet,
  'online-courses': BadgeCheck,
  'language-school': BadgeCheck,
  'tutoring-service': BadgeCheck,
  'travel-tourism': MessageCircle,
  'hotel-resort': BadgeCheck,
  'airbnb-property': BadgeCheck,
  'car-wash': Wallet,
  'tire-service': Wallet,

  // 3D templates
  ascend: Box,
  nova: Box,
  mercury: Box,
  voltrix: Box,
  aeris: Box,
  prism: Box,
  portale: Box,
  slhtte: Box,
  'oat-ember': Box,
  vestra: Box,
  'harlow-barbershop': Box,
  'copperline-gym': Box,
  'krung-travel': Box,
  'jack-3d-portfolio': Box,
  'aero-drift-sneaker': Box,
  'lumen-wick-candle': Box,
  'maison-verrel-rail': Box,
  'perle-dress-rail': Box,
  'virtualfit-tryon': Box,
  'velia-creative-ai': Box,
  'rovin-chrome-footer': Box,
  'harborlux-summit': Box,
  'cave-ostara-cheese': Box,
  'maison-levain-bakery': Box,
  'halden-peaks-alpine': Box,
  'ember-bun-burger': Box,
  'seoul-street-menu': Box,
  'ember-wick-scents': Box,
  'haven-smart-home': Box,
  'kerbside-streetwear': Box,
  'aperture-row-camera': Box,
  'orvel-fragrance-store': Box,
  'bloom-ai-hero': Globe,
  'nexova-404-planet': Globe,
  'atelia-spatial-closet': ShoppingBag,
  'n07-parka-3d-dashboard': Box,
  'volta-haus': Box,
  landed: Globe,
  callie: Globe,
  gymlife: Globe,
  'html5up-dimension': Globe,
  'html5up-editorial': Globe,
  'html5up-eventually': Globe,
  'html5up-phantom': Globe,
  'html5up-spectral': Globe,
  photolook: Globe,
  shionhouse: Globe,
  'startbootstrap-agency': Globe,
  'startbootstrap-grayscale': Globe,
  'templatemo-572': Globe,
  'templatemo-631': Globe,
  timezone: Globe,
  'templatemo-588-ebook-landing': Globe,
  'templatemo-611-maison-doree': ShoppingBag,
  'templatemo-559-zay-shop': ShoppingBag,
  'templatemo-571-hexashop': ShoppingBag,
  'templatemo-574-mexant': BadgeCheck,
  'templatemo-575-leadership-event': Globe,
  'templatemo-577-liberty-market': Globe,
  'templatemo-428-kool-store': ShoppingBag,
  'templatemo-599-noir-fashion': ShoppingBag,
  'templatemo-582-tale-seo-agency': Globe,
  'templatemo-587-tiya-golf-club': Globe,
  'templatemo-593-personal-shape': Globe,
  'templatemo-591-villa-agency': Globe,
  'mohbuild-orbit': Box,
  'sabq-running': ShoppingBag,
  'finlo-ar-glass': Wallet,
  nabd: BadgeCheck,
  fivefold: Globe,
  'aos-devices-orbit': Box,
  'aos-circuit-city': Box,
  'aos-delivery-globe': Box,
  'aos-neural': Box,
  'aos-paper-to-pixels': Box,
  'aos-workshop-diorama': Box,
  'lens-grid': Box,
  'loamy-garden-workwear': ShoppingBag,
  'iris-perfume-turn': Box,
  'vell-lookbook': ShoppingBag,
  'book-archive': Box,
  'savanna-coach-booking': Box,
  'freight-services-hero': Globe,
  'cross-border': Globe,
  'workwear-store': ShoppingBag,
  'amouage': ShoppingBag,
  'jamra': Receipt,
  'lumea-rose': ShoppingBag,
  'sakba': ShoppingBag,
  'gissah-kuwait': ShoppingBag,
  'madar-gt': Box,
};

// Maps the extended templates to one of the six designed preview layouts.
const PREVIEW_ALIAS: Record<string, string> = {
  pharmacy: 'store',
  agriculture: 'store',
  electronics: 'store',
  fashion: 'store',
  carrental: 'store',
  'car-showroom-dz': 'store',
  showroom: 'store',
  boutique: 'store',
  'vibrant-commerce': 'store',
  'ecommerce-dz': 'store',
  'fashion-boutique': 'store',
  'jewelry-showroom': 'store',
  handcrafts: 'store',
  'digital-products': 'store',
  'auto-tuning': 'store',
  'tire-service': 'store',

  bakery: 'restaurant',
  'bakery-patisserie': 'restaurant',
  pizzeria: 'restaurant',
  'coffee-cafe': 'restaurant',
  'restaurant-mediterranean': 'restaurant',
  'delivery-service': 'restaurant',
  bistro: 'restaurant',

  beauty: 'portfolio',
  photography: 'portfolio',
  wedding: 'portfolio',
  salon: 'portfolio',
  'dark-gallery': 'portfolio',
  'minimalist-portfolio': 'portfolio',
  'elegant-portfolio': 'portfolio',
  storyteller: 'portfolio',
  'bold-portfolio': 'portfolio',
  'premium-lifestyle': 'portfolio',
  'graphic-design': 'portfolio',
  'video-production': 'portfolio',
  'photography-studio': 'portfolio',

  medical: 'company',
  lawyer: 'company',
  realestate: 'company',
  education: 'company',
  construction: 'company',
  clinic: 'company',
  hotel: 'company',
  digital: 'company',
  saas: 'company',
  agency: 'company',
  cleaning: 'company',
  'gradient-corporate': 'company',
  'bold-branding': 'company',
  neumorphic: 'company',
  'tech-dashboard': 'company',
  'insurance-company': 'company',
  'private-clinic': 'company',
  'dental-center': 'company',
  'mental-health': 'company',
  hospital: 'company',
  'lawyer-corporate': 'company',
  'accounting-office': 'company',
  'financial-advisor': 'company',
  'translation-company': 'company',
  'cleaning-service': 'company',
  'plumbing-service': 'company',
  'electrician-service': 'company',
  'pest-control': 'company',
  'moving-service': 'company',
  landscaping: 'company',
  'web-development': 'company',
  'digital-marketing': 'company',
  'seo-services': 'company',
  'content-writer': 'company',
  'online-courses': 'company',
  'language-school': 'company',
  'tutoring-service': 'company',
  'hotel-resort': 'company',
  'airbnb-property': 'company',
  'automotive-service': 'company',
  'car-wash': 'company',

  fitness: 'landing',
  travel: 'landing',
  nonprofit: 'landing',
  events: 'landing',
  gym: 'landing',
  'personal-trainer': 'landing',
  'dance-studio': 'landing',
  'yoga-studio': 'landing',
  'travel-tourism': 'landing',
};

export function TemplatePreview({
  slug: rawSlug,
  accent,
  large = false,
}: {
  slug: string;
  accent: string;
  large?: boolean;
}) {
  const slug = PREVIEW_ALIAS[rawSlug] || rawSlug;
  const tint = `${accent}1f`;
  const stronger = `${accent}33`;
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-white ring-1 ring-slate-900/5 ${large ? 'h-64' : 'h-36'}`}
    >
      <div className="flex h-6 items-center gap-1 border-b border-slate-100 px-2">
        <span className="h-1.5 w-1.5 rounded-lg bg-red-300" />
        <span className="h-1.5 w-1.5 rounded-lg bg-primary" />
        <span className="h-1.5 w-1.5 rounded-lg bg-primary" />
        <span className="ms-auto h-1.5 w-8 rounded-lg" style={{ backgroundColor: accent }} />
        <span className="ms-1 h-1.5 w-4 rounded-lg bg-slate-200" />
      </div>
      <div className="absolute inset-x-0 bottom-0 top-6 p-2.5">
        {slug === 'store' && (
          <div className="flex h-full flex-col gap-1.5">
            <div className="flex flex-1 gap-2">
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
                <div className="h-2 w-11/12 rounded-lg bg-slate-300" />
                <div className="h-1.5 w-8/12 rounded-lg bg-slate-200" />
                <div className="h-1 w-6/12 rounded-lg bg-slate-200" />
                <div className="mt-1 h-3.5 w-14 rounded-md" style={{ backgroundColor: accent }} />
              </div>
              <div
                className="w-2/5 rounded-lg"
                style={{ background: `linear-gradient(135deg, ${stronger}, ${tint})` }}
              />
            </div>
            <div className="grid flex-1 grid-cols-4 gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-md bg-gray-50 p-1 ring-1 ring-slate-100">
                  <div className="h-1/2 rounded" style={{ backgroundColor: tint }} />
                  <div className="mt-1 h-1 w-4/5 rounded-lg bg-slate-200" />
                  <div className="mt-0.5 h-1 w-2/5 rounded-lg" style={{ backgroundColor: accent }} />
                </div>
              ))}
            </div>
          </div>
        )}
        {slug === 'company' && (
          <div className="flex h-full flex-col gap-1.5">
            <div className="flex flex-col items-center gap-1 pt-1">
              <div className="h-1 w-10 rounded-lg" style={{ backgroundColor: tint }} />
              <div className="h-2 w-2/3 rounded-lg bg-slate-300" />
              <div className="h-1.5 w-1/2 rounded-lg bg-slate-200" />
              <div className="mt-0.5 h-3 w-12 rounded" style={{ backgroundColor: accent }} />
            </div>
            <div className="grid flex-1 grid-cols-3 gap-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-md bg-gray-50 p-1.5 ring-1 ring-slate-100">
                  <div className="h-4 w-4 rounded" style={{ backgroundColor: stronger }} />
                  <div className="mt-1 h-1 w-4/5 rounded-lg bg-slate-300" />
                  <div className="mt-0.5 h-1 w-3/5 rounded-lg bg-slate-200" />
                </div>
              ))}
            </div>
          </div>
        )}
        {slug === 'portfolio' && (
          <div className="grid h-full grid-cols-3 grid-rows-2 gap-1.5">
            <div
              className="col-span-2 row-span-2 flex flex-col justify-end rounded-lg p-2"
              style={{ background: `linear-gradient(140deg, ${stronger}, ${tint})` }}
            >
              <div className="h-1.5 w-3/4 rounded-lg bg-white/80" />
              <div className="mt-1 h-1 w-1/2 rounded-lg bg-white/60" />
            </div>
            <div className="rounded-lg bg-gray-100 p-1.5">
              <div className="h-1 w-4/5 rounded-lg bg-slate-300" />
            </div>
            <div className="rounded-lg p-1.5" style={{ backgroundColor: tint }}>
              <div className="h-1 w-3/5 rounded-lg bg-white/70" />
            </div>
          </div>
        )}
        {slug === 'card' && (
          <div className="flex h-full items-center justify-center">
            <div className="w-32 rounded-lg bg-white p-2 ring-1 ring-slate-200">
              <div className="mx-auto h-6 w-6 rounded-lg" style={{ backgroundColor: accent }} />
              <div className="mx-auto mt-1 h-1.5 w-16 rounded-lg bg-slate-300" />
              <div className="mx-auto mt-1 h-1 w-10 rounded-lg bg-slate-200" />
              <div className="mt-2 grid grid-cols-3 gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-3 rounded" style={{ backgroundColor: tint }} />
                ))}
              </div>
            </div>
          </div>
        )}
        {slug === 'restaurant' && (
          <div className="flex h-full flex-col gap-1.5">
            <div
              className="flex h-1/3 flex-col justify-end rounded-md p-2"
              style={{ background: `linear-gradient(135deg, ${accent}, ${accent}aa)` }}
            >
              <div className="h-1.5 w-20 rounded-lg bg-white/90" />
              <div className="mt-1 h-1 w-12 rounded-lg bg-white/60" />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-1.5">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-1">
                  <div className="h-1 flex-1 rounded-lg bg-slate-200" />
                  <div className="h-1 w-2 rounded-lg" style={{ backgroundColor: accent }} />
                </div>
              ))}
            </div>
          </div>
        )}
        {slug === 'landing' && (
          <div className="grid h-full grid-cols-2 items-center gap-2">
            <div className="flex flex-col gap-1.5">
              <div className="h-1 w-8 rounded-lg" style={{ backgroundColor: tint }} />
              <div className="h-2 w-full rounded-lg bg-slate-300" />
              <div className="h-2 w-4/5 rounded-lg bg-slate-300" />
              <div className="h-1 w-3/4 rounded-lg bg-slate-200" />
              <div className="mt-1 h-3.5 w-12 rounded" style={{ backgroundColor: accent }} />
            </div>
            <div
              className="h-full min-h-16 rounded-lg"
              style={{ background: `linear-gradient(160deg, ${tint}, ${stronger})` }}
            />
          </div>
        )}
        {!['store', 'company', 'portfolio', 'card', 'restaurant', 'landing'].includes(slug) && (
          <div className="flex h-full items-center justify-center">
            <LayoutFallback accent={accent} />
          </div>
        )}
      </div>
    </div>
  );
}

function LayoutFallback({ accent }: { accent: string }) {
  return (
    <div className="w-2/3 space-y-1.5">
      <div className="h-2 w-3/4 rounded-lg bg-slate-300" />
      <div className="h-1.5 w-full rounded-lg bg-slate-200" />
      <div className="h-1.5 w-2/3 rounded-lg bg-slate-200" />
      <div className="h-3 w-12 rounded" style={{ backgroundColor: accent }} />
    </div>
  );
}


export function TemplateCard({
  template,
  active,
  onSelect,
  onPreview,
}: {
  template: FactoryTemplate;
  active: boolean;
  onSelect: () => void;
  onPreview: () => void;
}) {
  const { t, language } = useLanguage();
  const Icon = TEMPLATE_ICONS[template.slug] || BadgeCheck;
  const bucket = displayCategory(template.category, template.slug);
  const name = templateName(template, language);
  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-xl bg-card transition-colors ${
        active
          ? 'border-2 border-primary shadow-primary/10'
          : 'border border-border hover:border-primary/40'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        aria-label={t({ ar: `اختيار قالب ${name}`, fr: `Choisir le modèle ${name}`, en: `Select ${name} template` })}
        className="flex w-full flex-col text-start focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
      >
        <TemplatePreviewMedia
          slug={template.slug}
          name={name}
          accent={template.accent}
          fallback={<TemplatePreview slug={template.slug} accent={template.accent} large />}
          overlay={
            isThreeDTemplate(template.slug) ? (
              <span className="absolute start-2 top-2 z-10 inline-flex items-center gap-1 rounded-lg bg-slate-950/85 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white backdrop-blur">
                <span className="inline-block h-1.5 w-1.5 rounded-lg" style={{ backgroundColor: template.accent }} />
                3D
              </span>
            ) : null
          }
        />
        <div className="card-copy px-3 pb-3 pt-3">
          <div className="flex items-center gap-2">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${template.accent}1f`, color: template.accent }}
            >
              <Icon className="h-4 w-4" />
            </span>
            <h3 className="min-w-0 flex-1 truncate text-sm font-bold">{name}</h3>
            {active && (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                <Check className="h-3 w-3" />
              </span>
            )}
          </div>
          <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">
            {templateDescription(template, language)}
          </p>
          <span className="mt-2 block text-[11px] font-semibold text-muted-foreground">AR / FR / EN</span>
        </div>
      </button>
      <button
        type="button"
        onClick={onPreview}
        aria-label={t({ ar: `معاينة قالب ${name}`, fr: `Aperçu du modèle ${name}`, en: `Preview ${name} template` })}
        className="absolute end-2 top-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-slate-950/80 text-white backdrop-blur transition hover:bg-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ImageField({
  label,
  hint,
  value,
  onChange,
  maxBytes,
  maxDimension,
  alpha = false,
  compact = false,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  maxBytes: number;
  maxDimension: number;
  alpha?: boolean;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const dataUrl = await compressImage(file, maxBytes, maxDimension, alpha);
      onChange(dataUrl);
    } catch (err: any) {
      const code = err?.message;
      const messages: Record<string, Localized> = {
        NOT_AN_IMAGE: { ar: 'اختر ملف صورة صالحاً.', fr: 'Choisissez un fichier image valide.', en: 'Choose a valid image file.' },
        EMPTY_FILE: { ar: 'الملف فارغ. اختر صورة أخرى.', fr: 'Fichier vide. Choisissez une autre image.', en: 'Empty file. Choose another image.' },
        IMAGE_TOO_LARGE: {
          ar: 'الصورة كبيرة جداً. جرّب صورة أصغر أو أقل دقة.',
          fr: 'Image trop lourde. Essayez une image plus petite.',
          en: 'Image is too large. Try a smaller one.',
        },
        HEIC_UNSUPPORTED: {
          ar: 'تعذّر قراءة صورة iPhone بصيغة HEIC. افتحها في المعرض واختر «حفظ كـ JPG» أو فعّل «الأكثر توافقاً» في إعدادات الكاميرا، ثم أعد رفعها.',
          fr: 'Impossible de lire cette photo HEIC d’iPhone. Ouvrez-la dans Photos, choisissez «Enregistrer en JPG» ou activez «Plus compatible» dans les réglages de l’appareil photo, puis réessayez.',
          en: 'Could not read this iPhone HEIC photo. Open it in Photos and save it as JPG, or enable “Most Compatible” in camera settings, then upload it again.',
        },
        COMPRESS_FAILED: {
          ar: 'تعذّر تصغير الصورة بما يكفي. اختر صورة أقل تفاصيل.',
          fr: 'Impossible de réduire l’image assez. Choisissez une image moins détaillée.',
          en: 'Could not shrink the image enough. Choose a less detailed one.',
        },
      };
      setError(t(messages[code] || {
        ar: 'تعذر تجهيز الصورة. جرّب صورة أخرى.',
        fr: 'Impossible de préparer l’image. Essayez-en une autre.',
        en: 'Could not prepare the image. Try another one.',
      }));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[11px] font-semibold hover:bg-muted disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
            {value
              ? t({ ar: 'تغيير', fr: 'Changer', en: 'Change' })
              : t({ ar: 'صورة', fr: 'Image', en: 'Image' })}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[11px] font-semibold text-red-500 hover:bg-rose-50 dark:hover:bg-red-500/10"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        {error && <span className="text-[11px] font-medium text-red-500">{error}</span>}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold">{label}</p>
          {hint && <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{hint}</p>}
          {busy && (
            <p className="mt-1 text-[11px] font-medium text-primary">
              {t({ ar: 'جارٍ تجهيز الصورة…', fr: 'Préparation de l’image…', en: 'Preparing the image…' })}
            </p>
          )}
          {error && <p className="mt-1 text-[11px] font-medium text-red-500">{error}</p>}
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold hover:bg-muted disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
            {value ? t({ ar: 'تغيير', fr: 'Changer', en: 'Change' }) : t({ ar: 'رفع', fr: 'Upload', en: 'Upload' })}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-bold text-red-500 hover:bg-rose-50 dark:hover:bg-red-500/10"
            >
              <Trash2 className="h-3 w-3" />
              {t({ ar: 'حذف', fr: 'Retirer', en: 'Remove' })}
            </button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
    </div>
  );
}

export function CopyValue({ label, value }: { label: string; value: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (await copyText(value)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        <p className="truncate font-mono text-sm font-bold" dir="ltr">
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={t({ ar: 'نسخ', fr: 'Copier', en: 'Copy' })}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:text-primary"
      >
        {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function PaymentDetails({
  settings,
  amount,
  showNote = true,
  paypal = false,
  slickpay = false,
}: {
  settings: FactorySettings;
  amount: number;
  showNote?: boolean;
  paypal?: boolean;
  slickpay?: boolean;
}) {
  const { t, language } = useLanguage();
  const hasAccount = Boolean(settings.ccp || settings.baridimob);
  const whatsapp = waLink(
    settings,
    t({
      ar: 'مرحباً، أريد معلومات الدفع الخاصة بطلب موقعي.',
      fr: 'Bonjour, je souhaite les informations de paiement pour ma commande de site.',
      en: 'Hello, I would like the payment details for my website order.',
    }),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl bg-primary/5 px-4 py-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {t({ ar: 'الدفعة الأولى المطلوبة', fr: 'Premier versement', en: 'First payment' })}
          </p>
          <p className="text-xl font-black text-primary">{money(amount, language)}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CreditCard className="h-5 w-5" />
        </div>
      </div>

      {paypal ? (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-3.5 text-xs leading-relaxed text-foreground">
          {t({
            ar: 'بعد إرسال الطلب سيتم تحويلك إلى PayPal لدفع العربون، ثم تتأكد الطلبية تلقائياً.',
            fr: "Après l'envoi, vous serez redirigé vers PayPal pour le versement, puis la commande sera confirmée automatiquement.",
            en: 'After submitting you will be redirected to PayPal for the deposit, then your request is confirmed automatically.',
          })}
        </div>
      ) : slickpay ? (
        <div className="rounded-xl border border-primary bg-emerald-50 p-3.5 text-xs leading-relaxed text-foreground">
          {t({
            ar: 'بعد إرسال الطلب سيتم تحويلك إلى SlickPay (CIB/Edahabia) لدفع العربون، ثم تتأكد الطلبية تلقائياً.',
            fr: "Après l'envoi, vous serez redirigé vers SlickPay (CIB/Edahabia) pour le versement, puis la commande sera confirmée automatiquement.",
            en: 'After submitting you will be redirected to SlickPay (CIB/Edahabia) for the deposit, then your request is confirmed automatically.',
          })}
        </div>
      ) : hasAccount ? (
        <div className="space-y-2">
          {settings.ccp && (
            <CopyValue
              label={`CCP${settings.ccpKey ? ` — ${t({ ar: 'المفتاح', fr: 'Clé', en: 'Key' })} ${settings.ccpKey}` : ''}`}
              value={settings.ccp}
            />
          )}
          {settings.baridimob && <CopyValue label="BaridiMob" value={settings.baridimob} />}
          {settings.bankName && (
            <p className="text-[11px] text-muted-foreground">
              {t({ ar: 'البنك:', fr: 'Banque :', en: 'Bank:' })} {settings.bankName}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-3.5 text-xs leading-relaxed text-muted-foreground">
          {t({
            ar: 'سيتم إرسال معلومات الدفع (CCP / BaridiMob) عبر واتساب بعد إرسال الطلب، مع مرجع الطلب.',
            fr: 'Les informations de paiement (CCP / BaridiMob) seront envoyées sur WhatsApp après votre demande.',
            en: 'Payment details (CCP / BaridiMob) will be sent on WhatsApp after you submit the request.',
          })}
        </div>
      )}

      {showNote && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {pickLocalized(settings.paymentNote, language)}
        </p>
      )}

      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-bold text-primary transition hover:bg-primary/15 dark:text-primary"
        >
          <MessageCircle className="h-4 w-4" />
          {t({ ar: 'تواصل عبر واتساب', fr: 'Contacter sur WhatsApp', en: 'Contact on WhatsApp' })}
        </a>
      )}
    </div>
  );
}

export function ReceiptBox({
  refCode,
  defaultContact,
  settings,
  onUploaded,
}: {
  refCode: string;
  defaultContact: string;
  settings?: FactorySettings;
  onUploaded?: () => void;
}) {
  const { t, language } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [contact, setContact] = useState(defaultContact);
  const [receipt, setReceipt] = useState<{ dataUrl: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    setError('');
    setDone(false);
    try {
      if (file.type === 'application/pdf') {
        if (file.size > 1.5 * 1024 * 1024) {
          setError(
            t({
              ar: 'ملف PDF كبير جداً. الحد الأقصى 1.5 ميغابايت.',
              fr: 'PDF trop volumineux. Maximum 1,5 Mo.',
              en: 'PDF is too large. Maximum 1.5 MB.',
            }),
          );
          return;
        }
        setReceipt({ dataUrl: await readAsDataURL(file), name: file.name });
      } else if (file.type.startsWith('image/')) {
        const dataUrl = await compressImage(file, IMAGE_LIMITS.receipt, 1600, false);
        setReceipt({ dataUrl, name: file.name.replace(/\.[^.]+$/, '') + '.jpg' });
      } else {
        setError(
          t({
            ar: 'أرسل صورة JPG/PNG/WebP أو ملف PDF.',
            fr: 'Envoyez une image JPG/PNG/WebP ou un PDF.',
            en: 'Send a JPG/PNG/WebP image or a PDF.',
          }),
        );
      }
    } catch {
      setError(
        t({
          ar: 'تعذر تجهيز الملف. جرّب صورة أو ملفاً أصغر.',
          fr: 'Impossible de préparer le fichier. Essayez plus petit.',
          en: 'Could not prepare the file. Try a smaller one.',
        }),
      );
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function submit() {
    if (!receipt) {
      setError(t({ ar: 'اختر ملف الوصل أولاً.', fr: 'Choisissez d’abord le reçu.', en: 'Choose the receipt file first.' }));
      return;
    }
    if (contact.trim().length < 4) {
      setError(
        t({
          ar: 'أدخل رقم الهاتف أو البريد المستعمل في الطلب.',
          fr: 'Entrez le téléphone ou l’e-mail utilisé dans la demande.',
          en: 'Enter the phone or email used in the request.',
        }),
      );
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api.siteFactory.uploadReceipt(refCode, {
        contact: contact.trim(),
        receipt: receipt.dataUrl,
        name: receipt.name,
      });
      setDone(true);
      setReceipt(null);
      onUploaded?.();
    } catch (err: any) {
      setError(err?.message || t({ ar: 'تعذر رفع الوصل. حاول مجدداً.', fr: 'Échec de l’envoi.', en: 'Upload failed.' }));
    } finally {
      setBusy(false);
    }
  }

  const whatsapp = settings
    ? waLink(
        settings,
        t({
          ar: `مرحباً، أرسلت وصل الدفع للطلب ${refCode}.`,
          fr: `Bonjour, j’ai envoyé le reçu de la commande ${refCode}.`,
          en: `Hello, I sent the receipt for request ${refCode}.`,
        }),
      )
    : '';

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Receipt className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-bold">{t({ ar: 'رفع وصل الدفع', fr: 'Envoyer le reçu', en: 'Upload the receipt' })}</p>
          <p className="text-[11px] text-muted-foreground">
            {t({
              ar: 'صورة واضحة أو PDF — يُراجع خلال ساعات العمل.',
              fr: 'Photo lisible ou PDF — vérifié pendant les heures de travail.',
              en: 'Clear photo or PDF — reviewed during working hours.',
            })}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <Field label={t({ ar: 'الهاتف أو البريد المستعمل في الطلب', fr: 'Téléphone ou e-mail de la demande', en: 'Phone or email used in the request' })}>
          <input
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            className={fieldClass()}
            placeholder="0674113290"
            dir="ltr"
          />
        </Field>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-dashed border-border px-3.5 py-2.5 text-xs font-bold hover:bg-muted"
          >
            <Upload className="h-4 w-4" />
            {receipt
              ? t({ ar: 'تغيير الملف', fr: 'Changer le fichier', en: 'Change file' })
              : t({ ar: 'اختيار ملف الوصل', fr: 'Choisir le reçu', en: 'Choose receipt' })}
          </button>
          {receipt && (
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1.5 text-[11px] font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="max-w-[180px] truncate">{receipt.name}</span>
              <button type="button" onClick={() => setReceipt(null)} aria-label="remove">
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500" />
              </button>
            </span>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />

        {done && (
          <div className="flex items-start gap-2 rounded-xl bg-primary/10 px-3 py-2.5 text-xs font-semibold text-primary dark:text-primary">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {t({
                ar: 'تم استلام الوصل بنجاح. سنراجعه ونحدّث حالة الطلب.',
                fr: 'Reçu bien reçu. Nous le vérifierons et mettrons à jour le statut.',
                en: 'Receipt received. We will review it and update the status.',
              })}
            </span>
          </div>
        )}
        {error && (
          <p className="flex items-start gap-1.5 text-xs font-medium text-red-500">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={busy || !receipt}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {t({ ar: 'إرسال الوصل', fr: 'Envoyer le reçu', en: 'Send receipt' })}
        </button>

        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-primary hover:bg-primary/10 dark:text-primary"
          >
            <MessageCircle className="h-4 w-4" />
            {t({ ar: 'أو أرسله عبر واتساب', fr: 'Ou envoyer sur WhatsApp', en: 'Or send it on WhatsApp' })}
          </a>
        )}
      </div>
    </div>
  );
}

export function MetaRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end font-semibold">{value}</span>
    </div>
  );
}

export function PackageFeatures({ features, limit = 4 }: { features: Localized[]; limit?: number }) {
  const { language } = useLanguage();
  return (
    <ul className="space-y-1.5">
      {features.slice(0, limit).map((feature, index) => (
        <li key={index} className="flex items-start gap-1.5 text-[11px] leading-snug text-muted-foreground">
          <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
          <span>{pickLocalized(feature, language)}</span>
        </li>
      ))}
    </ul>
  );
}

export { formatDate, money, categoryLabel, packageFeatures, templateName, templateDescription };
export type { FactoryPackage, FactorySettings, FactoryTemplate, Localized };
