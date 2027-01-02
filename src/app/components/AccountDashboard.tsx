import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { api, type SubscriptionMe, setAccessToken, setStoredUser, clearSessionMarker } from '../utils/api';
import { getOrders } from '../utils/orderStorage';
import {
  Package, MapPin, Gift, LogOut, ChevronRight, Clock, CheckCircle, XCircle, Truck, Lock,
  Crown, CalendarClock, ArrowUpRight, User as UserIcon, Shield, Trash2, KeyRound, Save,
  Plus, Pencil, AlertTriangle, Loader2,
} from 'lucide-react';

const statusIcons: Record<string, any> = {
  new: Clock, processing: Truck, completed: CheckCircle, cancelled: XCircle,
};

const statusColors: Record<string, string> = {
  new: 'text-primary bg-primary/10',
  processing: 'text-primary bg-primary/10',
  completed: 'text-primary bg-primary/10',
  cancelled: 'text-red-600 bg-red-500/10 dark:text-red-400',
};

function formatSubscriptionDate(value: string | null, language: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(
    language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric' },
  );
}

function subscriptionDaysLeft(value: string | null): number | null {
  if (!value) return null;
  const end = new Date(value).getTime();
  if (Number.isNaN(end)) return null;
  return Math.max(0, Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000)));
}

type AddressForm = {
  label: string;
  fullName: string;
  phone: string;
  wilaya: string;
  municipality: string;
  address: string;
  isDefault: boolean;
};

const emptyAddress: AddressForm = {
  label: '', fullName: '', phone: '', wilaya: '', municipality: '', address: '', isDefault: false,
};

