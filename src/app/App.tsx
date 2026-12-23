import { Suspense, lazy, useState, useEffect } from 'react';
import { isMaintenanceMode, loadMaintenanceFromServer, hasMaintenanceCache } from './utils/maintenanceStorage';
import { initCrossTabSync } from './utils/sync';
import { Toaster } from 'sonner';
import { Header } from './components/Header';
import { MaintenancePage } from './components/MaintenancePage';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';
import { AnnouncementBar, TrustBadges } from './components/AnnouncementBar';
import { StatsSection } from './components/StatsSection';
import { ScrollProgress } from './components/ScrollProgress';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { CartProvider } from './contexts/CartContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ScrollToTop } from './components/ScrollToTop';
import { NearViewport } from './components/NearViewport';
import { useAfterIntent } from './utils/useAfterIntent';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NotFound } from './components/NotFound';
import { brand } from './config/brand';
import { SkeletonCard } from './components/SkeletonCard';
import { startAutoSync } from './utils/globalSync';
import { normalizeNavHref } from './utils/siteSettingsStorage';
import { productPathFromUrl } from './utils/productPath';

const Admin = lazy(() => import('./components/Admin').then(m => ({ default: m.Admin })));
const OrderForm = lazy(() => import('./components/OrderForm').then(m => ({ default: m.OrderForm })));
const AboutPage = lazy(() => import('./components/AboutPage').then(m => ({ default: m.AboutPage })));
const TermsPage = lazy(() => import('./components/TermsPage').then(m => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./components/PrivacyPage').then(m => ({ default: m.PrivacyPage })));
const WebStudioPage = lazy(() => import('./components/WebStudioPage').then(m => ({ default: m.WebStudioPage })));
const SiteFactoryPage = lazy(() => import('./components/SiteFactoryPage').then(m => ({ default: m.SiteFactoryPage })));
const DemoStorePage = lazy(() => import('./components/DemoStorePage').then(m => ({ default: m.DemoStorePage })));
const AccountDashboard = lazy(() => import('./components/AccountDashboard').then(m => ({ default: m.AccountDashboard })));
const LoginPage = lazy(() => import('./components/LoginPage').then(m => ({ default: m.LoginPage })));
const WABubble = lazy(() => import('./components/WABubble').then(m => ({ default: m.WABubble })));
const AIAssistant = lazy(() => import('./components/AIAssistant').then(m => ({ default: m.AIAssistant })));
const ProductPage = lazy(() => import('./components/ProductPage').then(m => ({ default: m.ProductPage })));
const PremiumServicesPage = lazy(() =>
  import('./components/PremiumServicesPage').then(m => ({ default: m.PremiumServicesPage })),
);
const AiToolsPage = lazy(() =>
  import('./components/AiToolsPage').then(m => ({ default: m.AiToolsPage })),
);
const ProfitCalculatorPage = lazy(() =>
  import('./components/ProfitCalculator').then(m => ({ default: m.ProfitCalculatorPage })),
);
const SubscriptionPage = lazy(() =>
  import('./components/SubscriptionPage').then(m => ({ default: m.SubscriptionPage })),
);
const SecurityChecklistPage = lazy(() =>
  import('./components/SecurityChecklistPage').then(m => ({ default: m.SecurityChecklistPage })),
);
const SiteAdminPage = lazy(() =>
  import('./components/SiteAdminPage').then(m => ({ default: m.SiteAdminPage })),
);
const Products = lazy(() => import('./components/Products').then(m => ({ default: m.Products })));
const Wishlist = lazy(() => import('./components/Wishlist').then(m => ({ default: m.Wishlist })));
const ServiceBooking = lazy(() => import('./components/ServiceBooking').then(m => ({ default: m.ServiceBooking })));
const Services = lazy(() => import('./components/Services').then(m => ({ default: m.Services })));
const DigitalServices = lazy(() => import('./components/DigitalServices').then(m => ({ default: m.DigitalServices })));
const WhyUs = lazy(() => import('./components/WhyUs').then(m => ({ default: m.WhyUs })));
const Testimonials = lazy(() => import('./components/Testimonials').then(m => ({ default: m.Testimonials })));
const FAQ = lazy(() => import('./components/FAQ').then(m => ({ default: m.FAQ })));
const Contact = lazy(() => import('./components/Contact').then(m => ({ default: m.Contact })));
const OrderTracking = lazy(() => import('./components/OrderTracking').then(m => ({ default: m.OrderTracking })));
const NewsletterForm = lazy(() => import('./components/NewsletterForm').then(m => ({ default: m.NewsletterForm })));
function LiquidBackground() {
  // Static washes on purpose: the old version animated three 120px-blurred
  // layers behind the whole page. That kept the compositor busy on every
  // scroll frame (especially on phones) for a barely visible effect.
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 bg-gray-50 dark:bg-background" />
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-400/10 blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/10 blur-[100px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] rounded-full bg-sky-400/5 blur-[100px]" />
    </div>
  );
}

function AdminFallback() {
  return (
    <section className="py-20 bg-gradient-to-b from-slate-50/80 to-white/70 dark:from-slate-900/30 dark:to-slate-950/70">
      <div className="max-w-6xl mx-auto px-4">
        <div className="space-y-4 animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3 mx-auto" />
          <div className="h-64 bg-muted rounded-2xl" />
        </div>
      </div>
    </section>
  );
}

// Requested hash -> how many below-the-fold sections must mount eagerly so
// the anchor scroll lands on the final layout instead of a placeholder.
const ANCHOR_ORDER: Record<string, number> = {
  '#products': 1,
  '#wishlist': 2,
  '#booking': 3,
  '#services': 4,
  '#digital-services': 5,
  '#digital-quote': 5,
  '#ai-studio': 5,
  '#testimonials': 7,
  '#faq': 8,
  '#contact': 9,
  '#order-tracking': 11,
};

function SectionSkeleton() {
  return (
    <div className="py-16 px-4" aria-hidden="true" data-section-skeleton="true">
      <div className="max-w-6xl mx-auto space-y-4 animate-pulse">
        <div className="h-7 bg-muted rounded w-1/3 mx-auto" />
        <div className="h-40 bg-muted rounded-2xl" />
      </div>
    </div>
  );
}

/** Neutral splash for the customer login route (never the admin one). */
function LoginFallback() {
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-gray-950" dir="rtl">
      <div className="text-center">
        <img
          src="/aos-logo-white.webp"
          alt="AOS Tech Store"
          width="908"
          height="520"
          className="mx-auto w-[132px]"
        />
        <p className="mt-3 text-[12px] font-extrabold tracking-[0.32em] text-white">TECH STORE</p>
        <div className="mx-auto mt-6 h-1 w-40 overflow-hidden rounded-full bg-white/10" dir="ltr">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-sky-500 to-blue-500 animate-[aos-login-loading_1.2s_ease-in-out_infinite]" />
        </div>
      </div>
      <style>{`@keyframes aos-login-loading { 0% { margin-left: -50%; } 100% { margin-left: 100%; } }`}</style>
    </div>
  );
}

