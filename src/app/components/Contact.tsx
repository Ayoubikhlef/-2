import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion } from 'motion/react';
import { getSiteSettings } from '../utils/siteSettingsStorage';
import { brand } from '../config/brand';
import { ContactForm } from './ContactForm';

export function Contact() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState(() => getSiteSettings());

  useEffect(() => {
    const refresh = () => setSettings(getSiteSettings());
    window.addEventListener('aos:data-changed', refresh);
    return () => window.removeEventListener('aos:data-changed', refresh);
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      id="contact" className="py-16 md:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-14">
          <span className="inline-block bg-primary/10 text-primary text-sm font-semibold px-4 py-2 rounded-full mb-4">
            {t({ ar: 'تواصل معنا', fr: 'Contactez-nous', en: 'Contact Us' })}
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            {t({ ar: 'أين تجدنا', fr: 'Où nous trouver', en: 'Find Us' })}
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
            {t({
              ar: 'قم بزيارتنا أو اتصل بنا لجميع احتياجاتك المكتبية والتقنية',
              fr: 'Visitez-nous ou contactez-nous pour tous vos besoins bureautiques et informatiques',
              en: 'Visit us or contact us for all your office and IT needs'
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 max-w-6xl mx-auto mb-12">
          <div className="card-copy bg-white dark:bg-card p-5 md:p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 text-center border border-border group">
            <h3 className="text-lg font-bold mb-2">
              {t({ ar: 'العنوان', fr: 'Adresse', en: 'Address' })}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t(settings.contact.address)}
            </p>
          </div>

          <div className="card-copy bg-white dark:bg-card p-5 md:p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 text-center border border-border group">
            <h3 className="text-lg font-bold mb-2">
              {t({ ar: 'الهاتف', fr: 'Téléphone', en: 'Phone' })}
            </h3>
            <a href={`tel:${settings.contact.phone}`} dir="ltr" className="text-lg font-bold hover:text-primary transition-colors block">
              {settings.contact.phoneDisplay}
            </a>
          </div>

          <div className="card-copy bg-white dark:bg-card p-5 md:p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 text-center border border-border group">
            <h3 className="text-lg font-bold mb-2">
              {t({ ar: 'فيسبوك', fr: 'Facebook', en: 'Facebook' })}
            </h3>
            <p className="text-xs text-muted-foreground mb-2">
              {t({
                ar: 'تابعنا على فيسبوك',
                fr: 'Suivez-nous sur Facebook',
                en: 'Follow us on Facebook'
              })}
            </p>
            <a href={settings.contact.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary hover:underline break-all">
              {settings.contact.facebookName}
            </a>
          </div>

          <div className="card-copy bg-white dark:bg-card p-5 md:p-6 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 text-center border border-border group">
            <h3 className="text-lg font-bold mb-2">
              {t({ ar: 'البريد الإلكتروني', fr: 'Email', en: 'Email' })}
            </h3>
            <p className="text-xs text-muted-foreground mb-2">
              {t({
                ar: 'نحن هنا لخدمتك',
                fr: 'À votre service',
                en: 'At your service'
              })}
            </p>
            <a href={`mailto:${settings.contact.email}`} className="text-sm font-semibold text-primary hover:underline break-all">
              {settings.contact.email}
            </a>
          </div>
        </div>

        <ContactForm />

        {/* Google Maps */}
        <div className="max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-lg border border-border">
          <iframe
            src={settings.contact.mapsEmbedUrl || brand.contact.mapsEmbedUrl}
            width="100%"
            className="h-[250px] md:h-[380px]"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={t({ ar: 'موقع المتجر على خرائط جوجل', fr: 'Emplacement sur Google Maps', en: 'Store location on Google Maps' })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-card p-4 border-t border-border">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(t(settings.contact.address) + ', El Milia, Jijel')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-primary text-white px-5 py-3.5 font-bold text-sm shadow-sm hover:shadow-md transition-all"
            >
              {t({ ar: 'احصل على الاتجاهات', fr: 'Itinéraire', en: 'Get Directions' })}
            </a>
            <a
              href={`https://wa.me/${settings.contact.phoneInternational}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-green-600 text-white px-5 py-3.5 font-bold text-sm shadow-sm hover:shadow-md transition-all"
            >
              {t({ ar: 'تواصل عبر واتساب', fr: 'WhatsApp', en: 'WhatsApp Us' })}
            </a>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
