import { useEffect, useState, useCallback, useRef, lazy, Suspense } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { getOrders, clearOrders, updateOrderStatus, removeOrder, getOrderStats, loadOrdersFromServer, pushUnsyncedOrders, OrderRecord, OrderStatus } from '../utils/orderStorage';
import { getStoredProducts, initializeProducts, pullProductsFromServer } from '../utils/productStorage';
import { type Product } from '../data/products';
import { getStoredServices, initializeServices } from '../utils/serviceStorage';
import { defaultServices, type ServiceCategory } from '../data/services';
import { RefreshCw, Trash2, ChevronDown, Phone, MapPin, Mail, DollarSign, Package, Eye, EyeOff, Lock, Lightbulb, Wrench, FileText, Globe, Settings, Star, MailOpen, Download, Shield, ArrowRight, Sparkles, MessageCircle, PhoneCall, BarChart3, ShoppingBag, Boxes, Users, TicketPercent, Newspaper, MessageSquareText, Bot } from 'lucide-react';
import { toast } from 'sonner';
import { isMaintenanceMode, setMaintenanceMode, getMaintenanceMessage, setMaintenanceMessage } from '../utils/maintenanceStorage';
import { syncAllFromServer, getSyncStatus, getLastSyncTime } from '../utils/globalSync';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { brand } from '../config/brand';
import { getPaymentLabel } from '../utils/paymentProvider';
import { api } from '../utils/api';
import { subscribeAdminRealtime } from '../utils/adminRealtime';
import { AdminGlassShell, GlassStat, type AdminNavItem } from './AdminGlass';

// Pulling never falls back to a bundled demo catalogue.
const defaults: Product[] = [];

