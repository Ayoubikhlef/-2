import { Phone, Menu, X, ShoppingCart, Sun, Moon, LogIn, Sparkles, Gem, Wand2 } from 'lucide-react';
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
    // Update only when the header actually changes state. A blur behind the
    // sticky header would force it to re-sample the page on every scroll
    // frame, so the compact state uses an opaque background instead.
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
  // Hash links only work on the home page; from /create-website they must point
  // back to the home page before jumping to the section.
  const pageHref = (href: string) => (!onHomePage && href.startsWith('#') ? `/${href}` : href);

  // On the home page the browser handles the hash natively. From a product or
  // factory page, the plain `/#checkout` link used to reload the entire app;
  // route it through the in-memory navigator instead.
  const handleOrderClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMobileMenuOpen(false);
    if (onHomePage) return;
    event.preventDefault();
    navigateToCheckout();
  };

  return (
    <header className={`sticky top-0 z-[var(--z-header)] transition-shadow duration-300 ${scrolled ? 'bg-white dark:bg-background shadow-lg shadow-black/5 border-b border-border/50' : 'bg-white dark:bg-background border-b border-border/30'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 2xl:max-w-[1700px] 2xl:px-6">
        <div className="flex justify-between items-center h-16 md:h-20">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 shrink-0" aria-label={brand.name}>
            <img src={brand.logoSmall || brand.logo} alt={brand.name} className="h-10 md:h-12 w-auto" width="48" height="48" decoding="async" />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-0">
            {navLinks.map((link, idx) => (
              <a
                key={idx}
                href={pageHref(link.href)}
                className="px-2.5 2xl:px-2 py-2 text-sm 2xl:text-base font-semibold text-foreground/70 hover:text-primary hover:bg-primary/5 rounded-lg transition-all duration-200"
              >
                {t(link.label)}
              </a>
            ))}
            <a
              href="/premium-services"
              className="inline-flex items-center gap-1.5 px-2.5 2xl:px-2 py-2 text-sm 2xl:text-base font-bold text-foreground/70 hover:bg-primary/5 hover:text-primary rounded-lg transition-all duration-200"
            >
              <Gem className="w-4 h-4" />
              {t({ ar: 'الخدمات المميزة', fr: 'Services premium', en: 'Premium Services' })}
            </a>
            <a
              href="/ai-tools"
              className="hidden xl:inline-flex items-center gap-1.5 px-2.5 2xl:px-2 py-2 text-sm 2xl:text-base font-bold text-foreground/70 hover:bg-primary/5 hover:text-primary rounded-lg transition-all duration-200"
            >
              <Wand2 className="w-4 h-4" />
              {t({ ar: 'أدوات AI', fr: 'Outils IA', en: 'AI Tools' })}
            </a>
            {!hasDigitalLink && (
              <a
                href={pageHref('#digital-services')}
                className="hidden min-[1600px]:inline-flex items-center gap-1.5 px-3 2xl:px-2 py-2 text-sm 2xl:text-base font-bold text-foreground/70 hover:bg-primary/5 hover:text-primary rounded-lg transition-all duration-200"
              >
                <Sparkles className="w-4 h-4" />
                {t({ ar: 'الخدمات الرقمية', fr: 'Services digitaux', en: 'Digital Services' })}
              </a>
            )}
            <a
              href="/create-website"
              className="hidden xl:inline-flex items-center px-3 2xl:px-2 py-2 text-sm 2xl:text-base font-bold text-primary hover:bg-primary/5 rounded-lg transition-all duration-200"
            >
              {t({ ar: 'إنشاء المواقع', fr: 'Création de sites', en: 'Web Design' })}
            </a>
            <a
              href={pageHref('#account')}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 2xl:px-2 py-2 text-sm 2xl:text-base font-bold text-foreground/70 hover:bg-primary/5 hover:text-primary rounded-lg transition-all duration-200"
            >
              <LogIn className="w-4 h-4" />
              {t({ ar: 'تسجيل الدخول', fr: 'Connexion', en: 'Sign in' })}
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden xl:flex items-center gap-2 2xl:gap-3">
            <a
              href={pageHref('#account')}
              className="2xl:hidden p-2.5 rounded-lg hover:bg-primary/5 transition-colors"
              aria-label={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
              title={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
            >
              <LogIn className="w-5 h-5 text-foreground/70" />
            </a>

            <a
              href={`tel:${settings.contact.phone}`}
              className="flex items-center gap-2 text-sm font-medium bg-primary/5 text-primary px-3 py-2 rounded-lg"
              aria-label={`${t({ ar: 'اتصل بنا', fr: 'Appelez-nous', en: 'Call us' })}: ${settings.contact.phoneDisplay}`}
            >
              <Phone className="w-4 h-4" />
              <span className="hidden min-[1700px]:inline font-bold whitespace-nowrap" dir="ltr">{settings.contact.phoneDisplay}</span>
            </a>

            <LanguageSwitcher />

            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-lg hover:bg-primary/5 transition-colors"
              aria-label={theme === 'dark' ? t({ ar: 'الوضع الفاتح', fr: 'Mode clair', en: 'Light mode' }) : t({ ar: 'الوضع الداكن', fr: 'Mode sombre', en: 'Dark mode' })}
              title={theme === 'dark' ? t({ ar: 'الوضع الفاتح', fr: 'Mode clair', en: 'Light mode' }) : t({ ar: 'الوضع الداكن', fr: 'Mode sombre', en: 'Dark mode' })}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-foreground/70" /> : <Moon className="w-5 h-5 text-foreground/70" />}
            </button>

            <button
              onClick={() => setCartOpen(!cartOpen)}
              className="relative p-2.5 rounded-lg hover:bg-primary/5 transition-colors"
              aria-label={t({ ar: 'سلة التسوق', fr: 'Panier', en: 'Cart' })}
            >
              <ShoppingCart className="w-5 h-5 text-foreground/70" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {itemCount}
                </span>
              )}
            </button>

            <a
              href={pageHref('#checkout')}
              onClick={handleOrderClick}
              className="inline-flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-primary/90 transition-all shadow-sm hover:shadow-md hover:shadow-primary/30"
            >
              {t({ ar: 'اطلب الآن', fr: 'Commander', en: 'Order Now' })}
            </a>
          </div>

          {/* Mobile Actions */}
          <div className="flex xl:hidden items-center gap-1 min-[480px]:gap-2">
            <a
              href={pageHref('#account')}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
              aria-label={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
              title={t({ ar: 'تسجيل الدخول', fr: 'Se connecter', en: 'Sign in' })}
            >
              <LogIn className="w-5 h-5" />
            </a>
            <LanguageSwitcher />
            <button
              onClick={toggleTheme}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
              aria-label={theme === 'dark' ? t({ ar: 'الوضع الفاتح', fr: 'Mode clair', en: 'Light mode' }) : t({ ar: 'الوضع الداكن', fr: 'Mode sombre', en: 'Dark mode' })}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setCartOpen(!cartOpen)}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
              aria-label={t({ ar: 'سلة التسوق', fr: 'Panier', en: 'Cart' })}
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
            <a
              href={`tel:${settings.contact.phone}`}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-primary text-white rounded-lg"
              aria-label={t({ ar: 'اتصل بنا', fr: 'Appelez-nous', en: 'Call us' })}
            >
              <Phone className="w-5 h-5" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
              aria-label={t({ ar: 'القائمة', fr: 'Menu', en: 'Menu' })}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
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
              className="xl:hidden border-t border-border overflow-hidden"
              aria-label={t({ ar: 'القائمة الرئيسية', fr: 'Menu principal', en: 'Main menu' })}
            >
              <div className="py-4 space-y-1">
                {navLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={pageHref(link.href)}
                    className="block px-4 py-3 text-base font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors mx-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t(link.label)}
                  </a>
                ))}
                <a
                  href="/premium-services"
                  className="flex items-center gap-2 px-4 py-3 text-base font-medium text-foreground/70 hover:bg-primary/5 hover:text-primary rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Gem className="w-4 h-4" />
                  {t({ ar: 'الخدمات المميزة', fr: 'Services premium', en: 'Premium Services' })}
                </a>
                <a
                  href="/ai-tools"
                  className="flex items-center gap-2 px-4 py-3 text-base font-medium text-foreground/70 hover:bg-primary/5 hover:text-primary rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Wand2 className="w-4 h-4" />
                  {t({ ar: 'أدوات الذكاء الاصطناعي', fr: 'Outils IA', en: 'AI Tools' })}
                </a>
                {!hasDigitalLink && (
                  <a
                    href={pageHref('#digital-services')}
                    className="flex items-center gap-2 px-4 py-3 text-base font-medium text-foreground/70 hover:bg-primary/5 hover:text-primary rounded-lg transition-colors mx-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Sparkles className="w-4 h-4" />
                    {t({ ar: 'الخدمات الرقمية', fr: 'Services digitaux', en: 'Digital Services' })}
                  </a>
                )}
                <a
                  href="/create-website"
                  className="block px-4 py-3 text-base font-bold text-primary hover:bg-primary/5 rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t({ ar: 'إنشاء المواقع', fr: 'Création de sites', en: 'Web Design' })}
                </a>
                <a
                  href={pageHref('#account')}
                  className="flex items-center gap-2 px-4 py-3 text-base font-bold text-foreground/80 hover:bg-primary/5 hover:text-primary rounded-lg transition-colors mx-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <LogIn className="w-4 h-4" />
                  {t({ ar: 'تسجيل الدخول', fr: 'Connexion', en: 'Sign in' })}
                </a>
                <div className="pt-2 px-2">
                  <a
                    href={pageHref('#checkout')}
                    className="block w-full text-center bg-primary text-white py-3 rounded-lg font-bold hover:bg-primary/90 transition-all"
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
                className="fixed inset-0 bg-black/50 z-[var(--z-overlay)]"
                onClick={() => setCartOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, x: language === 'ar' ? -50 : 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: language === 'ar' ? -50 : 50 }}
                className={`fixed top-0 start-0 end-0 ms-auto w-full max-w-sm h-full bg-white dark:bg-card shadow-2xl z-[var(--z-modal)] overflow-y-auto`}
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold">
                      {t({ ar: 'سلة التسوق', fr: 'Panier', en: 'Shopping Cart' })}
                    </h3>
                    <button
                      onClick={() => setCartOpen(false)}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-muted rounded-lg transition-colors"
                      aria-label={t({ ar: 'إغلاق', fr: 'Fermer', en: 'Close' })}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <Cart />
                  <a
                    href={pageHref('#checkout')}
                    onClick={() => setCartOpen(false)}
                    className="block mt-6 w-full bg-primary text-white text-center py-3 rounded-lg font-bold hover:bg-primary/90 transition-all shadow-sm"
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
