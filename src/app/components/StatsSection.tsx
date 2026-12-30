import { Users, PackageCheck, Clock3, MapPin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function StatsSection() {
  const { t } = useLanguage();

  const stats = [
    { icon: Users, value: 1200, suffix: '+', label: t({ ar: 'عميل سعيد', fr: 'Clients satisfaits', en: 'Happy customers' }) },
    { icon: PackageCheck, value: 3500, suffix: '+', label: t({ ar: 'طلب منجّز', fr: 'Commandes livrées', en: 'Orders delivered' }) },
    { icon: Clock3, value: 8, suffix: '', label: t({ ar: 'سنوات خبرة', fr: "Années d'expérience", en: 'Years of experience' }) },
    { icon: MapPin, value: 58, suffix: '', label: t({ ar: 'ولاية نغطيها', fr: 'Wilayas couvertes', en: 'Wilayas covered' }) },
  ];

  return (
    <section className="relative py-16 md:py-24 bg-white dark:bg-card border-y border-border/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {stats.map(({ icon: Icon, value, suffix, label }) => (
            <div
              key={label}
              className="card-copy text-center p-4 md:p-6 rounded-xl bg-gray-50 dark:bg-muted/60 border border-border/50"
            >
              <div className="mx-auto mb-3 w-12 h-12 md:w-14 md:h-14 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon className="w-6 h-6 md:w-7 md:h-7 text-primary" />
              </div>
              <p className="text-2xl md:text-3xl font-semibold text-primary mb-1 tabular-nums">
                {value.toLocaleString()}{suffix}
              </p>
              <p className="text-xs md:text-sm font-semibold text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
