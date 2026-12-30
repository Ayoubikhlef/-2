import { Truck, BadgeCheck, ShieldCheck, Zap } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const ITEMS: { ar: string; fr: string; en: string }[] = [
  { ar: 'توصيل مجاني للطلبات فوق 8000 د.ج', fr: 'Livraison gratuite dès 8000 DA', en: 'Free delivery on orders over 8000 DA' },
  { ar: 'الدفع عند الاستلام في 69 ولاية', fr: 'Paiement à la livraison dans 69 wilayas', en: 'Cash on delivery in all 69 wilayas' },
  { ar: 'خدمات إصلاح وصيانة للمعلوميات', fr: 'Réparation et maintenance informatique', en: 'Computer repair & maintenance services' },
  { ar: 'عروض خاصة أسبوعية على الطابعات والشاشات', fr: 'Offres spéciales chaque semaine', en: 'Weekly deals on printers & monitors' },
];

export function AnnouncementBar() {
  const { t } = useLanguage();
  const all = ITEMS.map((item) => t(item));

  return (
    <div className="relative z-[var(--z-chrome)] overflow-hidden border-b border-border bg-muted text-muted-foreground py-2 select-none">
      <div dir="ltr" className="flex w-max animate-[aos-marquee_30s_linear_infinite] motion-reduce:animate-none">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0" aria-hidden={dup === 1}>
            {all.map((msg, idx) => (
              <span key={`${dup}-${idx}`} dir="auto" className="mx-8 flex items-center gap-2 whitespace-nowrap text-xs sm:text-sm font-medium">
                {msg}
              </span>
            ))}
          </div>
        ))}
      </div>
      <style>{`@keyframes aos-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}

export function TrustBadges() {
  const { t } = useLanguage();
  const badges = [
    { icon: Truck, label: t({ ar: 'توصيل 69 ولاية', fr: 'Livraison 69 wilayas', en: 'Delivery to 69 wilayas' }) },
    { icon: BadgeCheck, label: t({ ar: 'الدفع عند الاستلام', fr: 'Paiement à la livraison', en: 'Cash on delivery' }) },
    { icon: ShieldCheck, label: t({ ar: 'منتجات مضمونة', fr: 'Produits garantis', en: 'Guaranteed products' }) },
    { icon: Zap, label: t({ ar: 'تجهيز سريع للطلب', fr: 'Préparation rapide', en: 'Fast order processing' }) },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 pt-1">
      {badges.map(({ icon: Icon, label }) => (
        <div key={label} className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-[11px] font-medium text-muted-foreground">
          <Icon className="w-4 h-4 shrink-0" />
          <span className="leading-tight">{label}</span>
        </div>
      ))}
    </div>
  );
}