/**
 * Storefront account area. Customers must sign in before their orders are
 * fetched; the dialog opens automatically and can be reopened from the card.
 */
function AccountArea() {
  const { user, loading } = useAuth();
  const [authOpen, setAuthOpen] = useState(true);

  useEffect(() => {
    if (user) setAuthOpen(false);
  }, [user]);

  if (loading) return <AdminFallback />;

  return (
    <>
      <Suspense fallback={<AdminFallback />}>
        {user ? (
          <AccountDashboard />
        ) : (
          <AccountDashboard onSignIn={() => setAuthOpen(true)} />
        )}
      </Suspense>
      {!user && authOpen && (
        <Suspense fallback={null}>
          <LoginPage onClose={() => setAuthOpen(false)} />
        </Suspense>
      )}
    </>
  );
}

function AdminLoadingPage() {
  const lang = typeof window !== 'undefined'
    ? (localStorage.getItem('language') || (navigator.language.startsWith('ar') ? 'ar' : navigator.language.startsWith('fr') ? 'fr' : 'en'))
    : 'en';
  const t = (ar: string, fr: string, en: string) => lang === 'ar' ? ar : lang === 'fr' ? fr : en;
  return (
    <div className="fixed inset-0 z-[100] overflow-hidden bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 flex items-center justify-center" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-500" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-cyan-500/5 rounded-full blur-3xl animate-pulse delay-700" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:80px_80px]" />
      </div>
      <div className="relative z-10 text-center px-6">
        <div className="relative mb-8 inline-block">
          <div className="w-24 h-24 rounded-[28px] bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-2xl shadow-blue-500/10">
            <span className="text-3xl font-black bg-gradient-to-br from-sky-300 to-cyan-500 bg-clip-text text-transparent">AOS</span>
          </div>
          <div className="absolute inset-0 rounded-[28px] ring-1 ring-sky-400/30 animate-ping" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">{t('لوحة التحكم', "Panneau d'administration", 'Admin Panel')}</h1>
        <p className="text-blue-200/60 text-sm mb-8">{t('جارٍ التحميل...', 'Chargement...', 'Loading...')}</p>
        <div className="w-56 mx-auto h-1.5 rounded-full bg-white/10 overflow-hidden" dir="ltr">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-indigo-400 animate-[aos-loading_1.2s_ease-in-out_infinite]" />
        </div>
        <div className="mt-8 flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" />
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce delay-150" />
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce delay-300" />
        </div>
      </div>
      <style>{`@keyframes aos-loading { 0% { margin-left: -50%; } 100% { margin-left: 100%; } }`}</style>
    </div>
  );
}