export function AccountDashboard({ onSignIn }: { onSignIn?: () => void } = {}) {
  const { t, language } = useLanguage();
  const { user, logout, refreshAuth } = useAuth();
  const [tab, setTab] = useState<'overview' | 'orders' | 'addresses' | 'security'>('overview');
  const [orders, setOrders] = useState<any[]>([]);
  const [loyalty, setLoyalty] = useState<any>(null);
  const [subscription, setSubscription] = useState<SubscriptionMe['subscription']>(null);
  const [subscriptionLoaded, setSubscriptionLoaded] = useState(false);

  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [addresses, setAddresses] = useState<any[]>([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressEditing, setAddressEditing] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<AddressForm>(emptyAddress);
  const [addressSaving, setAddressSaving] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deleteSaving, setDeleteSaving] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name || '');
    setProfilePhone(user.phone || '');
  }, [user?.name, user?.phone]);

  useEffect(() => {
    if (!user) return;
    api.orders.list({ email: user.email })
      .then(all => setOrders(all))
      .catch(() => setOrders(getOrders().filter(o => o.email === user.email)));
    if (user.phone) api.loyalty.get(user.phone).then(setLoyalty).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!user) {
      setSubscription(null);
      setSubscriptionLoaded(false);
      return;
    }
    let active = true;
    api.subscription.me()
      .then((data) => { if (active) setSubscription(data.subscription); })
      .catch(() => {})
      .finally(() => { if (active) setSubscriptionLoaded(true); });
    return () => { active = false; };
  }, [user]);

  const loadAddresses = async () => {
    setAddressLoading(true);
    try {
      const res = await api.auth.addresses.list();
      setAddresses(res.addresses || []);
    } catch {
      setAddresses([]);
    } finally {
      setAddressLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadAddresses();
  }, [user?.id]);

  const subscriptionActive = Boolean(subscription?.active);
  const subscriptionDays = subscription ? subscriptionDaysLeft(subscription.endsAt) : null;

  if (!user) {
    return (
      <section className="py-20 min-h-screen bg-background" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div className="max-w-md mx-auto px-4">
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <div className="w-16 h-16 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground mb-3">
              {t({ ar: 'سجّل الدخول إلى حسابك', fr: 'Connectez-vous à votre compte', en: 'Sign in to your account' })}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground mb-6">
              {t({
                ar: 'سجّل الدخول لتتابع طلباتك وتجمع نقاط الولاء وتدير حسابك.',
                fr: 'Connectez-vous pour suivre vos commandes, cumuler des points et gérer votre compte.',
                en: 'Sign in to track your orders, collect loyalty points, and manage your account.',
              })}
            </p>
            {onSignIn ? (
              <button type="button" onClick={onSignIn} className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
                {t({ ar: 'تسجيل الدخول أو إنشاء حساب', fr: 'Se connecter ou créer un compte', en: 'Sign in or create an account' })}
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <a href="#account" className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors">
                {t({ ar: 'تسجيل الدخول أو إنشاء حساب', fr: 'Se connecter ou créer un compte', en: 'Sign in or create an account' })}
                <ChevronRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  const tabs = [
    { id: 'overview', label: t({ ar: 'نظرة عامة', fr: 'Aperçu', en: 'Overview' }), icon: UserIcon },
    { id: 'orders', label: t({ ar: 'طلباتي', fr: 'Mes commandes', en: 'My Orders' }), icon: Package },
    { id: 'addresses', label: t({ ar: 'عناويني', fr: 'Mes adresses', en: 'My Addresses' }), icon: MapPin },
    { id: 'security', label: t({ ar: 'الأمان', fr: 'Sécurité', en: 'Security' }), icon: Shield },
  ];

  const saveProfile = async () => {
    setProfileSaving(true);
    setProfileMsg('');
    try {
      const res = await api.auth.updateProfile({ name: profileName, phone: profilePhone });
      setStoredUser({ ...user, name: res.user.name, phone: res.user.phone });
      await refreshAuth();
      setProfileMsg(t({ ar: 'تم حفظ التغييرات.', fr: 'Modifications enregistrées.', en: 'Changes saved.' }));
    } catch (e: any) {
      setProfileMsg(e?.message || t({ ar: 'فشل الحفظ.', fr: 'Échec de l’enregistrement.', en: 'Save failed.' }));
    } finally {
      setProfileSaving(false);
    }
  };

  const startEditAddress = (addr?: any) => {
    if (addr) {
      setAddressEditing(addr.id);
      setAddressForm({
        label: addr.label || '',
        fullName: addr.fullName || '',
        phone: addr.phone || '',
        wilaya: addr.wilaya || '',
        municipality: addr.municipality || '',
        address: addr.address || '',
        isDefault: Boolean(addr.isDefault),
      });
    } else {
      setAddressEditing(null);
      setAddressForm({ ...emptyAddress, fullName: user.name || '', phone: user.phone || '' });
    }
    setShowAddressForm(true);
  };

  const saveAddress = async () => {
    setAddressSaving(true);
    try {
      if (addressEditing) {
        await api.auth.addresses.update(addressEditing, addressForm);
      } else {
        await api.auth.addresses.create(addressForm);
      }
      setShowAddressForm(false);
      setAddressEditing(null);
      setAddressForm(emptyAddress);
      await loadAddresses();
    } catch (e: any) {
      alert(e?.message || 'Error');
    } finally {
      setAddressSaving(false);
    }
  };

  const removeAddress = async (id: string) => {
    if (!confirm(t({ ar: 'حذف هذا العنوان؟', fr: 'Supprimer cette adresse ?', en: 'Delete this address?' }))) return;
    try {
      await api.auth.addresses.remove(id);
      await loadAddresses();
    } catch (e: any) {
      alert(e?.message || 'Error');
    }
  };

  const makeDefaultAddress = async (id: string) => {
    try {
      await api.auth.addresses.setDefault(id);
      await loadAddresses();
    } catch {}
  };

  const submitPassword = async () => {
    setPasswordMsg(null);
    if (newPassword.length < 12) {
      setPasswordMsg({ type: 'err', text: t({ ar: 'كلمة المرور الجديدة يجب أن تكون 12 حرفاً على الأقل.', fr: 'Le nouveau mot de passe doit contenir au moins 12 caractères.', en: 'New password must be at least 12 characters.' }) });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'err', text: t({ ar: 'تأكيد كلمة المرور غير مطابق.', fr: 'La confirmation ne correspond pas.', en: 'Password confirmation does not match.' }) });
      return;
    }
    setPasswordSaving(true);
    try {
      const res = await api.auth.changePassword({ currentPassword, newPassword });
      if (res?.accessToken) setAccessToken(res.accessToken);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({ type: 'ok', text: t({ ar: 'تم تغيير كلمة المرور. تم تسجيل خروج الأجهزة الأخرى.', fr: 'Mot de passe changé. Les autres appareils ont été déconnectés.', en: 'Password changed. Other devices were signed out.' }) });
    } catch (e: any) {
      setPasswordMsg({ type: 'err', text: e?.message || t({ ar: 'فشل تغيير كلمة المرور.', fr: 'Échec du changement.', en: 'Password change failed.' }) });
    } finally {
      setPasswordSaving(false);
    }
  };

  const submitLogoutAll = async () => {
    if (!confirm(t({ ar: 'تسجيل الخروج من كل الأجهزة؟', fr: 'Se déconnecter de tous les appareils ?', en: 'Sign out from all devices?' }))) return;
    try {
      await api.auth.logoutAll();
    } catch {}
    setAccessToken(null);
    setStoredUser(null);
    clearSessionMarker();
    window.location.reload();
  };

  const submitDeleteAccount = async () => {
    setDeleteMsg('');
    if (deleteConfirm !== 'DELETE') {
      setDeleteMsg(t({ ar: 'اكتب DELETE للتأكيد.', fr: 'Tapez DELETE pour confirmer.', en: 'Type DELETE to confirm.' }));
      return;
    }
    if (!deletePassword) {
      setDeleteMsg(t({ ar: 'أدخل كلمة المرور.', fr: 'Entrez le mot de passe.', en: 'Enter your password.' }));
      return;
    }
    const ok = confirm(t({
      ar: 'سيتم حذف حسابك نهائياً. لا يمكن التراجع. هل أنت متأكد؟',
      fr: 'Votre compte sera supprimé définitivement. Cette action est irréversible. Continuer ?',
      en: 'Your account will be permanently deleted. This cannot be undone. Continue?',
    }));
    if (!ok) return;

    setDeleteSaving(true);
    try {
      await api.auth.deleteAccount({ password: deletePassword, confirmation: deleteConfirm });
      setAccessToken(null);
      setStoredUser(null);
      clearSessionMarker();
      window.location.href = '/';
    } catch (e: any) {
      setDeleteMsg(e?.message || t({ ar: 'فشل حذف الحساب.', fr: 'Échec de la suppression.', en: 'Account deletion failed.' }));
    } finally {
      setDeleteSaving(false);
    }
  };

  return (
    <section className="py-16 min-h-screen bg-background" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">{t({ ar: 'مرحباً', fr: 'Bonjour', en: 'Hello' })} {user.name}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <button onClick={logout} className="flex items-center gap-2 rounded-lg bg-red-500/10 text-red-400 px-5 py-2.5 text-sm font-semibold hover:bg-red-500/20 transition border border-red-500/20">
            <LogOut className="w-4 h-4" /> {t({ ar: 'تسجيل خروج', fr: 'Déconnexion', en: 'Logout' })}
          </button>
        </div>

        <div className="flex gap-2 mb-8 overflow-x-auto">
          {tabs.map(tabItem => {
            const Icon = tabItem.icon;
            return (
              <button key={tabItem.id} onClick={() => setTab(tabItem.id as any)}
                className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors border whitespace-nowrap ${tab === tabItem.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-foreground/70 border-border hover:bg-muted/80'}`}>
                <Icon className="w-4 h-4" /> {tabItem.label}
              </button>
            );
          })}
        </div>

        {tab === 'overview' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><UserIcon className="w-5 h-5" /></div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{t({ ar: 'المعلومات الشخصية', fr: 'Informations personnelles', en: 'Personal information' })}</h2>
                  <p className="text-xs text-muted-foreground">{t({ ar: 'عدّل اسمك ورقم هاتفك.', fr: 'Modifiez votre nom et téléphone.', en: 'Edit your name and phone.' })}</p>
                </div>
              </div>
              <div className="space-y-4">
                <label className="block">
                  <span className="text-sm text-foreground/80 mb-1.5 block">{t({ ar: 'الاسم', fr: 'Nom', en: 'Name' })}</span>
                  <input value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                </label>
                <label className="block">
                  <span className="text-sm text-foreground/80 mb-1.5 block">{t({ ar: 'الهاتف', fr: 'Téléphone', en: 'Phone' })}</span>
                  <input value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                </label>
                <label className="block">
                  <span className="text-sm text-foreground/80 mb-1.5 block">{t({ ar: 'البريد الإلكتروني', fr: 'Email', en: 'Email' })}</span>
                  <input value={user.email} disabled className="w-full rounded-lg border border-border bg-muted px-4 py-2.5 text-sm text-muted-foreground" />
                </label>
                <div className="flex items-center gap-3 flex-wrap">
                  <button onClick={saveProfile} disabled={profileSaving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                    {profileSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {t({ ar: 'حفظ', fr: 'Enregistrer', en: 'Save' })}
                  </button>
                  {profileMsg && <span className="text-sm text-muted-foreground">{profileMsg}</span>}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Gift className="w-5 h-5" /></div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">{t({ ar: 'نقاط الولاء', fr: 'Points fidélité', en: 'Loyalty points' })}</h2>
                    <p className="text-xs text-muted-foreground">{t({ ar: 'كل 100 د.ج = نقطة واحدة', fr: '100 DZD = 1 point', en: '100 DZD = 1 point' })}</p>
                  </div>
                </div>
                <p className="text-4xl font-semibold text-foreground">{loyalty?.points || 0}</p>
              </div>

              {subscriptionLoaded && (
                subscriptionActive && subscription ? (
                  <div className="rounded-xl border border-border bg-card p-6">
                    <div className="flex items-start gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><Crown className="h-6 w-6" /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-primary">{t({ ar: 'اشتراك AI نشط', fr: 'Abonnement IA actif', en: 'AI subscription active' })}</p>
                        <p className="mt-1 text-lg font-semibold text-foreground">{t(subscription.planName)}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />
                            {subscription.endsAt ? t({ ar: `ينتهي في ${formatSubscriptionDate(subscription.endsAt, language)}`, fr: `Se termine le ${formatSubscriptionDate(subscription.endsAt, language)}`, en: `Ends on ${formatSubscriptionDate(subscription.endsAt, language)}` }) : t({ ar: 'اشتراك دائم', fr: 'Abonnement permanent', en: 'Lifetime subscription' })}
                          </span>
                          {subscriptionDays !== null && <span className="rounded-lg bg-primary/10 px-2 py-0.5 font-semibold text-primary">{t({ ar: `${subscriptionDays} يوم متبقٍ`, fr: `${subscriptionDays} jours restants`, en: `${subscriptionDays} days left` })}</span>}
                        </p>
                        <div className="flex gap-2 mt-4 flex-wrap">
                          <a href="/ai-tools" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary/90">{t({ ar: 'استخدم الأدوات', fr: 'Utiliser les outils', en: 'Use the tools' })}<ArrowUpRight className="h-4 w-4" /></a>
                          <a href="/subscription" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted">{t({ ar: 'إدارة الاشتراك', fr: 'Gérer', en: 'Manage' })}</a>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-border bg-card p-6">
                    <div className="flex items-start gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Crown className="h-6 w-6" /></span>
                      <div>
                        <p className="text-lg font-semibold text-foreground">{t({ ar: 'أدوات الذكاء الاصطناعي', fr: 'Outils IA', en: 'AI tools' })}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{t({ ar: 'جرّب الأدوات وفعّل اشتراكك من صفحة الخطط.', fr: 'Essayez les outils et activez votre abonnement.', en: 'Try the tools and activate your plan.' })}</p>
                        <a href="/subscription" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground mt-4 hover:bg-primary/90">{t({ ar: 'عرض الخطط', fr: 'Voir les offres', en: 'View plans' })}<ArrowUpRight className="h-4 w-4" /></a>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>{t({ ar: 'لا توجد طلبات بعد', fr: 'Aucune commande', en: 'No orders yet' })}</p>
              </div>
            ) : orders.map(order => {
              const StatusIcon = statusIcons[order.status] || Clock;
              return (
                <div key={order.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
                    <span className="text-xs text-muted-foreground">#{String(order.id || '').slice(0, 8)}</span>
                    <span className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-lg ${statusColors[order.status] || 'text-muted-foreground bg-muted'}`}>
                      <StatusIcon className="w-3.5 h-3.5" /> {order.status}
                    </span>
                  </div>
                  <div className="text-sm text-foreground/80 mb-2">
                    {order.items?.map((item: any, i: number) => (
                      <span key={i}>{item.name || item.productName}{i < order.items.length - 1 ? ', ' : ''}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm gap-3 flex-wrap">
                    <span className="text-primary font-semibold">{Number(order.total).toLocaleString()} د.ج</span>
                    <span className="text-muted-foreground text-xs">{new Date(order.createdAt || order.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'addresses' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-lg font-semibold text-foreground">{t({ ar: 'العناوين المحفوظة', fr: 'Adresses enregistrées', en: 'Saved addresses' })}</h2>
                <p className="text-sm text-muted-foreground">{t({ ar: 'أضف عناوينك لتسريع الطلبات القادمة.', fr: 'Ajoutez vos adresses pour accélérer vos commandes.', en: 'Add addresses to speed up future orders.' })}</p>
              </div>
              <button onClick={() => startEditAddress()} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                <Plus className="w-4 h-4" /> {t({ ar: 'إضافة عنوان', fr: 'Ajouter une adresse', en: 'Add address' })}
              </button>
            </div>

            {showAddressForm && (
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="text-base font-semibold text-foreground mb-4">{addressEditing ? t({ ar: 'تعديل العنوان', fr: 'Modifier l’adresse', en: 'Edit address' }) : t({ ar: 'عنوان جديد', fr: 'Nouvelle adresse', en: 'New address' })}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input placeholder={t({ ar: 'اسم العنوان (منزل/عمل)', fr: 'Libellé (maison/travail)', en: 'Label (home/work)' })} value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                  <input placeholder={t({ ar: 'الاسم الكامل', fr: 'Nom complet', en: 'Full name' })} value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                  <input placeholder={t({ ar: 'الهاتف', fr: 'Téléphone', en: 'Phone' })} value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                  <input placeholder={t({ ar: 'الولاية', fr: 'Wilaya', en: 'Wilaya' })} value={addressForm.wilaya} onChange={(e) => setAddressForm({ ...addressForm, wilaya: e.target.value })} className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                  <input placeholder={t({ ar: 'البلدية', fr: 'Commune', en: 'Municipality' })} value={addressForm.municipality} onChange={(e) => setAddressForm({ ...addressForm, municipality: e.target.value })} className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                  <input placeholder={t({ ar: 'العنوان', fr: 'Adresse', en: 'Address' })} value={addressForm.address} onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })} className="rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground sm:col-span-2" />
                </div>
                <label className="flex items-center gap-2 mt-4 text-sm text-foreground/80">
                  <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} />
                  {t({ ar: 'اجعله العنوان الافتراضي', fr: 'Définir comme adresse par défaut', en: 'Set as default address' })}
                </label>
                <div className="flex gap-2 mt-5">
                  <button onClick={saveAddress} disabled={addressSaving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                    {addressSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {t({ ar: 'حفظ', fr: 'Enregistrer', en: 'Save' })}
                  </button>
                  <button onClick={() => { setShowAddressForm(false); setAddressEditing(null); }} className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted">{t({ ar: 'إلغاء', fr: 'Annuler', en: 'Cancel' })}</button>
                </div>
              </div>
            )}

            {addressLoading ? (
              <div className="py-10 text-center text-muted-foreground"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : addresses.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground rounded-xl border border-border bg-card">
                <MapPin className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>{t({ ar: 'لا توجد عناوين محفوظة بعد.', fr: 'Aucune adresse enregistrée.', en: 'No saved addresses yet.' })}</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {addresses.map((addr) => (
                  <div key={addr.id} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-foreground">{addr.label || t({ ar: 'عنوان', fr: 'Adresse', en: 'Address' })}</p>
                          {addr.isDefault && <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{t({ ar: 'افتراضي', fr: 'Par défaut', en: 'Default' })}</span>}
                        </div>
                        <p className="text-sm text-foreground/80 mt-2">{addr.fullName}</p>
                        <p className="text-sm text-muted-foreground">{addr.phone}</p>
                        <p className="text-sm text-muted-foreground mt-1">{addr.wilaya}، {addr.municipality}</p>
                        <p className="text-sm text-muted-foreground">{addr.address}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => startEditAddress(addr)} className="p-2 rounded-lg border border-border hover:bg-muted" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => removeAddress(addr.id)} className="p-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    {!addr.isDefault && (
                      <button onClick={() => makeDefaultAddress(addr.id)} className="mt-4 text-xs font-semibold text-primary hover:underline">{t({ ar: 'تعيين كافتراضي', fr: 'Définir par défaut', en: 'Set as default' })}</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'security' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><KeyRound className="w-5 h-5" /></div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{t({ ar: 'تغيير كلمة المرور', fr: 'Changer le mot de passe', en: 'Change password' })}</h2>
                  <p className="text-xs text-muted-foreground">{t({ ar: 'بعد التغيير سيتم تسجيل خروج الأجهزة الأخرى.', fr: 'Les autres appareils seront déconnectés.', en: 'Other devices will be signed out after change.' })}</p>
                </div>
              </div>
              <div className="space-y-4">
                <input type="password" placeholder={t({ ar: 'كلمة المرور الحالية', fr: 'Mot de passe actuel', en: 'Current password' })} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                <input type="password" placeholder={t({ ar: 'كلمة المرور الجديدة (12+ حرف)', fr: 'Nouveau mot de passe (12+)', en: 'New password (12+ chars)' })} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                <input type="password" placeholder={t({ ar: 'تأكيد كلمة المرور الجديدة', fr: 'Confirmer le nouveau mot de passe', en: 'Confirm new password' })} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                {passwordMsg && <p className={`text-sm ${passwordMsg.type === 'ok' ? 'text-green-500' : 'text-red-400'}`}>{passwordMsg.text}</p>}
                <button onClick={submitPassword} disabled={passwordSaving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                  {passwordSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                  {t({ ar: 'تحديث كلمة المرور', fr: 'Mettre à jour', en: 'Update password' })}
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <h3 className="font-semibold text-foreground mb-2">{t({ ar: 'الجلسات', fr: 'Sessions', en: 'Sessions' })}</h3>
                <p className="text-sm text-muted-foreground mb-4">{t({ ar: 'تسجيل الخروج من هذا الحساب على كل الأجهزة.', fr: 'Déconnectez ce compte de tous les appareils.', en: 'Sign this account out on all devices.' })}</p>
                <button onClick={submitLogoutAll} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted">
                  <LogOut className="w-4 h-4" /> {t({ ar: 'تسجيل الخروج من كل الأجهزة', fr: 'Déconnexion de tous les appareils', en: 'Sign out all devices' })}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-red-500/20 bg-card p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center"><AlertTriangle className="w-5 h-5" /></div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{t({ ar: 'حذف الحساب نهائياً', fr: 'Supprimer le compte définitivement', en: 'Delete account permanently' })}</h2>
                  <p className="text-xs text-muted-foreground">{t({ ar: 'هذا الإجراء لا يمكن التراجع عنه.', fr: 'Cette action est irréversible.', en: 'This action cannot be undone.' })}</p>
                </div>
              </div>
              <div className="rounded-lg bg-red-500/5 border border-red-500/10 p-4 text-sm text-muted-foreground mb-4">
                {t({
                  ar: 'سيتم حذف حسابك وبيانات الدخول والعناوين. سيتم فصل الطلبات السابقة عن الحساب لأغراض السجل التجاري.',
                  fr: 'Votre compte, vos identifiants et vos adresses seront supprimés. Les anciennes commandes seront détachées du compte pour le registre commercial.',
                  en: 'Your account, login data, and addresses will be deleted. Previous orders will be detached from the account for business records.',
                })}
              </div>
              <div className="space-y-4">
                <input type="password" placeholder={t({ ar: 'كلمة المرور', fr: 'Mot de passe', en: 'Password' })} value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                <input placeholder={t({ ar: 'اكتب DELETE للتأكيد', fr: 'Tapez DELETE pour confirmer', en: 'Type DELETE to confirm' })} value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground" />
                {deleteMsg && <p className="text-sm text-red-400">{deleteMsg}</p>}
                <button onClick={submitDeleteAccount} disabled={deleteSaving} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                  {deleteSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  {t({ ar: 'حذف الحساب نهائياً', fr: 'Supprimer définitivement', en: 'Delete account permanently' })}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
