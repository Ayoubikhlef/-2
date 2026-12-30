import { useState, useEffect } from 'react';
import { Award, Clock, Users, Heart } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getSiteContent } from '../utils/siteContentStorage';

const icons = [Award, Clock, Users, Heart];

export function WhyUs() {
  const { t, language } = useLanguage();
  const [content, setContent] = useState(() => getSiteContent());

  useEffect(() => {
    const refresh = () => setContent(getSiteContent());
    window.addEventListener('aos:data-changed', refresh);
    return () => window.removeEventListener('aos:data-changed', refresh);
  }, []);

  const { features, title, subtitle } = content.whyUs;

  return (
    <section className="py-16 md:py-24 bg-muted/40 dark:bg-card/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semibold mb-3">
            {t(title)}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
            {t(subtitle)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = icons[index];
            return (
              <div
                key={feature.id}
                className="card-copy bg-card p-6 rounded-xl border border-border h-full"
              >
                <div className="bg-primary/10 text-primary w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2">{feature.title[language]}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description[language]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