function readNormalizedHash(): string {
  if (typeof window === 'undefined') return '';
  const current = window.location.hash;
  const normalized = normalizeNavHref(current);
  if (normalized && normalized !== current) {
    // Rewrite label-style anchors (e.g. #تتبّع طلبك) to the real section id
    // so refreshing or sharing the URL keeps working.
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${normalized}`);
  }
  return normalized;
}

/**
 * The customer login is reachable both as a dialog inside the store and as a
 * standalone /login route. Legacy password-reset links may also land on the
 * home page with ?token=..., so those open the same reset screen.
 */
function readLoginRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  if (pathname === '/login') return true;
  return pathname === '/' && new URLSearchParams(window.location.search).has('token');
}

/** Path-based /premium-services route. Case-insensitive because visitors and
 *  shared links may use /Premium-services; vercel.json rewrites both. */
function readPremiumRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return pathname === '/premium-services';
}

/** Path-based /ai-tools route, case-insensitive like the premium route. */
function readAiToolsRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return pathname === '/ai-tools';
}

/** The profit calculators live under the AI tools: /ai-tools/calculator. */
function readCalculatorRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return pathname === '/ai-tools/calculator' || pathname === '/calculators';
}

/** Subscription page for the AI tools paywall. */
function readSubscriptionRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return pathname === '/subscription' || pathname === '/subscribe' || pathname === '/abonnement';
}

/** Public security checklist resource page. */
function readChecklistRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return pathname === '/security-checklist';
}

/** Dashboard for the owner of one generated website. */
function readSiteAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return pathname === '/site-admin';
}

/** Standalone login route; signed-in customers go straight to their account
 *  unless they are opening a password-reset link. */
function LoginRoute({ onClose, onAuthenticated }: { onClose: () => void; onAuthenticated: () => void }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // Never bounce away from a recovery link, a "forgot password" request or
    // an OAuth error: those screens must stay reachable even when signed in.
    const keepOpen = params.has('token') || params.get('forgot') === '1' || params.has('oauth');
    if (!loading && user && !keepOpen) onAuthenticated();
  }, [loading, user, onAuthenticated]);

  return <LoginPage onClose={onClose} onAuthenticated={onAuthenticated} />;
}

export default function App() {
  const [hash, setHash] = useState(readNormalizedHash);
  const [isLoginRoute, setIsLoginRoute] = useState(readLoginRoute);
  const [isPremiumRoute, setIsPremiumRoute] = useState(readPremiumRoute);
  const [isAiToolsRoute, setIsAiToolsRoute] = useState(readAiToolsRoute);
  const [isCalculatorRoute, setIsCalculatorRoute] = useState(readCalculatorRoute);
  const [isSubscriptionRoute, setIsSubscriptionRoute] = useState(readSubscriptionRoute);
  const [isChecklistRoute, setIsChecklistRoute] = useState(readChecklistRoute);
  const [isSiteAdminRoute, setIsSiteAdminRoute] = useState(readSiteAdminRoute);
  const isFactoryPage =
    typeof window !== 'undefined' && window.location.pathname.replace(/\/+$/, '') === '/create-website';
  const productSlug = typeof window !== 'undefined' ? productPathFromUrl(window.location.pathname) : null;
  const isProductPage = Boolean(productSlug);
  const is404 = !isFactoryPage && !isProductPage && !isLoginRoute && !isPremiumRoute && !isAiToolsRoute && !isCalculatorRoute && !isSubscriptionRoute && !isChecklistRoute && !isSiteAdminRoute && typeof window !== 'undefined' && hash && !['#products', '#booking', '#services', '#digital-services', '#digital-quote', '#ai-studio', '#hqpanel', '#contact', '#checkout', '#about', '#terms', '#privacy', '#loyalty', '#account', '#wishlist', '#faq', '#web', '#demo', '#order-tracking', '#premium-list'].includes(hash);
  const [maintenance, setMaintenance] = useState(false);
  // Render the page immediately and apply maintenance mode as soon as the
  // server answers. Waiting for that request on first visits (the old splash
  // screen) delayed the LCP heading until a cold API replied.
  const [maintenanceChecked, setMaintenanceChecked] = useState(true);
  // Floating widgets load on first visitor intent instead of on first paint.
  const showFloating = useAfterIntent(6000);
  const eagerSectionsUpTo = ANCHOR_ORDER[hash] || 0;

  useEffect(() => {
    const onHashChange = () => {
      setHash(readNormalizedHash());
      setIsLoginRoute(readLoginRoute());
      setIsPremiumRoute(readPremiumRoute());
      setIsAiToolsRoute(readAiToolsRoute());
      setIsCalculatorRoute(readCalculatorRoute());
      setIsSubscriptionRoute(readSubscriptionRoute());
      setIsChecklistRoute(readChecklistRoute());
      setIsSiteAdminRoute(readSiteAdminRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    // Client-side navigation (see utils/navigation.ts) uses pushState, so the
    // back/forward buttons must update the view as well.
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  useEffect(() => {
    const sectionHash = ['#products', '#booking', '#services', '#digital-services', '#digital-quote', '#ai-studio', '#testimonials', '#contact', '#wishlist', '#faq', '#order-tracking', '#premium-list'];
    if (!sectionHash.includes(hash)) return;
    const id = hash.slice(1);
    let cancelled = false;
    let timer = 0;
    let tries = 0;
    const scrollWhenReady = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      const pendingAbove = el
        ? Array.from(
            document.querySelectorAll('[data-near-viewport="pending"], [data-section-skeleton], [aria-busy="true"]')
          ).some((node) => {
            if (node === el || el.contains(node)) return false;
            const pos = node.compareDocumentPosition(el);
            return Boolean(pos & Node.DOCUMENT_POSITION_FOLLOWING);
          })
        : true;
      const wrapperPending = el?.getAttribute('data-near-viewport') === 'pending';
      if (el && !wrapperPending && !pendingAbove && document.fonts?.status !== 'loading') {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (++tries < 80) {
        timer = window.setTimeout(scrollWhenReady, 100);
      } else if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    timer = window.setTimeout(scrollWhenReady, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hash]);

  useEffect(() => {
    initCrossTabSync();
    startAutoSync();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      setMaintenance(isMaintenanceMode());
      setMaintenanceChecked(true);
    };
    // Cap the wait: if the API is slow/down we still render the site.
    const timer = setTimeout(finish, 1000);
    loadMaintenanceFromServer().then(finish).catch(finish);
    const handleChange = () => {
      setMaintenance(isMaintenanceMode());
    };
    window.addEventListener('aos:data-changed', handleChange);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('aos:data-changed', handleChange);
    };
  }, []);

  useEffect(() => {
    // Direct visits to /create-website: start the page chunk and catalog
    // request immediately instead of waiting for the splash to finish.
    if (isFactoryPage) {
      import('./components/SiteFactoryPage');
      import('./utils/siteFactoryConfig')
        .then((module) => module.prefetchFactoryConfig())
        .catch(() => {});
    }
    // Do not prefetch Admin, OrderForm or the factory catalog on the homepage:
    // those chunks and requests are unused until the visitor needs them and
    // were adding ~80-110 KiB to the initial mobile load.
  }, []);

  useEffect(() => {
    const updateTitle = () => {
      // Product pages own their title/description/JSON-LD (see ProductPage).
      if (productSlug) return;
      const hash = normalizeNavHref(window.location.hash);
      const pathname = window.location.pathname.replace(/\/+$/, '');
      const lang = (localStorage.getItem('language') || 'en') as 'ar' | 'fr' | 'en';
      if (pathname === '/login') {
        const loginTitle = { ar: 'تسجيل الدخول', fr: 'Connexion', en: 'Sign in' }[lang];
        document.title = `${loginTitle} | ${brand.name}`;
        return;
      }
      if (pathname === '/create-website') {
        const factoryTitle = { ar: 'أنشئ موقعك', fr: 'Créez votre site', en: 'Create Your Website' }[lang];
        document.title = `${factoryTitle} | ${brand.name}`;
        return;
      }
      if (pathname.toLowerCase() === '/premium-services') {
        const premiumTitle = { ar: 'الخدمات المميزة', fr: 'Services premium', en: 'Premium Services' }[lang];
        document.title = `${premiumTitle} | ${brand.name}`;
        return;
      }
      if (pathname.toLowerCase() === '/ai-tools/calculator' || pathname.toLowerCase() === '/calculators') {
        const calculatorTitle = { ar: 'حاسبة أرباح المتجر', fr: 'Calculateur de bénéfices', en: 'Store Profit Calculator' }[lang];
        document.title = `${calculatorTitle} | ${brand.name}`;
        return;
      }
      if (pathname.toLowerCase() === '/subscription' || pathname.toLowerCase() === '/subscribe' || pathname.toLowerCase() === '/abonnement') {
        const subscriptionTitle = { ar: 'اشتراك أدوات الذكاء الاصطناعي', fr: 'Abonnement outils IA', en: 'AI Tools Subscription' }[lang];
        document.title = `${subscriptionTitle} | ${brand.name}`;
        return;
      }
      if (pathname.toLowerCase() === '/security-checklist') {
        const checklistTitle = {
          ar: 'قائمة VIBE CODING — 20 حماية لموقعك',
          fr: 'Liste VIBE CODING — 20 protections',
          en: 'VIBE CODING checklist — 20 protections',
        }[lang];
        document.title = `${checklistTitle} | ${brand.name}`;
        return;
      }
      if (pathname.toLowerCase() === '/site-admin') {
        const dashboardTitle = { ar: 'لوحة إدارة الموقع', fr: 'Tableau de bord du site', en: 'Site dashboard' }[lang];
        document.title = `${dashboardTitle} | ${brand.name}`;
        return;
      }
      if (pathname.toLowerCase() === '/ai-tools') {
        const aiToolsTitle = { ar: '14 أداة ذكاء اصطناعي', fr: '14 outils IA', en: '14 AI Tools' }[lang];
        document.title = `${aiToolsTitle} | ${brand.name}`;
        return;
      }
      const titles: Record<string, Record<string, string>> = {
        '#about':    { ar: 'من نحن', fr: 'À propos', en: 'About Us' },
        '#terms':    { ar: 'الشروط والأحكام', fr: 'Conditions', en: 'Terms & Conditions' },
        '#privacy':  { ar: 'سياسة الخصوصية', fr: 'Confidentialité', en: 'Privacy Policy' },
        '#checkout': { ar: 'إتمام الطلب', fr: 'Finaliser la commande', en: 'Checkout' },
        '#loyalty':  { ar: 'برنامج الولاء', fr: 'Programme de fidélité', en: 'Loyalty Program' },
        '#account':  { ar: 'حسابي', fr: 'Mon compte', en: 'My Account' },
        '#hqpanel':    { ar: 'لوحة الأدمين', fr: 'Administration', en: 'Admin Panel' },
        '#admin':    { ar: 'الصفحة غير موجودة', fr: 'Page introuvable', en: 'Page Not Found' },
        '#products': { ar: 'المنتجات', fr: 'Produits', en: 'Products' },
        '#services': { ar: 'الخدمات', fr: 'Services', en: 'Services' },
        '#digital-services': { ar: 'الخدمات الرقمية والذكاء الاصطناعي', fr: 'Services digitaux et IA', en: 'Digital & AI Services' },
        '#ai-studio': { ar: 'AI Studio — توليد النصوص', fr: 'AI Studio — génération de texte', en: 'AI Studio — text generation' },
        '#web':      { ar: 'إنشاء المواقع', fr: 'Création de sites web', en: 'Web Design' },
        '#demo':     { ar: 'متجر تجريبي', fr: 'Boutique démo', en: 'Demo store' },
        '#contact':  { ar: 'اتصل بنا', fr: 'Contact', en: 'Contact Us' },
        '#order-tracking': { ar: 'تتبع الطلب', fr: 'Suivi de commande', en: 'Order Tracking' },
      };
      const name = titles[hash]?.[lang];
      const homeTagline = { ar: 'خدمات رقمية وذكاء اصطناعي', fr: 'Services digitaux et IA', en: 'Digital & AI Services' }[lang];
      document.title = name ? `${name} | ${brand.name}` : `${brand.name} — ${homeTagline}`;
    };
    updateTitle();
    window.addEventListener('hashchange', updateTitle);
    window.addEventListener('aos:language-changed', updateTitle);
    return () => {
      window.removeEventListener('hashchange', updateTitle);
      window.removeEventListener('aos:language-changed', updateTitle);
    };
  }, []);

  if (!maintenanceChecked && hash !== '#hqpanel') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-[24px] bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center">
            <span className="text-2xl font-black bg-gradient-to-br from-sky-300 to-cyan-500 bg-clip-text text-transparent">AOS</span>
          </div>
          <div className="w-48 mx-auto h-1.5 rounded-full bg-white/10 overflow-hidden" dir="ltr">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-indigo-400 animate-[aos-loading_1.2s_ease-in-out_infinite]" />
          </div>
        </div>
        <style>{`@keyframes aos-loading { 0% { margin-left: -50%; } 100% { margin-left: 100%; } }`}</style>
      </div>
    );
  }

  if (maintenance && hash !== '#hqpanel') {
    return <MaintenancePage />;
  }

  if (is404) {
    return (
      <ThemeProvider>
        <LanguageProvider>
          <NotFound />
        </LanguageProvider>
      </ThemeProvider>
    );
  }

  const currentHash = hash;
  const isPage =
    isFactoryPage ||
    isProductPage ||
    ['#about', '#terms', '#privacy', '#checkout', '#loyalty', '#account', '#web', '#demo'].includes(currentHash);

  const closeLoginRoute = () => {
    window.history.pushState(null, '', '/');
    setIsLoginRoute(false);
    setHash('');
    window.dispatchEvent(new Event('hashchange'));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAccount = () => {
    if (window.location.pathname !== '/' || window.location.hash !== '#account') {
      window.history.pushState(null, '', '/#account');
    }
    setIsLoginRoute(false);
    setHash('#account');
    window.dispatchEvent(new Event('hashchange'));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
        <CartProvider>
          <ErrorBoundary>
            {hash === '#hqpanel' ? (
              <div className="dark min-h-screen bg-background text-foreground">
                <Suspense fallback={<AdminLoadingPage />}>
                  <Admin />
                </Suspense>
                <ScrollToTop />
              </div>
            ) : isLoginRoute ? (
              <Suspense fallback={<LoginFallback />}>
                <LoginRoute onClose={closeLoginRoute} onAuthenticated={openAccount} />
              </Suspense>
            ) : (
            <div className="min-h-screen relative">
              <Suspense fallback={null}>
                <LiquidBackground />
              </Suspense>
              <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-lg focus:outline-none">
                {typeof window !== 'undefined' && (navigator.language.startsWith('ar') ? 'تخطى إلى المحتوى' : navigator.language.startsWith('fr') ? 'Aller au contenu' : 'Skip to content')}
              </a>
              {!isPage && !isFactoryPage && !isPremiumRoute && !isAiToolsRoute && !isCalculatorRoute && !isSubscriptionRoute && !isChecklistRoute && !isSiteAdminRoute && <AnnouncementBar />}
              <ScrollProgress />
              {currentHash !== '#demo' && !isSiteAdminRoute && <Header />}
              <main id="main-content">
                {isProductPage ? (
                  <Suspense fallback={<AdminFallback />}>
                    <ProductPage slug={productSlug!} />
                  </Suspense>
                ) : isPremiumRoute ? (
                  <Suspense fallback={<AdminFallback />}>
                    <PremiumServicesPage />
                  </Suspense>
                ) : isCalculatorRoute ? (
                  <Suspense fallback={<AdminFallback />}>
                    <ProfitCalculatorPage />
                  </Suspense>
                ) : isAiToolsRoute ? (
                  <Suspense fallback={<AdminFallback />}>
                    <AiToolsPage />
                  </Suspense>
                ) : isSubscriptionRoute ? (
                  <Suspense fallback={<AdminFallback />}>
                    <SubscriptionPage />
                  </Suspense>
                ) : isChecklistRoute ? (
                  <Suspense fallback={<AdminFallback />}>
                    <SecurityChecklistPage />
                  </Suspense>
                ) : isSiteAdminRoute ? (
                  <Suspense fallback={<AdminFallback />}>
                    <SiteAdminPage />
                  </Suspense>
                ) : isPage ? (
                  <>
                    {isFactoryPage && (
                      <Suspense fallback={<AdminFallback />}>
                        <SiteFactoryPage />
                      </Suspense>
                    )}
                    {hash === '#about' && (
                      <Suspense fallback={<AdminFallback />}>
                        <AboutPage />
                      </Suspense>
                    )}
                    {hash === '#terms' && (
                      <Suspense fallback={<AdminFallback />}>
                        <TermsPage />
                      </Suspense>
                    )}
                    {hash === '#privacy' && (
                      <Suspense fallback={<AdminFallback />}>
                        <PrivacyPage />
                      </Suspense>
                    )}
                    {hash === '#web' && (
                      <Suspense fallback={<AdminFallback />}>
                        <WebStudioPage />
                      </Suspense>
                    )}
                    {hash === '#demo' && (
                      <Suspense fallback={<AdminFallback />}>
                        <DemoStorePage />
                      </Suspense>
                    )}
                    {hash === '#checkout' && (
                      <Suspense fallback={<AdminFallback />}>
                        <OrderForm />
                      </Suspense>
                    )}
                    {hash === '#loyalty' && (
                      <Suspense fallback={<AdminFallback />}>
                        <AccountDashboard />
                      </Suspense>
                    )}
                    {hash === '#account' && <AccountArea />}
                  </>
                ) : (
                  <>
                    <Hero />
                    <StatsSection />
                    <NearViewport id="products" eager={eagerSectionsUpTo >= 1} rootMargin="500px 0px" minHeight={460}>
                      <Suspense fallback={<SectionSkeleton />}><Products /></Suspense>
                    </NearViewport>
                    <NearViewport id="wishlist" eager={eagerSectionsUpTo >= 2} minHeight={620}>
                      <Suspense fallback={<SectionSkeleton />}><Wishlist /></Suspense>
                    </NearViewport>
                    <NearViewport id="booking" eager={eagerSectionsUpTo >= 3} minHeight={1900}>
                      <Suspense fallback={<SectionSkeleton />}><ServiceBooking /></Suspense>
                    </NearViewport>
                    <NearViewport id="services" eager={eagerSectionsUpTo >= 4} minHeight={2800}>
                      <Suspense fallback={<SectionSkeleton />}><Services /></Suspense>
                    </NearViewport>
                    <NearViewport id="digital-services" eager={eagerSectionsUpTo >= 5} minHeight={13000}>
                      <Suspense fallback={<SectionSkeleton />}><DigitalServices /></Suspense>
                    </NearViewport>
                    <NearViewport eager={eagerSectionsUpTo >= 6} minHeight={700}>
                      <Suspense fallback={<SectionSkeleton />}><WhyUs /></Suspense>
                    </NearViewport>
                    <NearViewport id="testimonials" eager={eagerSectionsUpTo >= 7} minHeight={1200}>
                      <Suspense fallback={<SectionSkeleton />}><Testimonials /></Suspense>
                    </NearViewport>
                    <NearViewport id="faq" eager={eagerSectionsUpTo >= 8} minHeight={1100}>
                      <Suspense fallback={<SectionSkeleton />}><FAQ /></Suspense>
                    </NearViewport>
                    <NearViewport id="contact" eager={eagerSectionsUpTo >= 9} minHeight={2300}>
                      <Suspense fallback={<SectionSkeleton />}><Contact /></Suspense>
                    </NearViewport>
                    <NearViewport
                      eager={
                        eagerSectionsUpTo >= 10 ||
                        (typeof window !== 'undefined' &&
                        /[?&](?:paypal|slickpay)=/.test(window.location.search))
                      }
                      rootMargin="800px 0px"
                      minHeight={1900}
                    >
                      <Suspense fallback={<SectionSkeleton />}>
                        <OrderForm />
                      </Suspense>
                    </NearViewport>
                    <NearViewport id="order-tracking" eager={eagerSectionsUpTo >= 11} minHeight={420}>
                      <Suspense fallback={<SectionSkeleton />}><OrderTracking /></Suspense>
                    </NearViewport>
                    <NearViewport eager={eagerSectionsUpTo >= 12} minHeight={420}>
                      <Suspense fallback={<SectionSkeleton />}><NewsletterForm /></Suspense>
                    </NearViewport>
                    <Footer />
                  </>
                )}
              </main>
              {(isProductPage || isPremiumRoute || isAiToolsRoute || isCalculatorRoute || isSubscriptionRoute || isChecklistRoute) && <Footer />}
              <ScrollToTop />
              {showFloating && currentHash !== '#demo' && !isFactoryPage && !isProductPage && !isSiteAdminRoute && (
                <>
                  <Suspense fallback={null}><WABubble /></Suspense>
                  <Suspense fallback={null}><AIAssistant /></Suspense>
                </>
              )}
            </div>
            )}
          </ErrorBoundary>
          <Toaster
            position="top-center"
            richColors
            closeButton
            toastOptions={{
              duration: 3000,
            }}
          />
        </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
