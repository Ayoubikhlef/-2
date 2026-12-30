import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion } from 'motion/react';
import { ArrowRight, Phone, Globe } from 'lucide-react';
import { getSiteContent } from '../utils/siteContentStorage';
import { getSiteSettings } from '../utils/siteSettingsStorage';
import { TechHeroBackground } from './TechHeroBackground';

export function Hero() {
  const { t } = useLanguage();
  const [content, setContent] = useState(() => getSiteContent());
  const [settings, setSettings] = useState(() => getSiteSettings());

  useEffect(() => {
    const refresh = () => { setContent(getSiteContent()); setSettings(getSiteSettings()); };
    window.addEventListener('aos:data-changed', refresh);
    return () => window.removeEventListener('aos:data-changed', refresh);
  }, []);

  const hasBgImage = Boolean(content.hero.bgImage?.trim());

  return (
    <section className="relative min-h-[60vh] md:min-h-[70vh] flex items-center overflow-hidden bg-background">
      <div className="absolute inset-0">
        {hasBgImage ? (
          <>
            <img
              src={content.hero.bgImage}
              alt=""
              width={1920}
              height={1080}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-slate-950/55" />
          </>
        ) : (
          <>
            <TechHeroBackground />
            <div className="hero-readability absolute inset-0" />
          </>
        )}
      </div>

      {/* Content */}
      <div className="relative w-full px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="max-w-3xl xl:max-w-4xl">
          <div>
            {/* The H1 is the LCP element on mobile: render it immediately. */}
            <h1 className="text-[clamp(3rem,8vw,5.5rem)] mb-6 text-slate-900 leading-[1.1] font-semibold dark:text-white">
              {t(content.hero.title)}
              <br />
              <span className="text-primary">
                {t(content.hero.brandName)}
              </span>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <p className="text-lg md:text-xl mb-8 text-slate-600 max-w-xl leading-relaxed dark:text-white/80">
                {t(content.hero.subtitle)}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3.5 rounded-lg font-bold hover:bg-primary/90 transition-colors text-base"
                >
                  {t({ ar: 'اكتشف خدماتنا', fr: 'Découvrir nos services', en: 'Discover our services' })}
                  <ArrowRight className="w-5 h-5" />
                </a>
                <a
                  href="#products"
                  className="inline-flex items-center gap-2 bg-primary/5 text-slate-800 border border-primary/25 px-6 py-3.5 rounded-lg font-semibold hover:bg-primary/10 transition-colors text-base dark:bg-white/10 dark:text-white dark:border-white/20 dark:hover:bg-white/20"
                >
                  {t({ ar: 'تصفح المنتجات', fr: 'Voir nos produits', en: 'View our products' })}
                </a>
                <a
                  href="/create-website"
                  className="inline-flex items-center gap-2 border border-primary/25 bg-primary/5 text-foreground px-6 py-3.5 rounded-lg font-semibold hover:bg-primary/10 transition-colors text-base dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/15"
                >
                  <Globe className="w-5 h-5" />
                  {t({ ar: 'أنشئ موقعك الآن', fr: 'Créez votre site', en: 'Create your website' })}
                </a>
                <a
                  href={`tel:${settings.contact.phone}`}
                  className="inline-flex items-center gap-2 border border-border bg-background text-foreground px-5 py-3.5 rounded-lg font-semibold hover:bg-muted transition-colors text-base dark:bg-white/10"
                >
                  <Phone className="w-5 h-5" />
                  {t({ ar: 'اتصل بنا', fr: 'Appelez-nous', en: 'Call us' })}
                </a>
              </div>

              <a
                href="/ai-tools"
                className="mt-6 flex w-full max-w-xl items-center gap-3 rounded-lg border border-border bg-card p-4 text-start transition-colors hover:border-primary/40"
              >
                <span className="min-w-0 flex-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {t({
                    ar: 'اكتشف أدوات الذكاء الاصطناعي لتطوير تجارتك الإلكترونية',
                    fr: 'Découvrez les outils d’IA pour développer votre e-commerce',
                    en: 'Discover AI tools to grow your e-commerce',
                  })}
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-primary rtl:rotate-180" />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