const ManageProductsTab = lazy(() => import('./ManageProductsTab').then(m => ({ default: m.ManageProductsTab })));
const ManageServicesTab = lazy(() => import('./ManageServicesTab').then(m => ({ default: m.ManageServicesTab })));
const DigitalCatalogTab = lazy(() => import('./DigitalCatalogTab').then(m => ({ default: m.DigitalCatalogTab })));
const AdminDashboard = lazy(() => import('./AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const LiveFeed = lazy(() => import('./LiveFeed').then(m => ({ default: m.LiveFeed })));
const CustomersTab = lazy(() => import('./CustomersTab').then(m => ({ default: m.CustomersTab })));
const CouponsTab = lazy(() => import('./CouponsTab').then(m => ({ default: m.CouponsTab })));
const ManageContentTab = lazy(() => import('./ManageContentTab').then(m => ({ default: m.ManageContentTab })));
const SiteSettingsTab = lazy(() => import('./SiteSettingsTab').then(m => ({ default: m.SiteSettingsTab })));
const ReviewsTab = lazy(() => import('./ReviewsTab').then(m => ({ default: m.ReviewsTab })));
const NewsletterTab = lazy(() => import('./NewsletterTab').then(m => ({ default: m.NewsletterTab })));
const MessagesTab = lazy(() => import('./MessagesTab').then(m => ({ default: m.MessagesTab })));
const SecurityTab = lazy(() => import('./SecurityTab').then(m => ({ default: m.SecurityTab })));
const SiteFactoryTab = lazy(() => import('./SiteFactoryTab').then(m => ({ default: m.SiteFactoryTab })));
const SubscriptionAdmin = lazy(() => import('./SubscriptionAdmin').then(m => ({ default: m.SubscriptionAdmin })));
const AutoConfirmTab = lazy(() => import('./AutoConfirmTab').then(m => ({ default: m.AutoConfirmTab })));

const statusConfig: Record<OrderStatus, { label: Record<string, string>; color: string; icon: string }> = {
  new: {
    label: { ar: 'جديد', fr: 'Nouveau', en: 'New' },
    color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    icon: '●',
  },
  processing: {
    label: { ar: 'مؤكد - قيد المعالجة', fr: 'Confirmé - En cours', en: 'Confirmed - Processing' },
    color: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    icon: '◐',
  },
  completed: {
    label: { ar: 'مكتمل', fr: 'Terminé', en: 'Completed' },
    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    icon: '✓',
  },
  cancelled: {
    label: { ar: 'ملغي', fr: 'Annulé', en: 'Cancelled' },
    color: 'bg-red-500/20 text-red-400 border-red-500/30',
    icon: '✕',
  },
};

type FilterMode = 'all' | OrderStatus;
type AdminTab =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'services'
  | 'manage-products'
  | 'manage-services'
  | 'digital-catalog'
  | 'customers'
  | 'coupons'
  | 'content'
  | 'settings'
  | 'reviews'
  | 'newsletter'
  | 'messages'
  | 'security'
  | 'factory'
  | 'subscriptions'
  | 'auto-confirm';

const formatCount = (value: number) => Math.round(value).toLocaleString('en-US');

function TabLoading() {
  return (
    <div className="flex items-center justify-center py-24">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-white/10 border-t-amber-500 animate-spin" />
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" />
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce delay-100" />
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce delay-200" />
        </div>
      </div>
    </div>
  );
}

export function Admin() {
  const { t, language } = useLanguage();
  const { user, isAdmin, loading: authLoading, login, logout, startTwoFactorSetup, confirmTwoFactorSetup } = useAuth();
  const [showAdmin, setShowAdmin] = useState(() => window.location.hash === '#hqpanel');
  const [isAuthenticated, setIsAuthenticated] = useState(!!user);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginStep, setLoginStep] = useState<'credentials' | 'code' | 'enroll' | 'backup'>('credentials');
  const [challengeToken, setChallengeToken] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [setupData, setSetupData] = useState<{ secret: string; otpauthUrl: string; account: string } | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [tab, setTab] = useState<AdminTab>('orders');
  const [manageProducts, setManageProducts] = useState<Product[]>([]);
  const [manageServices, setManageServices] = useState<ServiceCategory[]>([]);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>(getSyncStatus());
  const [lastSyncTime, setLastSyncTime] = useState<number>(getLastSyncTime());
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    if (user) setIsAuthenticated(true);
  }, [user]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setSyncStatus(detail.status);
      setLastSyncTime(detail.lastSync);
    };
    window.addEventListener('aos:sync-status', handler);
    return () => window.removeEventListener('aos:sync-status', handler);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      initializeProducts([]);
      setManageProducts(getStoredProducts([]));
      // The store on the server is what the shop shows; pull it so the panel
      // never lists a stale/local-only copy of the catalogue. The bundled demo
      // catalogue is never used as a fallback.
      pullProductsFromServer(defaults, { allowBundledFallback: false }).then(setManageProducts).catch(() => {});
      initializeServices(defaultServices);
      setManageServices(getStoredServices(defaultServices));
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const preload = () => {
      import('./AdminDashboard');
      import('./ManageProductsTab');
      import('./ManageServicesTab');
      import('./DigitalCatalogTab');
      import('./CouponsTab');
      import('./CustomersTab');
      import('./SecurityTab');
    };
    if ('requestIdleCallback' in window) {
      (window as any).requestIdleCallback(preload, { timeout: 6000 });
    } else {
      setTimeout(preload, 2000);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => setShowAdmin(window.location.hash === '#hqpanel');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (showAdmin && !isAuthenticated && !isAdmin) {
      // Redirect to login or open login modal
      // For now, we just rely on the return statement below
    }
  }, [showAdmin, isAuthenticated, isAdmin]);

  const resetLoginFlow = () => {
    setLoginStep('credentials');
    setChallengeToken('');
    setTwoFactorCode('');
    setSetupData(null);
    setBackupCodes([]);
    setLoginError('');
  };

  const handleLogout = async () => {
    setIsAuthenticated(false);
    resetLoginFlow();
    await logout();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      if (loginStep === 'credentials') {
        const result = await login(email.trim(), password.trim());
        if (result.setupRequired && result.challengeToken) {
          const setup = await startTwoFactorSetup(result.challengeToken);
          setChallengeToken(result.challengeToken);
          setSetupData(setup);
          setLoginStep('enroll');
          return;
        }
        if (result.twoFactorRequired && result.challengeToken) {
          setChallengeToken(result.challengeToken);
          setLoginStep('code');
          return;
        }
        setIsAuthenticated(true);
        resetLoginFlow();
        toast.success(t({ ar: 'تم تسجيل الدخول بنجاح', fr: 'Connexion réussie', en: 'Login successful' }));
        return;
      }

      if (loginStep === 'code') {
        const result = await login(email.trim(), password.trim(), twoFactorCode.trim());
        if (result.user) {
          setIsAuthenticated(true);
          resetLoginFlow();
          toast.success(t({ ar: 'تم تسجيل الدخول بنجاح', fr: 'Connexion réussie', en: 'Login successful' }));
        }
        return;
      }

      if (loginStep === 'enroll') {
        const result = await confirmTwoFactorSetup(challengeToken, twoFactorCode.trim());
        setBackupCodes(result.backupCodes);
        setTwoFactorCode('');
        setLoginStep('backup');
        return;
      }

      // The recovery codes were displayed; the session already exists.
      setIsAuthenticated(true);
      resetLoginFlow();
      toast.success(
        t({
          ar: 'تم تفعيل التحقق بخطوتين وتسجيل الدخول',
          fr: 'Double authentification activée et connexion réussie',
          en: 'Two-factor authentication enabled and signed in',
        })
      );
    } catch (err: any) {
      setLoginError(err.message || t({ ar: 'بيانات الاعتماد غير صحيحة', fr: 'Identifiants incorrects', en: 'Invalid credentials' }));
    } finally {
      setLoginLoading(false);
    }
  };

  const loadOrders = useCallback(async () => {
    setOrders(getOrders());
    try {
      await pushUnsyncedOrders().catch(() => {});
      const serverOrders = await loadOrdersFromServer();
      setOrders(serverOrders);
    } catch {}
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // Refresh is a pull: pushing the local copy here would let a stale
      // browser (or a fresh one seeded with the bundled demo catalogue)
      // overwrite everything the shop is actually selling.
      await syncAllFromServer();
      const serverOrders = await loadOrdersFromServer();
      setOrders(serverOrders);
      setManageProducts(await pullProductsFromServer(defaults, { allowBundledFallback: false }));
      setManageServices(getStoredServices(defaultServices));
      toast.success(t({ ar: 'تم تحديث جميع البيانات', fr: 'Toutes les données actualisées', en: 'All data refreshed' }));
    } catch (error) {
      toast.error(t({ ar: 'فشل التحديث', fr: 'Échec de la mise à jour', en: 'Failed to refresh' }));
    } finally {
      setIsRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    // Wait for AuthContext to restore the in-memory access token after a
    // reload before pulling server data; otherwise the first request would
    // fall back to a stale localStorage copy.
    if (authLoading || !isAuthenticated) return;
    let disposed = false;
    let ordersInFlight = false;
    let syncInFlight = false;
    let pendingRealtimeSync = false;
    let scheduled: ReturnType<typeof setTimeout> | null = null;

    const refreshOrders = async (force = false) => {
      if (disposed || ordersInFlight || syncInFlight) return;
      if (!force && document.hidden) return;
      ordersInFlight = true;
      try {
        await loadOrders();
      } finally {
        ordersInFlight = false;
      }
    };

    const refreshAll = async () => {
      if (disposed || syncInFlight) return;
      syncInFlight = true;
      try {
        await syncAllFromServer();
        if (disposed) return;
        setOrders(getOrders());
        setManageProducts(getStoredProducts([]));
        setManageServices(getStoredServices(defaultServices));
      } catch {
        await refreshOrders(true);
      } finally {
        syncInFlight = false;
      }
    };

    const scheduleRealtimeSync = () => {
      pendingRealtimeSync = true;
      if (disposed || scheduled) return;
      scheduled = setTimeout(() => {
        scheduled = null;
        if (disposed || document.hidden) return;
        pendingRealtimeSync = false;
        void refreshAll();
      }, 150);
    };

    const onVisibleOrFocus = () => {
      if (document.hidden) return;
      if (pendingRealtimeSync) {
        scheduleRealtimeSync();
      } else {
        void refreshOrders(true);
      }
    };

    setManageProducts(getStoredProducts([]));
    setManageServices(getStoredServices(defaultServices));
    void refreshOrders(true);
    const interval = setInterval(() => { void refreshOrders(); }, 15000);

    const unsubscribeRealtime = subscribeAdminRealtime({
      onEvent: (event) => {
        if (event.type === 'new-order') {
          const order = event.order;
          if (order) {
            toast.success(
              tRef.current({
                ar: `طلب جديد من ${order.customer} — ${Number(order.total).toLocaleString()} د.ج`,
                fr: `Nouvelle commande de ${order.customer} — ${Number(order.total).toLocaleString()} DA`,
                en: `New order from ${order.customer} — ${Number(order.total).toLocaleString()} DZD`,
              })
            );
          }
          scheduleRealtimeSync();
        } else if (event.type === 'order-updated' || event.type === 'data-changed' || event.type === 'stats-update') {
          scheduleRealtimeSync();
        }
      },
    });

    const onChanged = () => {
      setOrders(getOrders());
      setManageProducts(getStoredProducts([]));
      setManageServices(getStoredServices(defaultServices));
    };
    document.addEventListener('visibilitychange', onVisibleOrFocus);
    window.addEventListener('focus', onVisibleOrFocus);
    window.addEventListener('online', onVisibleOrFocus);
    window.addEventListener('aos:data-changed', onChanged);

    return () => {
      disposed = true;
      clearInterval(interval);
      if (scheduled) clearTimeout(scheduled);
      unsubscribeRealtime();
      document.removeEventListener('visibilitychange', onVisibleOrFocus);
      window.removeEventListener('focus', onVisibleOrFocus);
      window.removeEventListener('online', onVisibleOrFocus);
      window.removeEventListener('aos:data-changed', onChanged);
    };
  }, [authLoading, isAuthenticated, loadOrders]);

  /** Send the confirmation with the product/service picture. When no WhatsApp
   *  provider is configured the API returns a wa.me link and we open it, so the
   *  seller only taps "send" instead of calling the customer. */
  const confirmByWhatsApp = async (id: string) => {
    try {
      const res = await api.post<{ waUrl: string; sent: boolean; provider: string }>(
        '/whatsapp/confirmation',
        { kind: 'order', id }
      );
      if (res.sent) {
        toast.success(t({
          ar: 'تم إرسال تأكيد واتساب للزبون تلقائياً',
          fr: 'Confirmation WhatsApp envoyée automatiquement',
          en: 'WhatsApp confirmation sent automatically',
        }));
      } else {
        window.open(res.waUrl, '_blank', 'noopener,noreferrer');
        toast.info(t({
          ar: 'واتساب جاهز برسالة وصورة المنتج — اضغط إرسال',
          fr: 'WhatsApp prêt avec le message et la photo — appuyez sur envoyer',
          en: 'WhatsApp ready with the message and image — press send',
        }));
      }
    } catch (err: any) {
      toast.error(err?.message || t({ ar: 'تعذّر تجهيز رسالة واتساب', fr: 'Impossible de préparer WhatsApp', en: 'Could not prepare WhatsApp' }));
    }
  };

  const handleStatusChange = (id: string, status: OrderStatus) => {
    updateOrderStatus(id, status);
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    setOpenDropdown(null);
    toast.success(
      t({
        ar: 'تم تحديث حالة الطلب',
        fr: 'Statut de la commande mis à jour',
        en: 'Order status updated',
      })
    );
    if (status === 'processing' || status === 'completed') {
      window.setTimeout(() => { void confirmByWhatsApp(id); }, 600);
    }
  };

  const handleDeleteOrder = (id: string) => {
    removeOrder(id);
    setOrders(prev => prev.filter(o => o.id !== id));
    toast.success(
      t({ ar: 'تم حذف الطلب', fr: 'Commande supprimée', en: 'Order deleted' })
    );
  };

  const handleClear = async () => {
    await clearOrders();
    setOrders([]);
    toast.success(
      t({ ar: 'تم مسح جميع الطلبات', fr: 'Toutes les commandes effacées', en: 'All orders cleared' })
    );
  };

  const exportOrdersCsv = () => {
    if (filteredOrders.length === 0) {
      toast.error(t({ ar: 'لا توجد طلبات للتصدير', fr: 'Aucune commande à exporter', en: 'No orders to export' }));
      return;
    }

    const rows = filteredOrders.map((order) => ({
      [t({ ar: 'رقم الطلب', fr: 'N° commande', en: 'Order ID' })]: order.id,
      [t({ ar: 'التاريخ', fr: 'Date', en: 'Date' })]: new Date(order.createdAt).toLocaleString('en-CA'),
      [t({ ar: 'العميل', fr: 'Client', en: 'Customer' })]: order.customer,
      [t({ ar: 'الهاتف', fr: 'Téléphone', en: 'Phone' })]: order.phone,
      [t({ ar: 'الولاية', fr: 'Wilaya', en: 'Wilaya' })]: order.wilaya,
      [t({ ar: 'البلدية', fr: 'Commune', en: 'Commune' })]: order.municipality,
      [t({ ar: 'العنوان', fr: 'Adresse', en: 'Address' })]: order.address,
      [t({ ar: 'المنتجات', fr: 'Produits', en: 'Items' })]: order.items.map((i) => `${i.name} x${i.quantity}`).join(' + '),
      [t({ ar: 'الإجمالي (د.ج)', fr: 'Total (DZD)', en: 'Total (DZD)' })]: Number(order.total) || 0,
      [t({ ar: 'الحالة', fr: 'Statut', en: 'Status' })]: statusConfig[order.status].label[language],
      [t({ ar: 'المصدر', fr: 'Source', en: 'Source' })]: order.source,
      [t({ ar: 'الدفع', fr: 'Paiement', en: 'Payment' })]: getPaymentLabel(order.paymentMethod, language),
      [t({ ar: 'ملاحظات', fr: 'Notes', en: 'Notes' })]: order.note || '',
    }));

    // CSV keeps the export dependency-free: the xlsx package has no fixed
    // release for its known denial-of-service/prototype issues.
    const headers = Object.keys(rows[0]);
    const escapeCell = (value: unknown) => {
      const text = String(value ?? '');
      return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const lines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) =>
        headers.map((header) => escapeCell((row as Record<string, unknown>)[header])).join(',')
      ),
    ];
    // The BOM makes Excel read the Arabic text as UTF-8.
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(t({ ar: 'تم تصدير ملف CSV', fr: 'Fichier CSV exporté', en: 'CSV file exported' }));
  };

  const productOrders = orders.filter((o) => o.source !== 'service-booking');
  const serviceOrders = orders.filter((o) => o.source === 'service-booking');
  const visibleOrders = tab === 'orders' ? orders : tab === 'products' ? productOrders : serviceOrders;
  const stats = getOrderStats(visibleOrders);

  const filteredOrders = filter === 'all'
    ? visibleOrders
    : visibleOrders.filter((o) => o.status === filter);

  const statCards = [
    {
      key: 'total',
      raw: stats.total,
      format: formatCount,
      label: t({ ar: 'الكل', fr: 'Total', en: 'Total' }),
      accent: 'var(--ga-accent)',
      icon: Package,
    },
    {
      key: 'pending',
      raw: stats.pending,
      format: formatCount,
      label: t({ ar: 'جديد', fr: 'Nouveau', en: 'New' }),
      accent: 'var(--ga-accent2)',
      icon: Eye,
    },
    {
      key: 'processing',
      raw: stats.processing,
      format: formatCount,
      label: t({ ar: 'مؤكد - قيد المعالجة', fr: 'Confirmé - En cours', en: 'Confirmed - Processing' }),
      accent: 'var(--ga-accent4)',
      icon: RefreshCw,
    },
    {
      key: 'completed',
      raw: stats.completed,
      format: formatCount,
      label: t({ ar: 'مكتمل', fr: 'Terminé', en: 'Completed' }),
      accent: 'var(--ga-up)',
      icon: DollarSign,
    },
    {
      key: 'revenue',
      raw: stats.revenue,
      format: formatCount,
      label: t({ ar: 'الإيرادات (د.ج)', fr: 'Revenu (DZD)', en: 'Revenue (DZD)' }),
      accent: 'var(--ga-accent3)',
      icon: DollarSign,
    },
  ];

  const navItems: AdminNavItem[] = [
    {
      id: 'dashboard',
      group: 'overview',
      label: t({ ar: 'الإحصائيات', fr: 'Statistiques', en: 'Statistics' }),
      title: t({ ar: 'الإحصائيات', fr: 'Statistiques', en: 'Statistics' }),
      subtitle: t({ ar: 'نظرة شاملة على الأداء والمبيعات', fr: 'Vue globale des performances et des ventes', en: 'A full view of performance and sales' }),
      icon: BarChart3,
    },
    {
      id: 'orders',
      group: 'overview',
      label: t({ ar: 'الطلبات', fr: 'Commandes', en: 'Orders' }),
      title: t({ ar: 'إدارة الطلبات', fr: 'Gestion des commandes', en: 'Order Management' }),
      subtitle: t({ ar: 'استعرض وقم بإدارة طلبات العملاء', fr: 'Consultez et gérez les commandes clients', en: 'View and manage customer orders' }),
      icon: ShoppingBag,
      count: stats.pending,
    },
    {
      id: 'products',
      group: 'overview',
      label: t({ ar: 'طلبات المنتجات', fr: 'Commandes produits', en: 'Product Orders' }),
      title: t({ ar: 'طلبات المنتجات', fr: 'Commandes produits', en: 'Product Orders' }),
      subtitle: t({ ar: 'الطلبات الواردة من منتجات المتجر', fr: 'Commandes passées depuis la boutique', en: 'Orders placed from the storefront' }),
      icon: Package,
    },
    {
      id: 'services',
      group: 'overview',
      label: t({ ar: 'حجوزات الخدمات', fr: 'Réservations services', en: 'Service Bookings' }),
      title: t({ ar: 'حجوزات الخدمات', fr: 'Réservations de services', en: 'Service Bookings' }),
      subtitle: t({ ar: 'حجوزات الخدمات الواردة من الموقع', fr: 'Réservations reçues depuis le site', en: 'Service bookings received from the site' }),
      icon: Wrench,
    },
    {
      id: 'manage-products',
      group: 'store',
      label: t({ ar: 'إدارة المنتجات', fr: 'Gérer produits', en: 'Manage Products' }),
      title: t({ ar: 'إدارة المنتجات', fr: 'Gestion des produits', en: 'Product Management' }),
      subtitle: t({ ar: 'أضف منتجاتك وعدّل الأسعار والمخزون', fr: 'Ajoutez des produits et ajustez prix et stock', en: 'Add products and adjust prices and stock' }),
      icon: Boxes,
    },
    {
      id: 'manage-services',
      group: 'store',
      label: t({ ar: 'إدارة الخدمات', fr: 'Gérer services', en: 'Manage Services' }),
      title: t({ ar: 'إدارة الخدمات', fr: 'Gestion des services', en: 'Service Management' }),
      subtitle: t({ ar: 'أضف الخدمات وعدّل تفاصيلها', fr: 'Ajoutez et modifiez vos services', en: 'Add and edit your services' }),
      icon: Lightbulb,
    },
    {
      id: 'digital-catalog',
      group: 'store',
      label: t({ ar: 'الكتالوج الرقمي', fr: 'Catalogue digital', en: 'Digital Catalogue' }),
      title: t({ ar: 'الكتالوج الرقمي', fr: 'Catalogue digital', en: 'Digital Catalogue' }),
      subtitle: t({ ar: 'إدارة المنتجات والخدمات الرقمية', fr: 'Gérez les produits et services numériques', en: 'Manage digital products and services' }),
      icon: Sparkles,
    },
    {
      id: 'coupons',
      group: 'store',
      label: t({ ar: 'أكواد الخصم', fr: 'Coupons', en: 'Coupons' }),
      title: t({ ar: 'أكواد الخصم', fr: 'Codes promo', en: 'Coupons' }),
      subtitle: t({ ar: 'أنشئ أكواد الخصم وتابع استعمالها', fr: 'Créez des codes promo et suivez leur utilisation', en: 'Create discount codes and track their use' }),
      icon: TicketPercent,
    },
    {
      id: 'customers',
      group: 'store',
      label: t({ ar: 'العملاء', fr: 'Clients', en: 'Customers' }),
      title: t({ ar: 'العملاء', fr: 'Clients', en: 'Customers' }),
      subtitle: t({ ar: 'قائمة العملاء وسجل الطلبات', fr: 'Liste des clients et historique des commandes', en: 'Customer list and order history' }),
      icon: Users,
    },
    {
      id: 'content',
      group: 'content',
      label: t({ ar: 'المحتوى', fr: 'Contenu', en: 'Content' }),
      title: t({ ar: 'إدارة المحتوى', fr: 'Gestion du contenu', en: 'Content Management' }),
      subtitle: t({ ar: 'عدّل نصوص ووسائط الموقع', fr: 'Modifiez les textes et médias du site', en: 'Edit site copy and media' }),
      icon: FileText,
    },
    {
      id: 'reviews',
      group: 'content',
      label: t({ ar: 'التقييمات', fr: 'Avis', en: 'Reviews' }),
      title: t({ ar: 'التقييمات', fr: 'Avis clients', en: 'Reviews' }),
      subtitle: t({ ar: 'راجع تقييمات العملاء واعتمدها', fr: 'Consultez et validez les avis clients', en: 'Review and approve customer reviews' }),
      icon: Star,
    },
    {
      id: 'newsletter',
      group: 'content',
      label: t({ ar: 'النشرة', fr: 'Newsletter', en: 'Newsletter' }),
      title: t({ ar: 'النشرة البريدية', fr: 'Newsletter', en: 'Newsletter' }),
      subtitle: t({ ar: 'إدارة المشتركين والرسائل', fr: 'Gérez les abonnés et les campagnes', en: 'Manage subscribers and campaigns' }),
      icon: Newspaper,
    },
    {
      id: 'messages',
      group: 'content',
      label: t({ ar: 'الرسائل', fr: 'Messages', en: 'Messages' }),
      title: t({ ar: 'الرسائل', fr: 'Messages', en: 'Messages' }),
      subtitle: t({ ar: 'رسائل العملاء الواردة', fr: 'Messages reçus des clients', en: 'Incoming customer messages' }),
      icon: MessageSquareText,
    },
    {
      id: 'auto-confirm',
      group: 'system',
      label: t({ ar: 'التأكيد التلقائي', fr: 'Confirmation auto', en: 'Auto Confirmation' }),
      title: t({ ar: 'التأكيد التلقائي', fr: 'Confirmation automatique', en: 'Auto Confirmation' }),
      subtitle: t({ ar: 'إعدادات تأكيد الطلبات تلقائياً', fr: 'Paramètres de confirmation automatique des commandes', en: 'Automatic order confirmation settings' }),
      icon: PhoneCall,
    },
    {
      id: 'security',
      group: 'system',
      label: t({ ar: 'الأمان', fr: 'Sécurité', en: 'Security' }),
      title: t({ ar: 'الأمان', fr: 'Sécurité', en: 'Security' }),
      subtitle: t({ ar: 'سجل النشاط وصلاحيات الوصول', fr: "Journal d'activité et accès", en: 'Activity log and access controls' }),
      icon: Shield,
    },
    {
      id: 'settings',
      group: 'system',
      label: t({ ar: 'الإعدادات', fr: 'Paramètres', en: 'Settings' }),
      title: t({ ar: 'إعدادات الموقع', fr: 'Paramètres du site', en: 'Site Settings' }),
      subtitle: t({ ar: 'اضبط إعدادات المتجر وطرق التواصل', fr: 'Configurez la boutique et les moyens de contact', en: 'Configure the store and contact details' }),
      icon: Settings,
    },
    {
      id: 'factory',
      group: 'system',
      label: t({ ar: 'مصنع المواقع', fr: 'Usine à sites', en: 'Website Factory' }),
      title: t({ ar: 'مصنع المواقع', fr: 'Usine à sites', en: 'Website Factory' }),
      subtitle: t({ ar: 'أنشئ وأدر قوالب المواقع', fr: 'Créez et gérez les modèles de sites', en: 'Create and manage website templates' }),
      icon: Globe,
    },
    {
      id: 'subscriptions',
      group: 'system',
      label: t({ ar: 'اشتراكات AI', fr: 'Abonnements IA', en: 'AI Subscriptions' }),
      title: t({ ar: 'اشتراكات الذكاء الاصطناعي', fr: 'Abonnements IA', en: 'AI Subscriptions' }),
      subtitle: t({ ar: 'تابع اشتراكات وأدوات الذكاء الاصطناعي', fr: 'Suivez les abonnements et outils IA', en: 'Track AI subscriptions and tools' }),
      icon: Bot,
    },
  ];

  const handleTabChange = (nextId: string) => {
    const next = nextId as AdminTab;
    if (next === 'orders' || next === 'products' || next === 'services') {
      setFilter('all');
    }
    setTab(next);
  };

  const filters: { key: FilterMode; label: Record<string, string> }[] = [
    { key: 'all', label: { ar: 'الكل', fr: 'Tous', en: 'All' } },
    { key: 'new', label: { ar: 'جديد', fr: 'Nouveau', en: 'New' } },
    { key: 'processing', label: { ar: 'مؤكد - قيد المعالجة', fr: 'Confirmé - En cours', en: 'Confirmed - Processing' } },
    { key: 'completed', label: { ar: 'مكتمل', fr: 'Terminé', en: 'Completed' } },
    { key: 'cancelled', label: { ar: 'ملغي', fr: 'Annulé', en: 'Cancelled' } },
  ];

  if (showAdmin && !isAuthenticated) {
    return (
      <section
        id="admin"
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6"
        style={{ backgroundColor: '#efefef' }}
      >
        {/* From Uiverse.io by ilkhoeri - https://uiverse.io/ilkhoeri/rare-treefrog-60
            MIT License, Copyright (c) ilkhoeri (ilkhoeri)
            Adapted to AOS admin login (React). Class names prefixed mk-/aos-monkey-* to avoid collisions. */}
        <style>{`
.aos-monkey-card {
  --p: 32px;
  --h-form: auto;
  --w-form: 380px;
  --input-px: 0.75rem;
  --input-py: 0.65rem;
  --submit-h: 38px;
  --blind-w: 64px;
  --space-y: 0.5rem;
  width: var(--w-form);
  height: var(--h-form);
  max-width: 100%;
  border-radius: 16px;
  background: white;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  flex-direction: column;
  overflow-y: auto;
  padding: var(--p);
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  -webkit-font-smoothing: antialiased;
  -webkit-user-select: none;
  user-select: none;
  font-family: "Trebuchet MS", "Lucida Sans Unicode", "Lucida Grande",
    "Lucida Sans", Arial, sans-serif;
}

.mk-avatar {
  --sz-avatar: 166px;
  order: 0;
  width: var(--sz-avatar);
  min-width: var(--sz-avatar);
  max-width: var(--sz-avatar);
  height: var(--sz-avatar);
  min-height: var(--sz-avatar);
  max-height: var(--sz-avatar);
  border: 1px solid #707070;
  border-radius: 9999px;
  overflow: hidden;
  cursor: pointer;
  z-index: 2;
  perspective: 80px;
  position: relative;
  margin: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  --sz-svg: calc(var(--sz-avatar) - 10px);
}
.mk-avatar svg {
  position: absolute;
  transition:
    transform 0.2s ease-in,
    opacity 0.1s;
  transform-origin: 50% 100%;
  height: var(--sz-svg);
  width: var(--sz-svg);
  pointer-events: none;
}
.mk-avatar svg#mk-monkey {
  z-index: 1;
}
.mk-avatar svg#mk-monkey-hands {
  z-index: 2;
  transform-style: preserve-3d;
  transform: translateY(calc(var(--sz-avatar) / 1.25)) rotateX(-21deg);
}

.mk-avatar::before {
  content: "";
  border-radius: 45%;
  width: calc(var(--sz-svg) / 3.889);
  height: calc(var(--sz-svg) / 5.833);
  border: 0;
  border-bottom: calc(var(--sz-svg) * (4 / 100)) solid #3c302a;
  bottom: 20%;

  position: absolute;
  transition: all 0.2s ease;
  z-index: 3;
}
.mk-blind-check:checked ~ .mk-avatar::before {
  width: calc(var(--sz-svg) * (9 / 100));
  height: 0;
  border-radius: 50%;
  border-bottom: calc(var(--sz-svg) * (10 / 100)) solid #3c302a;
}
.mk-avatar svg#mk-monkey .monkey-eye-r,
.mk-avatar svg#mk-monkey .monkey-eye-l {
  animation: aosMonkeyBlink 10s 1s infinite;
  transition: all 0.2s ease;
}
@keyframes aosMonkeyBlink {
  0%,
  2%,
  4%,
  26%,
  28%,
  71%,
  73%,
  100% {
    ry: 4.5;
    cy: 31.7;
  }
  1%,
  3%,
  27%,
  72% {
    ry: 0.5;
    cy: 30;
  }
}
.mk-blind-check:checked ~ .mk-avatar svg#mk-monkey .monkey-eye-r,
.mk-blind-check:checked ~ .mk-avatar svg#mk-monkey .monkey-eye-l {
  ry: 0.5;
  cy: 30;
}
.mk-blind-check:checked ~ .mk-avatar svg#mk-monkey-hands {
  transform: translate3d(0, 0, 0) rotateX(0deg);
}
.mk-avatar svg#mk-monkey,
.mk-avatar::before,
.mk-avatar svg#mk-monkey .monkey-eye-nose,
.mk-avatar svg#mk-monkey .monkey-eye-r,
.mk-avatar svg#mk-monkey .monkey-eye-l {
  transition: all 0.2s ease;
}
.mk-blind-check:checked ~ .mk-form:focus-within ~ .mk-avatar svg#mk-monkey,
.mk-blind-check:checked ~ .mk-form:focus-within ~ .mk-avatar::before,
.mk-blind-check:checked ~ .mk-form:focus-within ~ .mk-avatar svg#mk-monkey .monkey-eye-nose,
.mk-blind-check:checked ~ .mk-form:focus-within ~ .mk-avatar svg#mk-monkey .monkey-eye-r,
.mk-blind-check:checked ~ .mk-form:focus-within ~ .mk-avatar svg#mk-monkey .monkey-eye-l {
  animation: none;
}
.mk-form:focus-within ~ .mk-avatar svg#mk-monkey {
  animation: aosMonkeySlick 3s ease infinite 1s;
  --center: rotateY(0deg);
  --left: rotateY(-4deg);
  --right: rotateY(4deg);
}
.mk-form:focus-within ~ .mk-avatar::before,
.mk-form:focus-within ~ .mk-avatar svg#mk-monkey .monkey-eye-nose,
.mk-blind-check:not(:checked)
  ~ .mk-form:focus-within
  ~ .mk-avatar
  svg#mk-monkey
  .monkey-eye-r,
.mk-blind-check:not(:checked)
  ~ .mk-form:focus-within
  ~ .mk-avatar
  svg#mk-monkey
  .monkey-eye-l {
  ry: 3;
  cy: 35;
  animation: aosMonkeySlick 3s ease infinite 1s;
  --center: translateX(0);
  --left: translateX(-0.5px);
  --right: translateX(0.5px);
}
@keyframes aosMonkeySlick {
  0%,
  100% {
    transform: var(--center);
  }
  25% {
    transform: var(--left);
  }
  75% {
    transform: var(--right);
  }
}

.aos-monkey-card label.mk-blind-input {
  -webkit-user-select: none;
  user-select: none;
  cursor: pointer;
  z-index: 4;
  position: absolute;
  border: none;
  right: calc(var(--p) + (var(--input-px) / 2));
  bottom: calc(
    var(--p) + var(--submit-h) + var(--space-y) + (var(--input-py) / 1) + 3px
  );
  padding: 4px 0;
  width: var(--blind-w);
  border-radius: 4px;
  background-color: #fff;
  color: #4d4d4d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.aos-monkey-card label.mk-blind-input:before {
  content: "";
  position: absolute;
  left: calc((var(--input-px) / 2) * -1);
  top: 0;
  height: 100%;
  width: 1px;
  background: #8f8f8f;
}
.aos-monkey-card label.mk-blind-input:hover {
  color: #262626;
  background-color: #f2f2f2;
}
.mk-blind-check ~ label.mk-blind-input span.show,
.mk-blind-check:checked ~ label.mk-blind-input span.hide {
  display: none;
}
.mk-blind-check ~ label.mk-blind-input span.hide,
.mk-blind-check:checked ~ label.mk-blind-input span.show {
  display: block;
}

.mk-form {
  order: 1;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  flex-direction: column;
  width: 100%;
}

.mk-form .mk-title {
  width: 100%;
  font-size: 1.5rem;
  font-weight: 600;
  margin-top: 0;
  margin-bottom: 1rem;
  padding-top: 0;
  padding-bottom: 1rem;
  color: rgba(0, 0, 0, 0.7);
  border-bottom: 2px solid rgba(0, 0, 0, 0.3);
}

.mk-form .mk-label-input {
  white-space: nowrap;
  font-size: 1rem;
  margin-top: calc(var(--space-y) / 2);
  color: rgba(0, 0, 0, 0.9);
  font-weight: 600;
  display: inline;
  text-align: left;
  margin-right: auto;
  position: relative;
  z-index: 99;
  -webkit-user-select: none;
  user-select: none;
}

.mk-form .mk-input {
  resize: vertical;
  background: white;
  border: 1px solid #8f8f8f;
  border-radius: 6px;
  outline: none;
  padding: var(--input-py) var(--input-px);
  font-size: 18px;
  width: 100%;
  color: #000000b3;
  margin: var(--space-y) 0;
  transition: all 0.25s ease;
}
.mk-form .mk-input#mk-password-input {
  padding-right: calc(var(--blind-w) + var(--input-px) + 4px);
}
.mk-form .mk-input:focus {
  border: 1px solid #0969da;
  outline: 0;
  box-shadow: 0 0 0 2px #0969da;
}
.mk-form .mk-frg-pss {
  width: 100%;
  display: inline-flex;
  align-items: center;
}
.mk-form .mk-frg-pss a {
  background-color: transparent;
  cursor: pointer;
  text-decoration: underline;
  transition: color 0.25s ease;
  color: #000000b3;
  font-weight: 500;
  float: right;
}
.mk-form .mk-frg-pss a:hover {
  color: #000;
}

.mk-form .mk-submit {
  height: var(--submit-h);
  width: 100%;
  outline: none;
  cursor: pointer;
  background-color: #fff;
  background-image: linear-gradient(
    -180deg,
    rgba(255, 255, 255, 0.09) 0%,
    rgba(17, 17, 17, 0.04) 100%
  );
  border: 1px solid rgba(22, 22, 22, 0.2);
  font-weight: 500;
  letter-spacing: 0.25px;
  color: #000;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 1rem;
  text-align: center;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 0.25rem;
  -webkit-appearance: button;
  appearance: button;
  margin: var(--space-y) 0 0;
}
.mk-form .mk-submit:hover {
  background-image: linear-gradient(
    -180deg,
    rgba(255, 255, 255, 0.18) 0%,
    rgba(17, 17, 17, 0.08) 100%
  );
  border: 1px solid rgba(22, 22, 22, 0.2);
  color: #111;
}

.mk-blind-check:checked ~ .mk-form .mk-input#mk-password-input {

  -webkit-text-security: disc;
}

        `}</style>

        <div className="aos-monkey-card">
          <input
            value=""
            className="mk-blind-check"
            type="checkbox"
            id="mk-blind-input"
            name="blindcheck"
            hidden
            checked={!showPassword}
            onChange={(e) => setShowPassword(!e.target.checked)}
          />

          <label htmlFor="mk-blind-input" className="mk-blind-input">
            <span className="hide">Hide</span>
            <span className="show">Show</span>
          </label>

          <form className="mk-form" onSubmit={handleLogin}>
            <div className="mk-title">{t({ ar: 'دخول الأدمن', fr: 'Connexion admin', en: 'Admin Sign In' })}</div>

            {loginStep === 'credentials' && (
              <>
                <label className="mk-label-input" htmlFor="mk-email-input">{t({ ar: 'البريد الإلكتروني', fr: 'E-mail', en: 'Email' })}</label>
                <input
                  spellCheck={false}
                  className="mk-input"
                  type="text"
                  name="email"
                  id="mk-email-input"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  dir="auto"
                />

                <div className="mk-frg-pss">
                  <label className="mk-label-input" htmlFor="mk-password-input">{t({ ar: 'كلمة المرور', fr: 'Mot de passe', en: 'Password' })}</label>
                  <a href="/login?forgot=1">{t({ ar: 'نسيت كلمة المرور؟', fr: 'Mot de passe oublié ?', en: 'Forgot password?' })}</a>
                </div>
                <input
                  spellCheck={false}
                  className="mk-input"
                  type="text"
                  name="password"
                  id="mk-password-input"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  dir="ltr"
                />
              </>
            )}

            {loginStep === 'code' && (
              <>
                <p style={{ width: '100%', fontSize: 13, color: '#444', margin: '0 0 8px', lineHeight: 1.5 }}>
                  {t({
                    ar: 'أدخل رمز التحقق من 6 أرقام من تطبيق المصادقة أو رمز احتياطي.',
                    fr: "Saisissez le code à 6 chiffres de votre application, ou un code de secours.",
                    en: 'Enter the 6-digit code from your authenticator app, or a backup code.',
                  })}
                </p>
                <label className="mk-label-input" htmlFor="mk-2fa-code">{t({ ar: 'رمز التحقق', fr: 'Code de vérification', en: 'Verification code' })}</label>
                <input
                  spellCheck={false}
                  className="mk-input"
                  type="text"
                  name="twoFactorCode"
                  id="mk-2fa-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="000 000"
                  required
                  autoFocus
                  dir="ltr"
                  style={{ textAlign: 'center', letterSpacing: '0.25em', fontWeight: 700 }}
                />
              </>
            )}

            {loginStep === 'enroll' && setupData && (
              <>
                <p style={{ width: '100%', fontSize: 13, color: '#444', margin: '0 0 8px', lineHeight: 1.5 }}>
                  {t({
                    ar: 'المصادقة الثنائية إلزامية. أضف هذا المفتاح إلى Google Authenticator أو Authy ثم أدخل الرمز الظاهر.',
                    fr: "La double authentification est obligatoire. Ajoutez cette clé à Google Authenticator ou Authy, puis saisissez le code affiché.",
                    en: 'Two-factor authentication is mandatory. Add this key to Google Authenticator or Authy, then enter the displayed code.',
                  })}
                </p>
                <code style={{ display: 'block', width: '100%', borderRadius: 6, border: '1px solid #8f8f8f', background: '#f7f7f7', padding: '10px 12px', fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', color: '#222', wordBreak: 'break-all', marginBottom: 8, textAlign: 'center' }}>
                  {setupData.secret}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(setupData.secret).then(
                      () => toast.success(t({ ar: 'تم نسخ المفتاح', fr: 'Clé copiée', en: 'Key copied' })),
                      () => {}
                    );
                  }}
                  style={{ background: 'none', border: 'none', color: '#0969da', fontWeight: 600, fontSize: 13, cursor: 'pointer', textDecoration: 'underline', marginBottom: 8 }}
                >
                  {t({ ar: 'نسخ المفتاح', fr: 'Copier la clé', en: 'Copy key' })}
                </button>
                <label className="mk-label-input" htmlFor="mk-enroll-code">{t({ ar: 'رمز من التطبيق', fr: "Code de l'application", en: 'App code' })}</label>
                <input
                  spellCheck={false}
                  className="mk-input"
                  type="text"
                  name="enrollCode"
                  id="mk-enroll-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="000000"
                  required
                  autoFocus
                  dir="ltr"
                  style={{ textAlign: 'center', letterSpacing: '0.25em', fontWeight: 700 }}
                />
                <p style={{ width: '100%', fontSize: 12, color: '#666', margin: '4px 0 0', lineHeight: 1.45, textAlign: 'center' }}>
                  {t({
                    ar: 'أدخل الأرقام الستة التي يعرضها التطبيق، وليس مفتاح الإعداد أعلاه.',
                    fr: "Saisissez les 6 chiffres affichés par l'application, et non la clé de configuration ci-dessus.",
                    en: 'Enter the 6 digits shown by the app, not the setup key above.',
                  })}
                </p>
              </>
            )}

            {loginStep === 'backup' && (
              <>
                <p style={{ width: '100%', fontSize: 13, color: '#7a4b00', background: '#fff8e6', border: '1px solid #f0d78a', borderRadius: 6, padding: '10px 12px', margin: '0 0 10px', lineHeight: 1.5, fontWeight: 600 }}>
                  {t({
                    ar: 'احفظ رموز الاسترداد الاحتياطية الآن. لن تُعرض مرة أخرى وكل رمز يعمل مرة واحدة فقط.',
                    fr: "Conservez ces codes de secours maintenant. Ils ne seront plus affichés et chaque code ne fonctionne qu'une fois.",
                    en: 'Save these backup codes now. They will not be shown again, and each code works once.',
                  })}
                </p>
                <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, border: '1px solid #d4d4d4', borderRadius: 6, background: '#fafafa', padding: 12, fontFamily: 'monospace', fontSize: 12, color: '#222', marginBottom: 8 }} dir="ltr">
                  {backupCodes.map((code) => (
                    <span key={code}>{code}</span>
                  ))}
                </div>
              </>
            )}

            {loginError && (
              <p style={{ width: '100%', marginTop: 8, borderRadius: 6, border: '1px solid #f1b3b3', background: '#fff5f5', padding: '10px 12px', fontSize: 13, fontWeight: 600, color: '#b42318', textAlign: 'center' }}>
                {loginError}
              </p>
            )}

            <button className="mk-submit" type="submit" disabled={loginLoading}>
              {loginLoading
                ? t({ ar: 'جارٍ التحقق...', fr: 'Vérification...', en: 'Checking...' })
                : loginStep === 'backup'
                  ? t({ ar: 'لقد حفظت الرموز - متابعة', fr: 'Codes enregistrés - continuer', en: 'I saved the codes - continue' })
                  : loginStep === 'enroll'
                    ? t({ ar: 'تفعيل ومتابعة', fr: 'Activer et continuer', en: 'Enable and continue' })
                    : loginStep === 'code'
                      ? t({ ar: 'تحقق', fr: 'Vérifier', en: 'Verify' })
                      : t({ ar: 'دخول', fr: 'Connexion', en: 'Sign In' })}
            </button>

            {loginStep !== 'credentials' && loginStep !== 'backup' && (
              <button
                type="button"
                onClick={resetLoginFlow}
                style={{ marginTop: 10, background: 'none', border: 'none', color: '#444', fontWeight: 600, fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}
              >
                {t({ ar: 'العودة لتسجيل الدخول', fr: 'Retour à la connexion', en: 'Back to sign in' })}
              </button>
            )}
          </form>

          <label htmlFor="mk-blind-input" className="mk-avatar" aria-hidden={loginStep !== 'credentials'}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="35"
              height="35"
              viewBox="0 0 64 64"
              id="mk-monkey"
            >
              <ellipse cx="53.7" cy="33" rx="8.3" ry="8.2" fill="#89664c"></ellipse>
              <ellipse cx="53.7" cy="33" rx="5.4" ry="5.4" fill="#ffc5d3"></ellipse>
              <ellipse cx="10.2" cy="33" rx="8.2" ry="8.2" fill="#89664c"></ellipse>
              <ellipse cx="10.2" cy="33" rx="5.4" ry="5.4" fill="#ffc5d3"></ellipse>
              <g fill="#89664c">
                <path
                  d="m43.4 10.8c1.1-.6 1.9-.9 1.9-.9-3.2-1.1-6-1.8-8.5-2.1 1.3-1 2.1-1.3 2.1-1.3-20.4-2.9-30.1 9-30.1 19.5h46.4c-.7-7.4-4.8-12.4-11.8-15.2"
                ></path>
                <path
                  d="m55.3 27.6c0-9.7-10.4-17.6-23.3-17.6s-23.3 7.9-23.3 17.6c0 2.3.6 4.4 1.6 6.4-1 2-1.6 4.2-1.6 6.4 0 9.7 10.4 17.6 23.3 17.6s23.3-7.9 23.3-17.6c0-2.3-.6-4.4-1.6-6.4 1-2 1.6-4.2 1.6-6.4"
                ></path>
              </g>
              <path
                d="m52 28.2c0-16.9-20-6.1-20-6.1s-20-10.8-20 6.1c0 4.7 2.9 9 7.5 11.7-1.3 1.7-2.1 3.6-2.1 5.7 0 6.1 6.6 11 14.7 11s14.7-4.9 14.7-11c0-2.1-.8-4-2.1-5.7 4.4-2.7 7.3-7 7.3-11.7"
                fill="#e0ac7e"
              ></path>
              <g fill="#3b302a" className="monkey-eye-nose">
                <path
                  d="m35.1 38.7c0 1.1-.4 2.1-1 2.1-.6 0-1-.9-1-2.1 0-1.1.4-2.1 1-2.1.6.1 1 1 1 2.1"
                ></path>
                <path
                  d="m30.9 38.7c0 1.1-.4 2.1-1 2.1-.6 0-1-.9-1-2.1 0-1.1.4-2.1 1-2.1.5.1 1 1 1 2.1"
                ></path>
                <ellipse
                  cx="40.7"
                  cy="31.7"
                  rx="3.5"
                  ry="4.5"
                  className="monkey-eye-r"
                ></ellipse>
                <ellipse
                  cx="23.3"
                  cy="31.7"
                  rx="3.5"
                  ry="4.5"
                  className="monkey-eye-l"
                ></ellipse>
              </g>
            </svg>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="35"
              height="35"
              viewBox="0 0 64 64"
              id="mk-monkey-hands"
            >
              <path
                fill="#89664C"
                d="M9.4,32.5L2.1,61.9H14c-1.6-7.7,4-21,4-21L9.4,32.5z"
              ></path>
              <path
                fill="#FFD6BB"
                d="M15.8,24.8c0,0,4.9-4.5,9.5-3.9c2.3,0.3-7.1,7.6-7.1,7.6s9.7-8.2,11.7-5.6c1.8,2.3-8.9,9.8-8.9,9.8
	s10-8.1,9.6-4.6c-0.3,3.8-7.9,12.8-12.5,13.8C11.5,43.2,6.3,39,9.8,24.4C11.6,17,13.3,25.2,15.8,24.8"
              ></path>
              <path
                fill="#89664C"
                d="M54.8,32.5l7.3,29.4H50.2c1.6-7.7-4-21-4-21L54.8,32.5z"
              ></path>
              <path
                fill="#FFD6BB"
                d="M48.4,24.8c0,0-4.9-4.5-9.5-3.9c-2.3,0.3,7.1,7.6,7.1,7.6s-9.7-8.2-11.7-5.6c-1.8,2.3,8.9,9.8,8.9,9.8
	s-10-8.1-9.7-4.6c0.4,3.8,8,12.8,12.6,13.8c6.6,1.3,11.8-2.9,8.3-17.5C52.6,17,50.9,25.2,48.4,24.8"
              ></path>
            </svg>
          </label>
        </div>
      </section>
    );
  }
  return (
    <section id="admin" className="ag-root">
      <AdminGlassShell
        activeTab={tab}
        onTabChange={handleTabChange}
        items={navItems}
        userName={user?.name || t({ ar: "المدير", fr: "Administrateur", en: "Administrator" })}
        userRole={user?.role || t({ ar: "مسؤول", fr: "Admin", en: "Admin" })}
        avatar={user?.avatar}
        onLogout={handleLogout}
        syncStatus={syncStatus}
        lastSyncTime={lastSyncTime}
        onExport={exportOrdersCsv}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        onClear={handleClear}
      >
        <div className="ag-stats">
          {statCards.map((card) => (
            <GlassStat
              key={card.key}
              icon={card.icon}
              accent={card.accent}
              value={card.raw}
              format={card.format}
              label={card.label}
            />
          ))}
        </div>

        <div className="ag-pane ag-content-pane" key={tab}>
        {/* Manage Products */}
        <Suspense fallback={<TabLoading />}>
        {tab === 'manage-products' ? (
          <ManageProductsTab
            products={manageProducts}
            onUpdate={() => {
              setManageProducts(getStoredProducts([]));
            }}
          />
        ) : tab === 'manage-services' ? (
          <ManageServicesTab
            services={manageServices}
            onUpdate={() => {
              setManageServices(getStoredServices(defaultServices));
            }}
          />
        ) : tab === 'digital-catalog' ? (
          <DigitalCatalogTab />
        ) : tab === 'dashboard' ? (
          <>
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <Wrench className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{t({ ar: 'وضع الصيانة', fr: 'Mode maintenance', en: 'Maintenance Mode' })}</p>
                    <p className="text-[10px] text-white/40">{t({ ar: 'منع الوصول العام', fr: 'Empêcher l\'accès public', en: 'Prevent public access' })}</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    const next = !isMaintenanceMode();
                    const synced = await setMaintenanceMode(next);
                    if (synced) {
                      toast.success(t({ ar: 'تم حفظ وضع الصيانة للجميع', fr: 'Mode maintenance enregistré pour tous', en: 'Maintenance mode saved for everyone' }));
                    } else {
                      toast.error(t({ ar: 'تعذر حفظ الحالة على السيرفر — لن يراها الزوار', fr: 'Échec de sauvegarde serveur — invisible pour les visiteurs', en: 'Failed to save to server — visitors will not see it' }));
                    }
                  }}
                  className={`relative w-12 h-6 rounded-full transition-all cursor-pointer ${isMaintenanceMode() ? 'bg-amber-500' : 'bg-slate-700'}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-all ${isMaintenanceMode() ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-white/40">{t({ ar: 'رسالة الصيانة (اختياري)', fr: 'Message de maintenance (optionnel)', en: 'Maintenance message (optional)' })}</p>
                <div className="flex gap-2">
                  {(['ar', 'fr', 'en'] as const).map(lang => {
                    const msg = getMaintenanceMessage();
                    return (
                      <input
                        key={lang}
                        value={(msg as any)[lang] || ''}
                        onChange={(e) => {
                          const current = getMaintenanceMessage();
                          setMaintenanceMessage({ ...current, [lang]: e.target.value });
                        }}
                        placeholder={lang === 'ar' ? 'عربي' : lang === 'fr' ? 'Français' : 'English'}
                        className="flex-1 rounded-lg bg-slate-800 border border-white/10 px-3 py-2 text-xs text-white placeholder-white/20 outline-none focus:border-amber-500/50 transition-all"
                      />
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <button onClick={() => setTab('manage-products')}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4 hover:bg-slate-800/80 transition-all text-white text-left">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Package className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold">{t({ ar: 'إضافة منتج', fr: 'Ajouter produit', en: 'Add Product' })}</p>
                  <p className="text-[10px] text-white/40">{t({ ar: 'منتج جديد', fr: 'Nouveau produit', en: 'New product' })}</p>
                </div>
              </button>
              <button onClick={() => setTab('manage-services')}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4 hover:bg-slate-800/80 transition-all text-white text-left">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-bold">{t({ ar: 'إدارة الخدمات', fr: 'Gérer services', en: 'Manage Services' })}</p>
                  <p className="text-[10px] text-white/40">{t({ ar: 'تعديل الخدمات', fr: 'Modifier services', en: 'Edit services' })}</p>
                </div>
              </button>
              <button onClick={() => setTab('coupons')}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4 hover:bg-slate-800/80 transition-all text-white text-left">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-bold">{t({ ar: 'كود خصم', fr: 'Code promo', en: 'Add Coupon' })}</p>
                  <p className="text-[10px] text-white/40">{t({ ar: 'خصم جديد', fr: 'Nouveau code', en: 'New coupon' })}</p>
                </div>
              </button>
              <button onClick={handleRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4 hover:bg-slate-800/80 transition-all text-white text-left disabled:cursor-not-allowed disabled:opacity-60">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                  <RefreshCw className={`w-5 h-5 text-rose-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                </div>
                <div>
                  <p className="text-sm font-bold">{t({ ar: 'تحديث', fr: 'Actualiser', en: 'Refresh' })}</p>
                  <p className="text-[10px] text-white/40">{t({ ar: 'تحديث الطلبات الجديدة', fr: 'Actualiser les nouvelles commandes', en: 'Refresh new orders' })}</p>
                </div>
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
              <AdminDashboard />
              <LiveFeed />
            </div>
          </>
        ) : tab === 'customers' ? (
          <CustomersTab />
        ) : tab === 'coupons' ? (
          <CouponsTab />
        ) : tab === 'content' ? (
          <ManageContentTab />
        ) : tab === 'settings' ? (
          <SiteSettingsTab />
        ) : tab === 'auto-confirm' ? (
          <AutoConfirmTab />
        ) : tab === 'reviews' ? (
          <ReviewsTab />
        ) : tab === 'newsletter' ? (
          <NewsletterTab />
        ) : tab === 'messages' ? (
          <MessagesTab />
        ) : tab === 'security' ? (
          <SecurityTab />
        ) : tab === 'factory' ? (
          <SiteFactoryTab />
        ) : tab === 'subscriptions' ? (
          <SubscriptionAdmin />
        ) : (
        /* Orders */
        filteredOrders.length === 0 ? (
          <div className="rounded-[32px] border border-white/10 bg-slate-900/80 p-16 text-center">
            <Package className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-xl text-muted-foreground">
              {tab === 'services'
                  ? t({ ar: 'لا توجد حجوزات خدمات حالياً.', fr: 'Aucune réservation de service pour le moment.', en: 'No service bookings yet.' })
                  : filter === 'all'
                  ? t({ ar: 'لا توجد طلبات حالياً.', fr: 'Aucune commande pour le moment.', en: 'No orders yet.' })
                  : t({ ar: 'لا توجد طلبات بهذه الحالة.', fr: 'Aucune commande dans cet état.', en: 'No orders with this status.' })}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {filteredOrders.map((order) => (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`rounded-[32px] border p-6 shadow-lg transition-all ${
                    order.status === 'new'
                      ? 'border-blue-500/30 bg-slate-900/90'
                      : 'border-white/10 bg-slate-900/80'
                  }`}
                >
                  {/* Order Header */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig[order.status].color}`}>
                          <span>{statusConfig[order.status].icon}</span>
                          {statusConfig[order.status].label[language]}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleString(language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US')}
                        </span>
                        <span className="text-xs text-slate-500">
                          #{order.id.slice(0, 6)}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold mt-2">{order.customer}</h3>
                      <p className="text-sm text-muted-foreground">
                        {order.source === 'form'
                          ? t({ ar: 'طلب عبر نموذج السلة', fr: 'Commande via formulaire', en: 'Order via checkout form' })
                          : order.source === 'service-booking'
                          ? t({ ar: 'حجز خدمة مكتبية', fr: 'Réservation service', en: 'Office service booking' })
                          : t({ ar: 'طلب سريع من صفحة المنتج', fr: 'Commande rapide produit', en: 'Quick product order' })}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">
                          {t({ ar: 'المجموع', fr: 'Total', en: 'Total' })}
                        </p>
                        <p className="text-2xl font-bold text-primary">{(Number(order.total) || 0).toLocaleString()} د.ج</p>
                      </div>

                      {/* WhatsApp confirmation with the product/service image */}
                      <button
                        onClick={() => confirmByWhatsApp(order.id)}
                        title={t({ ar: 'إرسال تأكيد واتساب مع صورة المنتج', fr: 'Envoyer la confirmation WhatsApp avec la photo', en: 'Send WhatsApp confirmation with the image' })}
                        className="p-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/25 text-emerald-300 transition-all"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>

                      {/* Status Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() => setOpenDropdown(openDropdown === order.id ? null : order.id)}
                          className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all border border-white/10"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        {openDropdown === order.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                            <div className="absolute right-0 top-full mt-2 z-20 w-48 rounded-xl bg-slate-800 border border-white/10 shadow-2xl overflow-hidden">
                              {(Object.entries(statusConfig) as [OrderStatus, typeof statusConfig[OrderStatus]][]).map(([key, cfg]) => (
                                <button
                                  key={key}
                                  onClick={() => handleStatusChange(order.id, key)}
                                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-all hover:bg-slate-700 ${
                                    order.status === key ? 'bg-slate-700/50' : ''
                                  }`}
                                >
                                  <span className={`w-2 h-2 rounded-full ${
                                    key === 'new' ? 'bg-blue-400' :
                                    key === 'processing' ? 'bg-amber-400' :
                                    key === 'completed' ? 'bg-emerald-400' : 'bg-red-400'
                                  }`} />
                                  {cfg.label[language]}
                                  {order.status === key && (
                                    <span className="ml-auto text-xs text-muted-foreground">✓</span>
                                  )}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Invoice */}
                      <button
                        onClick={async () => {
                          try {
                            // Loaded on demand: jsPDF + html2canvas must not be
                            // part of the admin (or public) initial download.
                            const { generateInvoice } = await import('./InvoicePDF');
                            await generateInvoice(order, language);
                          } catch (err) {
                            if (import.meta.env.DEV) console.error('Invoice generation failed:', err);
                            toast.error(t({ ar: 'فشل تحميل الفاتورة', fr: 'Échec du téléchargement', en: 'Failed to download invoice' }));
                          }
                        }}
                        className="p-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 transition-all border border-emerald-500/20"
                        title={t({ ar: 'تحميل الفاتورة', fr: 'Télécharger la facture', en: 'Download Invoice' })}
                      >
                        <FileText className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-all border border-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* Expand/Collapse */}
                      <button
                        onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                        className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all border border-white/10"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${expandedId === order.id ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedId === order.id && (
                    <div className="overflow-hidden mt-6 pt-6 border-t border-white/10">
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-2xl bg-slate-800/50 p-4">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <Phone className="w-4 h-4" />
                                {t({ ar: 'الهاتف', fr: 'Téléphone', en: 'Phone' })}
                              </div>
                              <p className="font-medium">{order.phone}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-3 mb-2">
                                <Mail className="w-4 h-4" />
                                {t({ ar: 'البريد الإلكتروني', fr: 'E-mail', en: 'Email' })}
                              </div>
                              <p className="font-medium">{order.email || '-'}</p>
                            </div>
                            <div className="rounded-2xl bg-slate-800/50 p-4">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <MapPin className="w-4 h-4" />
                                {t({ ar: 'الولاية', fr: 'Wilaya', en: 'Wilaya' })}
                              </div>
                              <p className="font-medium">{order.wilaya}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-3 mb-2">
                                <MapPin className="w-4 h-4" />
                                {t({ ar: 'البلدية', fr: 'Commune', en: 'Municipality' })}
                              </div>
                              <p className="font-medium">{order.municipality}</p>
                            </div>
                          </div>

                          <div className="mt-4 rounded-2xl bg-slate-800/50 p-4">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                              <MapPin className="w-4 h-4" />
                              {t({ ar: 'العنوان الكامل', fr: 'Adresse complète', en: 'Full address' })}
                            </div>
                            <p className="font-medium">{order.address}</p>
                          </div>

                          {order.note && (
                            <div className="mt-4 rounded-2xl bg-slate-800/50 p-4">
                              <p className="text-sm text-muted-foreground mb-2">
                                {t({ ar: 'ملاحظات العميل', fr: 'Notes client', en: 'Customer notes' })}
                              </p>
                              <p className="font-medium">{order.note}</p>
                            </div>
                          )}

                          <div className="mt-4 rounded-2xl bg-slate-800/50 p-4">
                            <p className="text-sm text-muted-foreground mb-3">
                              {t({ ar: 'المنتجات', fr: 'Produits', en: 'Items' })}
                            </p>
                            <div className="space-y-2">
                              {Array.isArray(order.items) ? order.items.map((item, index) => {
                                const price = Number(item.price) || 0;
                                const total = Number(item.total) || 0;
                                return (
                                <div
                                  key={index}
                                  className="flex items-center justify-between rounded-xl bg-slate-900/50 px-4 py-3"
                                >
                                  <div>
                                    <p className="font-medium">{item.name || ''}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {item.quantity || 0} × {price.toLocaleString()} د.ج
                                    </p>
                                  </div>
                                  <p className="font-semibold">{total.toLocaleString()} د.ج</p>
                                </div>
                              )}) : (
                                <p className="text-sm text-muted-foreground">{t({ ar: 'لا توجد منتجات', fr: 'Aucun produit', en: 'No items' })}</p>
                              )}
                            </div>
                          </div>

                          {/* Contact actions */}
                          <div className="mt-4 flex gap-3">
                            <a
                              href={`tel:${order.phone}`}
                              className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 text-emerald-400 px-5 py-2.5 text-sm font-semibold hover:bg-emerald-500/30 transition-all"
                            >
                              <Phone className="w-4 h-4" />
                              {t({ ar: 'اتصال', fr: 'Appeler', en: 'Call' })}
                            </a>
                            <a
                              href={`https://wa.me/${order.phone.startsWith('+') ? order.phone : '213' + order.phone.slice(order.phone.startsWith('0') ? 1 : 0)}?text=${encodeURIComponent(t({ ar: `مرحباً، بخصوص طلبك من ${brand.name}`, fr: `Bonjour, concerne votre commande chez ${brand.name}`, en: `Hello, regarding your order from ${brand.name}` }))}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 text-emerald-400 px-5 py-2.5 text-sm font-semibold hover:bg-emerald-500/30 transition-all"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                              WhatsApp
                            </a>
                          </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )
      )}
        </Suspense>
        </div>
      </AdminGlassShell>
    </section>
  );
}




