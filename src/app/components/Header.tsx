import { Phone, Menu, X, ShoppingCart, Sun, Moon, LogIn } from 'lucide-react';
import { useState, useEffect, type MouseEvent } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Cart } from './CartView';
import { motion, AnimatePresence } from 'motion/react';
import { getSiteSettings } from '../utils/siteSettingsStorage';
import { brand } from '../config/brand';
import { navigateToCheckout } from '../utils/navigation';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [settings, setSettings] = useState(() => getSiteSettings());
  const [scrolled, setScrolled] = useState(false);
  const { t, language } = useLanguage();
  const { items } = useCart();
  const { theme, toggleTheme } = useTheme();
  const itemCount = items.length;

  useEffect(() => {
    const refresh = () => setSettings(getSiteSettings());
    window.addEventListener('aos:data-changed', refresh);
    return () => window.removeEventListener('aos:data-changed', refresh);
  }, []);

  useEffect(() => {
    let frame = 0;
    const handleScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setScrolled(window.scrollY > 20);
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const navLinks = settings.settings.headerNavLinks;
  const hasDigitalLink = navLinks.some((link) => (link.href ?? '').includes('digital-services'));
  const pathname = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
  const onHomePage = pathname === '' || pathname === '/index.html';
  const pageHref = (href: string) => (!onHomePage && href.startsWith('#') ? `/${href}` : href);

  const handleOrderClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMobileMenuOpen(false);
    if (onHomePage) return;
    event.preventDefault();
    navigateToCheckout();
  };

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-lg' : 'bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border-b border-gray-200/30 dark:border-gray-800/30'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:max-w-[1700px] 2xl:px-6">
        <div className="flex justify-between items-center h-16 md:h-20 glass">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 shrink-0 group" aria-label={brand.name}>
            <img src={brand.logoSmall || brand.logo} alt={brand.name} className="h-10 md:h-12 w-auto transition-transform group-hover:scale-105" width="48" height="48" decoding="async" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link, idx) => (
              <a
                key={idx}
                href={pageHref(link.href)}
                className="px-3 py-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 rounded-xl transition-all duration-200 group glass"
              >
                {t(link.label)}
                <span className="ml-2 inline-block w-0 h-0.5 bg-current transform -translate-x-full group-hover:translate-x-0 group-hover:w-8 transition-all duration-200" />
              </a>
            ))}
            <a
              href="/premium-services"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition-all duration-200 group glass"
            >
              {t({ ar: 'الخدمات المميزة', fr: 'Services premium', en: 'Premium Services' })}
            </a>
            <a
              href="/ai-tools"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition-all duration-200 group glass"
            >
              {t({ ar: 'أدوات AI', fr: 'Outils IA', en: 'AI Tools' })}
            </a>
            {!hasDigitalLink && (
              <a
                href={pageHref('#digital-services')}
                className="hidden min-[1600px]:inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition-all duration-200 group glass"
              >
                {t({ ar: 'الخدمات الرقمية', fr: 'Services digitaux', en: 'Digital Services' })}
              </a>
            )}
            <a
              href="/create-website"
              className="hidden xl:inline-flex items-center px-3 py-2 text-sm font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 rounded-xl transition-all duration-200 glass"
            >
              {t({ ar: 'إنشاء المواقع', fr: 'Création de sites', en: 'Web Design' })}
            </a>
            <a
              href={pageHref('#account')}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition-all duration-200 group glass"
            >
              {t({ ar: 'تسجيل الدخول', fr: 'Connexion', en: 'Sign in' })}
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden xl:flex items-center gap-2 2xl:gap-3">
            <a
              href={pageHref('#account')}
              className="p-2.5 rounded-xl hover:bg-blue-50/70 dark:hover:bg-blue-900/30 transition-colors group glass"
              aria-label={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
              title={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
            >
              <LogIn className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
            </a>

            <a
              href={`tel:${settings.contact.phone}`}
              className="flex items-center gap-2 text-sm font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-4 py-2.5 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all group glass"
              aria-label={`${t({ ar: 'اتصل بنا', fr: 'Appelez-nous', en: 'Call us' })}: ${settings.contact.phoneDisplay}`}
            >
              <span className="hidden min-[1700px]:inline font-bold whitespace-nowrap">{settings.contact.phoneDisplay}</span>
            </a>

            <LanguageSwitcher />

            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl hover:bg-blue-50/70 dark:hover:bg-blue-900/30 transition-colors glass"
              aria-label={theme === 'dark' ? t({ ar: 'الوضع الفاتح', fr: 'Mode clair', en: 'Light mode' }) : t({ ar: 'الوضع الداكن', fr: 'Mode sombre', en: 'Dark mode' })}
              title={theme === 'dark' ? t({ ar: 'الوضع الفاتح', fr: 'Mode clair', en: 'Light mode' }) : t({ ar: 'الوضع الداكن', fr: 'Mode sombre', en: 'Dark mode' })}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" /> : <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />}
            </button>

            <button
              onClick={() => setCartOpen(!cartOpen)}
              className="relative p-2.5 rounded-xl hover:bg-blue-50/70 dark:hover:bg-blue-900/30 transition-colors group glass"
              aria-label={t({ ar: 'سلة التسوق', fr: 'Panier', en: 'Cart' })}
            >
              <ShoppingCart className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  {itemCount}
                </span>
              )}
            </button>

            <a
              href={pageHref('#checkout')}
              onClick={handleOrderClick}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-200 hover:-translate-y-0.5 glass"
            >
              {t({ ar: 'اطلب الآن', fr: 'Commander', en: 'Order Now' })}
            </a>
          </div>

          {/* Mobile Actions */}
          <div className="flex xl:hidden items-center gap-1 min-[480px]:gap-2">
            <a
              href={pageHref('#account')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              aria-label={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
              title={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
            >
              <LogIn className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </a>
            <LanguageSwitcher />
            <button
              onClick={toggleTheme}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              aria-label={theme === 'dark' ? t({ ar: 'الوضع الفاتح', fr: 'Mode clair', en: 'Light mode' }) : t({ ar: 'الوضع الداكن', fr: 'Mode sombre', en: 'Dark mode' })}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" /> : <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />}
            </button>
            <button
              onClick={() => setCartOpen(!cartOpen)}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
              aria-label={t({ ar: 'سلة التسوق', fr: 'Panier', en: 'Cart' })}
            >
              <ShoppingCart className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
            <a
              href={`tel:${settings.contact.phone}`}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 rounded-lg"
              aria-label={t({ ar: 'اتصل بنا', fr: 'Appelez-nous', en: 'Call us' })}
            >
              <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-blue-50/70 dark:hover:bg-blue-900/30 transition-colors glass"
              aria-label={t({ ar: 'القائمة', fr: 'Menu', en: 'Menu' })}
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-gray-600 dark:text-gray-400" /> : <Menu className="w-6 h-6 text-gray-600 dark:text-gray-400" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="xl:hidden border-t border-gray-200 dark:border-gray-800 overflow-hidden"
              aria-label={t({ ar: 'القائمة الرئيسية', fr: 'Menu principal', en: 'Main menu' })}
            >
              <div className="py-4 space-y-1">
                {navLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={pageHref(link.href)}
                    className="block px-4 py-3 text-base font-semibold text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors mx-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t(link.label)}
                  </a>
                ))}
                <a
                  href="/premium-services"
                  className="flex items-center gap-2 px-4 py-3 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t({ ar: 'الخدمات المميزة', fr: 'Services premium', en: 'Premium Services' })}
                </a>
                <a
                  href="/ai-tools"
                  className="flex items-center gap-2 px-4 py-3 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t({ ar: 'أدوات الذكاء الاصطناعي', fr: 'Outils IA', en: 'AI Tools' })}
                </a>
                {!hasDigitalLink && (
                  <a
                    href={pageHref('#digital-services')}
                    className="flex items-center gap-2 px-4 py-3 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors mx-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t({ ar: 'الخدمات الرقمية', fr: 'Services digitaux', en: 'Digital Services' })}
                  </a>
                )}
                <a
                  href="/create-website"
                  className="block px-4 py-3 text-base font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t({ ar: 'إنشاء المواقع', fr: 'Création de sites', en: 'Web Design' })}
                </a>
                <a
                  href={pageHref('#account')}
                  className="flex items-center gap-2 px-4 py-3 text-base font-bold text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t({ ar: 'تسجيل الدخول', fr: 'Connexion', en: 'Sign in' })}
                </a>
                <div className="pt-2 px-2">
                  <a
                    href={pageHref('#checkout')}
                    className="block w-full text-center bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-3 rounded-lg font-bold hover:shadow-lg transition-all"
                    onClick={handleOrderClick}
                  >
                    {t({ ar: 'اطلب الآن', fr: 'Commander', en: 'Order Now' })}
                  </a>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* Cart Drawer */}
        <AnimatePresence>
          {cartOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-[9998]"
                onClick={() => setCartOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, x: language === 'ar' ? -50 : 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: language === 'ar' ? -50 : 50 }}
                className={`fixed top-0 start-0 end-0 right-0 w-full max-w-sm h-full bg-white dark:bg-gray-900 shadow-2xl z-[9999] overflow-y-auto`}
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                      {t({ ar: 'سلة التسوق', fr: 'Panier', en: 'Shopping Cart' })}
                    </h3>
                    <button
                      onClick={() => setCartOpen(false)}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                      aria-label={t({ ar: 'إغلاق', fr: 'Fermer', en: 'Close' })}
                    >
                      <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                  <Cart />
                  <a
                    href={pageHref('#checkout')}
                    onClick={() => setCartOpen(false)}
                    className="block mt-6 w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-center py-3 rounded-lg font-bold hover:shadow-lg transition-all"
                  >
                    {t({ ar: 'إتمام الطلب', fr: 'Finaliser la commande', en: 'Checkout' })}
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
