import { useState, useEffect } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { useLanguage } from '../contexts/LanguageContext';
import { getSiteContent } from '../utils/siteContentStorage';
import { getSiteSettings } from '../utils/siteSettingsStorage';

export function FAQ() {
  const { t, language } = useLanguage();
  const [content, setContent] = useState(() => getSiteContent());
  const [settings, setSettings] = useState(() => getSiteSettings());

  useEffect(() => {
    const refresh = () => { setContent(getSiteContent()); setSettings(getSiteSettings()); };
    window.addEventListener('aos:data-changed', refresh);
    return () => window.removeEventListener('aos:data-changed', refresh);
  }, []);

  return (
    <section id="faq" className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="mb-3">
            {t(content.faq.title)}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t(content.faq.subtitle)}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
            <Accordion type="single" collapsible defaultValue={content.faq.items[0]?.id} className="space-y-4">
              {content.faq.items.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger>
                    {item.question[language]}
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-muted-foreground">{item.answer[language]}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 sm:p-6 flex flex-col justify-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-3">
              {t({ ar: 'لا تزال تحتاج مساعدة؟', fr: 'Besoin de plus d’aide ?', en: 'Still need help?' })}
            </h3>
            <p className="text-muted-foreground mb-6">
              {t({
                ar: 'فريقنا جاهز للرد على استفساراتك وتقديم حلول سريعة. اتصل بنا عبر الهاتف أو البريد الإلكتروني.',
                fr: 'Notre équipe est prête à répondre à vos questions et à fournir des solutions rapides.',
                en: 'Our team is ready to answer your questions and provide fast solutions.'
              })}
            </p>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>
                <span className="font-semibold text-foreground">{t({ ar: 'هاتف', fr: 'Téléphone', en: 'Phone' })}:</span>
                <span className="block"><bdi dir="ltr">{settings.contact.phoneDisplay}</bdi></span>
              </div>
              <div>
                <span className="font-semibold text-foreground">{t({ ar: 'بريد إلكتروني', fr: 'Email', en: 'Email' })}:</span>
                <span className="block">{settings.contact.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
