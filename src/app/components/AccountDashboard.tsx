import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { api, type SubscriptionMe, setAccessToken, setStoredUser, clearSessionMarker } from '../utils/api';
import { getOrders } from '../utils/orderStorage';
import {
  Package, MapPin, Gift, LogOut, ChevronRight, Clock, CheckCircle, XCircle, Truck, Lock,
  Crown, CalendarClock, ArrowUpRight, User as UserIcon, Shield, Trash2, KeyRound, Save,
  Plus, Pencil, AlertTriangle, Loader2, Menu, X,
} from 'lucide-react';
import { brand } from '../config/brand';
import './admin-glass.css';

const statusIcons: Record<string, any> = { new: Clock, processing: Truck, completed: CheckCircle, cancelled: XCircle };
const statusColors: Record<string, string> = {
  new: 'text-sky-300 bg-sky-400/10',
  processing: 'text-amber-300 bg-amber-400/10',
  completed: 'text-emerald-300 bg-emerald-400/10',
  cancelled: 'text-rose-300 bg-rose-400/10',
};

function formatSubscriptionDate(value: string | null, language: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(language === 'ar' ? 'ar-DZ' : language === 'fr' ? 'fr-FR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
function subscriptionDaysLeft(value: string | null): number | null {
  if (!value) return null;
  const end = new Date(value).getTime();
  if (Number.isNaN(end)) return null;
  return Math.max(0, Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000)));
}

type AddressForm = { label: string; fullName: string; phone: string; wilaya: string; municipality: string; address: string; isDefault: boolean };
const emptyAddress: AddressForm = { label: '', fullName: '', phone: '', wilaya: '', municipality: '', address: '', isDefault: false };

const glassCard = 'rounded-2xl border border-white/10 bg-[rgba(22,26,52,0.42)] backdrop-blur-xl shadow-[0_8px_32px_rgba(2,3,14,0.35)]';
const inputCls = 'w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm text-[#f4f5ff] placeholder:text-white/30 outline-none focus:border-[#8c7dff]/60 focus:ring-2 focus:ring-[#8c7dff]/20 transition';
const btnPrimary = 'inline-flex items-center gap-2 rounded-xl bg-[#8c7dff] px-5 py-2.5 text-sm font-semibold text-[#0b0a1f] hover:bg-[#9d90ff] disabled:opacity-60 transition';
const btnGhost = 'inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-[#f4f5ff] hover:bg-white/[0.08] transition';

export function AccountDashboard({ onSignIn }: { onSignIn?: () => void } = {}) {
  const { t, language } = useLanguage();
  const { user, logout, refreshAuth } = useAuth();
  const [tab, setTab] = useState<'overview' | 'orders' | 'addresses' | 'security'>('overview');
  const [mobileNav, setMobileNav] = useState(false);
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
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (user) { setProfileName(user.name || ''); setProfilePhone(user.phone || ''); } }, [user?.name, user?.phone]);
  useEffect(() => {
    if (!user) return;
    api.orders.list({ email: user.email }).then(setOrders).catch(() => setOrders(getOrders().filter((o: any) => o.email === user.email)));
    if (user.phone) api.loyalty.get(user.phone).then(setLoyalty).catch(() => {});
  }, [user]);
  useEffect(() => {
    if (!user) { setSubscription(null); setSubscriptionLoaded(false); return; }
    let active = true;
    api.subscription.me().then((d) => { if (active) setSubscription(d.subscription); }).catch(() => {}).finally(() => { if (active) setSubscriptionLoaded(true); });
    return () => { active = false; };
  }, [user]);

  const loadAddresses = async () => {
    setAddressLoading(true);
    try { const res = await api.auth.addresses.list(); setAddresses(res.addresses || []); } catch { setAddresses([]); } finally { setAddressLoading(false); }
  };
  useEffect(() => { if (user) loadAddresses(); }, [user?.id]);

  const subscriptionActive = Boolean(subscription?.active);
  const subscriptionDays = subscription ? subscriptionDaysLeft(subscription.endsAt) : null;
  const dir = language === 'ar' ? 'rtl' : 'ltr';

  if (!user) {
    return (
      <section className="ag-root min-h-screen flex items-center justify-center px-4 py-16" dir={dir}>
        <div className="ag-light" data-light="l1" aria-hidden="true" style={{position:'fixed'}} />
        <div className="ag-light" data-light="l2" aria-hidden="true" style={{position:'fixed'}} />
        <div className="ag-light" data-light="l3" aria-hidden="true" style={{position:'fixed'}} />
        <div className="ag-grain" aria-hidden="true" />
        <div className={`${glassCard} relative z-10 max-w-md w-full p-8 text-center`}>
          <div className="w-16 h-16 rounded-2xl bg-[#8c7dff]/15 text-[#8c7dff] flex items-center justify-center mx-auto mb-5"><Lock className="w-8 h-8" /></div>
          <h1 className="text-2xl font-semibold text-[#f4f5ff] mb-3">{t({ ar: 'سجّل الدخول إلى حسابك', fr: 'Connectez-vous à votre compte', en: 'Sign in to your account' })}</h1>
          <p className="text-sm leading-relaxed text-white/60 mb-6">{t({ ar: 'سجّل الدخول لتتابع طلباتك وتجمع نقاط الولاء وتدير حسابك.', fr: 'Connectez-vous pour suivre vos commandes, cumuler des points et gérer votre compte.', en: 'Sign in to track your orders, collect loyalty points, and manage your account.' })}</p>
          {onSignIn ? (
            <button type="button" onClick={onSignIn} className={btnPrimary}>{t({ ar: 'تسجيل الدخول أو إنشاء حساب', fr: 'Se connecter ou créer un compte', en: 'Sign in or create an account' })}<ChevronRight className="w-4 h-4" /></button>
          ) : (
            <a href="#account" className={btnPrimary}>{t({ ar: 'تسجيل الدخول أو إنشاء حساب', fr: 'Se connecter ou créer un compte', en: 'Sign in or create an account' })}<ChevronRight className="w-4 h-4" /></a>
          )}
        </div>
      </section>
    );
  }

  const tabs = [
    { id: 'overview', label: t({ ar: 'نظرة عامة', fr: 'Aperçu', en: 'Overview' }), icon: UserIcon, sub: t({ ar: 'ملفك واشتراكك', fr: 'Profil et abonnement', en: 'Profile & subscription' }) },
    { id: 'orders', label: t({ ar: 'طلباتي', fr: 'Mes commandes', en: 'My Orders' }), icon: Package, sub: t({ ar: 'تتبع مشترياتك', fr: 'Suivi des achats', en: 'Track purchases' }) },
    { id: 'addresses', label: t({ ar: 'عناويني', fr: 'Mes adresses', en: 'My Addresses' }), icon: MapPin, sub: t({ ar: 'عناوين التوصيل', fr: 'Adresses de livraison', en: 'Delivery addresses' }) },
    { id: 'security', label: t({ ar: 'الأمان', fr: 'Sécurité', en: 'Security' }), icon: Shield, sub: t({ ar: 'كلمة المرور والحساب', fr: 'Mot de passe et compte', en: 'Password & account' }) },
  ] as const;
  const active = tabs.find((x) => x.id === tab)!;

  const saveProfile = async () => {
    setProfileSaving(true); setProfileMsg('');
    try {
      const res = await api.auth.updateProfile({ name: profileName, phone: profilePhone });
      setStoredUser({ ...user, name: res.user.name, phone: res.user.phone });
      await refreshAuth();
      setProfileMsg(t({ ar: 'تم حفظ التغييرات.', fr: 'Modifications enregistrées.', en: 'Changes saved.' }));
    } catch (e: any) { setProfileMsg(e?.message || t({ ar: 'فشل الحفظ.', fr: 'Échec.', en: 'Save failed.' })); }
    finally { setProfileSaving(false); }
  };
  const startEditAddress = (addr?: any) => {
    if (addr) { setAddressEditing(addr.id); setAddressForm({ label: addr.label || '', fullName: addr.fullName || '', phone: addr.phone || '', wilaya: addr.wilaya || '', municipality: addr.municipality || '', address: addr.address || '', isDefault: Boolean(addr.isDefault) }); }
    else { setAddressEditing(null); setAddressForm({ ...emptyAddress, fullName: user.name || '', phone: user.phone || '' }); }
    setShowAddressForm(true);
  };
  const saveAddress = async () => {
    setAddressSaving(true);
    try {
      if (addressEditing) await api.auth.addresses.update(addressEditing, addressForm); else await api.auth.addresses.create(addressForm);
      setShowAddressForm(false); setAddressEditing(null); setAddressForm(emptyAddress); await loadAddresses();
    } catch (e: any) { alert(e?.message || 'Error'); } finally { setAddressSaving(false); }
  };
  const removeAddress = async (id: string) => {
    if (!confirm(t({ ar: 'حذف هذا العنوان؟', fr: 'Supprimer cette adresse ?', en: 'Delete this address?' }))) return;
    try { await api.auth.addresses.remove(id); await loadAddresses(); } catch (e: any) { alert(e?.message || 'Error'); }
  };
  const makeDefaultAddress = async (id: string) => { try { await api.auth.addresses.setDefault(id); await loadAddresses(); } catch {} };
  const submitPassword = async () => {
    setPasswordMsg(null);
    if (newPassword.length < 12) { setPasswordMsg({ type: 'err', text: t({ ar: 'كلمة المرور الجديدة يجب أن تكون 12 حرفاً على الأقل.', fr: 'Le nouveau mot de passe doit contenir au moins 12 caractères.', en: 'New password must be at least 12 characters.' }) }); return; }
    if (newPassword !== confirmPassword) { setPasswordMsg({ type: 'err', text: t({ ar: 'تأكيد كلمة المرور غير مطابق.', fr: 'La confirmation ne correspond pas.', en: 'Password confirmation does not match.' }) }); return; }
    setPasswordSaving(true);
    try {
      const res = await api.auth.changePassword({ currentPassword, newPassword });
      if (res?.accessToken) setAccessToken(res.accessToken);
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      setPasswordMsg({ type: 'ok', text: t({ ar: 'تم تغيير كلمة المرور. تم تسجيل خروج الأجهزة الأخرى.', fr: 'Mot de passe changé. Les autres appareils ont été déconnectés.', en: 'Password changed. Other devices were signed out.' }) });
    } catch (e: any) { setPasswordMsg({ type: 'err', text: e?.message || t({ ar: 'فشل تغيير كلمة المرور.', fr: 'Échec.', en: 'Password change failed.' }) }); }
    finally { setPasswordSaving(false); }
  };
  const submitLogoutAll = async () => {
    if (!confirm(t({ ar: 'تسجيل الخروج من كل الأجهزة؟', fr: 'Se déconnecter de tous les appareils ?', en: 'Sign out from all devices?' }))) return;
    try { await api.auth.logoutAll(); } catch {}
    setAccessToken(null); setStoredUser(null); clearSessionMarker(); window.location.reload();
  };
  const submitDeleteAccount = async () => {
    setDeleteMsg('');
    if (deleteConfirm !== 'DELETE') { setDeleteMsg(t({ ar: 'اكتب DELETE للتأكيد.', fr: 'Tapez DELETE pour confirmer.', en: 'Type DELETE to confirm.' })); return; }
    if (!deletePassword) { setDeleteMsg(t({ ar: 'أدخل كلمة المرور.', fr: 'Entrez le mot de passe.', en: 'Enter your password.' })); return; }
    const ok = confirm(t({ ar: 'سيتم حذف حسابك نهائياً. لا يمكن التراجع. هل أنت متأكد؟', fr: 'Votre compte sera supprimé définitivement. Continuer ?', en: 'Your account will be permanently deleted. This cannot be undone. Continue?' }));
    if (!ok) return;
    setDeleteSaving(true);
    try { await api.auth.deleteAccount({ password: deletePassword, confirmation: deleteConfirm }); setAccessToken(null); setStoredUser(null); clearSessionMarker(); window.location.href = '/'; }
    catch (e: any) { setDeleteMsg(e?.message || t({ ar: 'فشل حذف الحساب.', fr: 'Échec.', en: 'Account deletion failed.' })); }
    finally { setDeleteSaving(false); }
  };

  const navBtn = (item: typeof tabs[number]) => {
    const Icon = item.icon;
    const isActive = tab === item.id;
    return (
      <button key={item.id} type="button" onClick={() => { setTab(item.id); setMobileNav(false); }}
        className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-[#8c7dff]/18 text-[#f4f5ff] shadow-[inset_0_0_0_1px_rgba(140,125,255,0.35)]' : 'text-white/65 hover:bg-white/[0.06] hover:text-[#f4f5ff]'}`}>
        <Icon className="w-4 h-4 shrink-0" />
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  return (
    <div ref={rootRef} className="ag-root min-h-screen text-[#f4f5ff]" dir={dir} style={{ position: 'relative', overflowX: 'hidden', background: '#070a18' }}>
      <div className="ag-light" data-light="l1" aria-hidden="true" style={{ position: 'fixed' }} />
      <div className="ag-light" data-light="l2" aria-hidden="true" style={{ position: 'fixed' }} />
      <div className="ag-light" data-light="l3" aria-hidden="true" style={{ position: 'fixed' }} />
      <div className="ag-grain" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-3 sm:px-5 py-4 sm:py-6">
        <div className="flex gap-4 lg:gap-6">
          {/* Sidebar */}
          <aside className={`${glassCard} hidden lg:flex lg:w-[260px] xl:w-[280px] shrink-0 flex-col p-4 sticky top-4 self-start max-h-[calc(100vh-2rem)]`}>
            <div className="flex items-center gap-3 px-2 py-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8c7dff] to-[#3dd6f0] grid place-items-center text-[#0b0a1f] font-extrabold text-sm shadow-lg">A</div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">{brand.name}</div>
                <div className="text-[11px] text-white/45 truncate">{t({ ar: 'حساب الزبون', fr: 'Espace client', en: 'Customer account' })}</div>
              </div>
            </div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-white/35 px-3 mb-2">{t({ ar: 'القائمة', fr: 'MENU', en: 'MENU' })}</div>
            <nav className="space-y-1 flex-1">{tabs.map(navBtn)}</nav>
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-3 px-2 py-2">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#8c7dff] to-[#ff6fb1] grid place-items-center text-xs font-bold text-[#0b0a1f] shrink-0">{(user.name || 'U').slice(0, 1).toUpperCase()}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{user.name}</div>
                  <div className="text-[11px] text-white/40 truncate">{user.email}</div>
                </div>
              </div>
              <button onClick={logout} className="mt-2 w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-300 hover:bg-rose-400/10 transition">
                <LogOut className="w-4 h-4" /> {t({ ar: 'تسجيل خروج', fr: 'Déconnexion', en: 'Logout' })}
              </button>
            </div>
          </aside>

          {/* Main */}
          <main className="flex-1 min-w-0">
            <header className={`${glassCard} px-4 sm:px-6 py-4 mb-4 flex items-center justify-between gap-4`}>
              <div className="flex items-center gap-3 min-w-0">
                <button className="lg:hidden p-2 -ms-2 rounded-lg hover:bg-white/[0.06]" onClick={() => setMobileNav(v => !v)} aria-label="Menu">
                  {mobileNav ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
                <div className="min-w-0">
                  <div className="text-[11px] text-white/40 mb-0.5">{t({ ar: 'لوحة حسابك', fr: 'Votre espace', en: 'Your dashboard' })} / {active.label}</div>
                  <h1 className="text-xl sm:text-2xl font-semibold text-[#f4f5ff] truncate">{active.label}</h1>
                  <p className="text-xs sm:text-sm text-white/45 mt-0.5 truncate">{active.sub}</p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {t({ ar: 'الحساب نشط', fr: 'Compte actif', en: 'Account active' })}
                </span>
              </div>
            </header>

            {mobileNav && (
              <div className={`${glassCard} p-3 mb-4 lg:hidden space-y-1`}>
                {tabs.map(navBtn)}
                <button onClick={logout} className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-rose-300 hover:bg-rose-400/10 transition">
                  <LogOut className="w-4 h-4" /> {t({ ar: 'تسجيل خروج', fr: 'Déconnexion', en: 'Logout' })}
                </button>
              </div>
            )}

            {/* Overview */}
            {tab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                  <div className={`${glassCard} p-4 sm:p-5`}>
                    <div className="flex items-center justify-between mb-3"><span className="text-xs text-white/50">{t({ ar: 'الطلبات', fr: 'Commandes', en: 'Orders' })}</span><span className="w-9 h-9 rounded-xl bg-[#8c7dff]/15 text-[#8c7dff] grid place-items-center"><Package className="w-4 h-4" /></span></div>
                    <div className="text-2xl sm:text-3xl font-semibold">{orders.length}</div>
                    <div className="text-[11px] text-white/35 mt-1">{t({ ar: 'إجمالي طلباتك', fr: 'Total commandes', en: 'Total orders' })}</div>
                  </div>
                  <div className={`${glassCard} p-4 sm:p-5`}>
                    <div className="flex items-center justify-between mb-3"><span className="text-xs text-white/50">{t({ ar: 'نقاط الولاء', fr: 'Points fidélité', en: 'Loyalty' })}</span><span className="w-9 h-9 rounded-xl bg-[#ffc25c]/15 text-[#ffc25c] grid place-items-center"><Gift className="w-4 h-4" /></span></div>
                    <div className="text-2xl sm:text-3xl font-semibold">{loyalty?.points || 0}</div>
                    <div className="text-[11px] text-white/35 mt-1">{t({ ar: 'نقطة متاحة', fr: 'Points disponibles', en: 'Points available' })}</div>
                  </div>
                  <div className={`${glassCard} p-4 sm:p-5`}>
                    <div className="flex items-center justify-between mb-3"><span className="text-xs text-white/50">{t({ ar: 'العناوين', fr: 'Adresses', en: 'Addresses' })}</span><span className="w-9 h-9 rounded-xl bg-[#3dd6f0]/15 text-[#3dd6f0] grid place-items-center"><MapPin className="w-4 h-4" /></span></div>
                    <div className="text-2xl sm:text-3xl font-semibold">{addresses.length}</div>
                    <div className="text-[11px] text-white/35 mt-1">{t({ ar: 'عناوين محفوظة', fr: 'Adresses sauvegardées', en: 'Saved addresses' })}</div>
                  </div>
                  <div className={`${glassCard} p-4 sm:p-5`}>
                    <div className="flex items-center justify-between mb-3"><span className="text-xs text-white/50">{t({ ar: 'الاشتراك', fr: 'Abonnement', en: 'Subscription' })}</span><span className="w-9 h-9 rounded-xl bg-emerald-400/15 text-emerald-300 grid place-items-center"><Crown className="w-4 h-4" /></span></div>
                    <div className="text-lg sm:text-xl font-semibold mt-1">{subscriptionActive ? t({ ar: 'نشط', fr: 'Actif', en: 'Active' }) : t({ ar: 'غير مفعل', fr: 'Inactif', en: 'Inactive' })}</div>
                    <div className="text-[11px] text-white/35 mt-1">{subscriptionActive && subscriptionDays !== null ? t({ ar: `${subscriptionDays} يوم متبقٍ`, fr: `${subscriptionDays} jours restants`, en: `${subscriptionDays} days left` }) : t({ ar: 'خطة AI', fr: 'Plan IA', en: 'AI plan' })}</div>
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                  <div className={`${glassCard} p-5 sm:p-6`}>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-[#8c7dff]/15 text-[#8c7dff] grid place-items-center"><UserIcon className="w-5 h-5" /></div>
                      <div>
                        <h2 className="text-base font-semibold">{t({ ar: 'المعلومات الشخصية', fr: 'Informations personnelles', en: 'Personal information' })}</h2>
                        <p className="text-xs text-white/45">{t({ ar: 'حدّث اسمك ورقم هاتفك.', fr: 'Mettez à jour votre nom et téléphone.', en: 'Update your name and phone.' })}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="block"><span className="text-sm text-white/70 mb-1.5 block">{t({ ar: 'الاسم', fr: 'Nom', en: 'Name' })}</span><input value={profileName} onChange={(e) => setProfileName(e.target.value)} className={inputCls} /></label>
                      <label className="block"><span className="text-sm text-white/70 mb-1.5 block">{t({ ar: 'الهاتف', fr: 'Téléphone', en: 'Phone' })}</span><input value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className={inputCls} /></label>
                      <label className="block"><span className="text-sm text-white/70 mb-1.5 block">{t({ ar: 'البريد الإلكتروني', fr: 'Email', en: 'Email' })}</span><input value={user.email} disabled className={`${inputCls} opacity-60 cursor-not-allowed`} /></label>
                      <div className="flex items-center gap-3 flex-wrap">
                        <button onClick={saveProfile} disabled={profileSaving} className={btnPrimary}>{profileSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {t({ ar: 'حفظ', fr: 'Enregistrer', en: 'Save' })}</button>
                        {profileMsg && <span className="text-sm text-white/60">{profileMsg}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className={`${glassCard} p-5 sm:p-6`}>
                      <div className="flex items-start gap-4">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#8c7dff]/15 text-[#8c7dff]"><Crown className="h-6 w-6" /></span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-semibold text-[#a89bff]">{subscriptionActive ? t({ ar: 'اشتراك AI نشط', fr: 'Abonnement IA actif', en: 'AI subscription active' }) : t({ ar: 'اشتراك AI', fr: 'Abonnement IA', en: 'AI subscription' })}</p>
                          <p className="mt-1 text-lg font-semibold text-[#f4f5ff]">{subscriptionActive && subscription ? t(subscription.planName) : t({ ar: 'لا يوجد اشتراك نشط', fr: 'Aucun abonnement actif', en: 'No active subscription' })}</p>
                          {subscriptionLoaded && subscriptionActive && subscription && (
                            <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/55">
                              <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />{subscription.endsAt ? formatSubscriptionDate(subscription.endsAt, language) : t({ ar: 'دائم', fr: 'Permanent', en: 'Lifetime' })}</span>
                              {subscriptionDays !== null && <span className="rounded-lg bg-[#8c7dff]/15 px-2 py-0.5 font-semibold text-[#c4bbff]">{subscriptionDays} {t({ ar: 'يوم', fr: 'jours', en: 'days' })}</span>}
                            </p>
                          )}
                          <div className="flex gap-2 mt-4 flex-wrap">
                            <a href={subscriptionActive ? '/ai-tools' : '/subscription'} className={btnPrimary}>{subscriptionActive ? t({ ar: 'استخدم الأدوات', fr: 'Utiliser les outils', en: 'Use tools' }) : t({ ar: 'عرض الخطط', fr: 'Voir les offres', en: 'View plans' })}<ArrowUpRight className="h-4 w-4" /></a>
                            <a href="/subscription" className={btnGhost}>{t({ ar: 'إدارة الاشتراك', fr: 'Gérer', en: 'Manage' })}</a>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={`${glassCard} p-5 sm:p-6`}>
                      <h3 className="text-sm font-semibold mb-3">{t({ ar: 'مزايا الحساب', fr: 'Avantages du compte', en: 'Account benefits' })}</h3>
                      <ul className="space-y-2 text-sm text-white/65">
                        <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#8c7dff]" />{t({ ar: 'تتبع طلباتك وحالتها', fr: 'Suivi de vos commandes', en: 'Track your orders' })}</li>
                        <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#3dd6f0]" />{t({ ar: 'حفظ عناوين التوصيل', fr: 'Enregistrer vos adresses', en: 'Save delivery addresses' })}</li>
                        <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[#ffc25c]" />{t({ ar: 'نقاط ولاء على المشتريات', fr: 'Points fidélité sur les achats', en: 'Loyalty points on purchases' })}</li>
                        <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />{t({ ar: 'إدارة الأمان وكلمة المرور', fr: 'Sécurité et mot de passe', en: 'Security & password control' })}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Orders */}
            {tab === 'orders' && (
              <div className={`${glassCard} p-5 sm:p-6`}>
                <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
                  <div>
                    <h2 className="text-base font-semibold">{t({ ar: 'طلباتي', fr: 'Mes commandes', en: 'My orders' })}</h2>
                    <p className="text-xs text-white/45 mt-1">{t({ ar: 'آخر الطلبات المرتبطة بحسابك.', fr: 'Dernières commandes liées à votre compte.', en: 'Recent orders linked to your account.' })}</p>
                  </div>
                  <span className="text-xs rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-white/60">{orders.length}</span>
                </div>
                {orders.length === 0 ? (
                  <div className="text-center py-14 text-white/45">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>{t({ ar: 'لا توجد طلبات بعد', fr: 'Aucune commande', en: 'No orders yet' })}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order: any) => {
                      const StatusIcon = statusIcons[order.status] || Clock;
                      return (
                        <div key={order.id} className="rounded-xl border border-white/8 bg-white/[0.03] p-4 hover:bg-white/[0.05] transition">
                          <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
                            <span className="text-xs text-white/40 font-mono">#{String(order.id || '').slice(0, 8)}</span>
                            <span className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-lg ${statusColors[order.status] || 'text-white/60 bg-white/5'}`}>
                              <StatusIcon className="w-3.5 h-3.5" /> {order.status}
                            </span>
                          </div>
                          <div className="text-sm text-white/75 mb-2">
                            {order.items?.map((item: any, i: number) => (<span key={i}>{item.name || item.productName}{i < order.items.length - 1 ? ', ' : ''}</span>))}
                          </div>
                          <div className="flex items-center justify-between text-sm gap-3 flex-wrap">
                            <span className="text-[#c4bbff] font-semibold">{Number(order.total).toLocaleString()} {t({ ar: 'د.ج', fr: 'DA', en: 'DZD' })}</span>
                            <span className="text-white/35 text-xs">{new Date(order.createdAt || order.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Addresses */}
            {tab === 'addresses' && (
              <div className="space-y-4">
                <div className={`${glassCard} p-5 sm:p-6 flex items-center justify-between gap-4 flex-wrap`}>
                  <div>
                    <h2 className="text-base font-semibold">{t({ ar: 'العناوين المحفوظة', fr: 'Adresses enregistrées', en: 'Saved addresses' })}</h2>
                    <p className="text-xs text-white/45 mt-1">{t({ ar: 'أضف عناوينك لتسريع الطلبات القادمة.', fr: 'Ajoutez vos adresses pour accélérer vos commandes.', en: 'Add addresses to speed up future orders.' })}</p>
                  </div>
                  <button onClick={() => startEditAddress()} className={btnPrimary}><Plus className="w-4 h-4" /> {t({ ar: 'إضافة عنوان', fr: 'Ajouter', en: 'Add address' })}</button>
                </div>

                {showAddressForm && (
                  <div className={`${glassCard} p-5 sm:p-6`}>
                    <h3 className="text-base font-semibold mb-4">{addressEditing ? t({ ar: 'تعديل العنوان', fr: 'Modifier l’adresse', en: 'Edit address' }) : t({ ar: 'عنوان جديد', fr: 'Nouvelle adresse', en: 'New address' })}</h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input placeholder={t({ ar: 'اسم العنوان (منزل/عمل)', fr: 'Libellé (maison/travail)', en: 'Label (home/work)' })} value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} className={inputCls} />
                      <input placeholder={t({ ar: 'الاسم الكامل', fr: 'Nom complet', en: 'Full name' })} value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} className={inputCls} />
                      <input placeholder={t({ ar: 'الهاتف', fr: 'Téléphone', en: 'Phone' })} value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} className={inputCls} />
                      <input placeholder={t({ ar: 'الولاية', fr: 'Wilaya', en: 'Wilaya' })} value={addressForm.wilaya} onChange={(e) => setAddressForm({ ...addressForm, wilaya: e.target.value })} className={inputCls} />
                      <input placeholder={t({ ar: 'البلدية', fr: 'Commune', en: 'Municipality' })} value={addressForm.municipality} onChange={(e) => setAddressForm({ ...addressForm, municipality: e.target.value })} className={inputCls} />
                      <input placeholder={t({ ar: 'العنوان', fr: 'Adresse', en: 'Address' })} value={addressForm.address} onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })} className={`${inputCls} sm:col-span-2`} />
                    </div>
                    <label className="flex items-center gap-2 mt-4 text-sm text-white/70">
                      <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} />
                      {t({ ar: 'اجعله العنوان الافتراضي', fr: 'Définir comme adresse par défaut', en: 'Set as default address' })}
                    </label>
                    <div className="flex gap-2 mt-5 flex-wrap">
                      <button onClick={saveAddress} disabled={addressSaving} className={btnPrimary}>{addressSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {t({ ar: 'حفظ', fr: 'Enregistrer', en: 'Save' })}</button>
                      <button onClick={() => { setShowAddressForm(false); setAddressEditing(null); }} className={btnGhost}>{t({ ar: 'إلغاء', fr: 'Annuler', en: 'Cancel' })}</button>
                    </div>
                  </div>
                )}

                {addressLoading ? (
                  <div className={`${glassCard} py-12 text-center text-white/50`}><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
                ) : addresses.length === 0 ? (
                  <div className={`${glassCard} text-center py-14 text-white/45`}>
                    <MapPin className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>{t({ ar: 'لا توجد عناوين محفوظة بعد.', fr: 'Aucune adresse enregistrée.', en: 'No saved addresses yet.' })}</p>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {addresses.map((addr: any) => (
                      <div key={addr.id} className={`${glassCard} p-5`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-[#f4f5ff]">{addr.label || t({ ar: 'عنوان', fr: 'Adresse', en: 'Address' })}</p>
                              {addr.isDefault && <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#8c7dff]/15 text-[#c4bbff] font-semibold">{t({ ar: 'افتراضي', fr: 'Par défaut', en: 'Default' })}</span>}
                            </div>
                            <p className="text-sm text-white/75 mt-2">{addr.fullName}</p>
                            <p className="text-sm text-white/50">{addr.phone}</p>
                            <p className="text-sm text-white/50 mt-1">{addr.wilaya}، {addr.municipality}</p>
                            <p className="text-sm text-white/50">{addr.address}</p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button onClick={() => startEditAddress(addr)} className="p-2 rounded-lg border border-white/10 hover:bg-white/[0.06]" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => removeAddress(addr.id)} className="p-2 rounded-lg border border-rose-400/20 text-rose-300 hover:bg-rose-400/10" aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                        {!addr.isDefault && <button onClick={() => makeDefaultAddress(addr.id)} className="mt-4 text-xs font-semibold text-[#c4bbff] hover:underline">{t({ ar: 'تعيين كافتراضي', fr: 'Définir par défaut', en: 'Set as default' })}</button>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Security */}
            {tab === 'security' && (
              <div className="grid gap-4 xl:grid-cols-2">
                <div className={`${glassCard} p-5 sm:p-6`}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-[#8c7dff]/15 text-[#8c7dff] grid place-items-center"><KeyRound className="w-5 h-5" /></div>
                    <div>
                      <h2 className="text-base font-semibold">{t({ ar: 'تغيير كلمة المرور', fr: 'Changer le mot de passe', en: 'Change password' })}</h2>
                      <p className="text-xs text-white/45">{t({ ar: 'بعد التغيير سيتم تسجيل خروج الأجهزة الأخرى.', fr: 'Les autres appareils seront déconnectés.', en: 'Other devices will be signed out after change.' })}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <input type="password" placeholder={t({ ar: 'كلمة المرور الحالية', fr: 'Mot de passe actuel', en: 'Current password' })} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputCls} />
                    <input type="password" placeholder={t({ ar: 'كلمة المرور الجديدة (12+ حرف)', fr: 'Nouveau mot de passe (12+)', en: 'New password (12+ chars)' })} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputCls} />
                    <input type="password" placeholder={t({ ar: 'تأكيد كلمة المرور الجديدة', fr: 'Confirmer le nouveau mot de passe', en: 'Confirm new password' })} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputCls} />
                    {passwordMsg && <p className={`text-sm ${passwordMsg.type === 'ok' ? 'text-emerald-300' : 'text-rose-300'}`}>{passwordMsg.text}</p>}
                    <button onClick={submitPassword} disabled={passwordSaving} className={btnPrimary}>{passwordSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />} {t({ ar: 'تحديث كلمة المرور', fr: 'Mettre à jour', en: 'Update password' })}</button>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/10">
                    <h3 className="font-semibold text-[#f4f5ff] mb-2">{t({ ar: 'الجلسات', fr: 'Sessions', en: 'Sessions' })}</h3>
                    <p className="text-sm text-white/50 mb-4">{t({ ar: 'تسجيل الخروج من هذا الحساب على كل الأجهزة.', fr: 'Déconnectez ce compte de tous les appareils.', en: 'Sign this account out on all devices.' })}</p>
                    <button onClick={submitLogoutAll} className={btnGhost}><LogOut className="w-4 h-4" /> {t({ ar: 'تسجيل الخروج من كل الأجهزة', fr: 'Déconnexion de tous les appareils', en: 'Sign out all devices' })}</button>
                  </div>
                </div>

                <div className={`${glassCard} p-5 sm:p-6 border-rose-400/20`}>
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-300 grid place-items-center"><AlertTriangle className="w-5 h-5" /></div>
                    <div>
                      <h2 className="text-base font-semibold">{t({ ar: 'حذف الحساب نهائياً', fr: 'Supprimer le compte définitivement', en: 'Delete account permanently' })}</h2>
                      <p className="text-xs text-white/45">{t({ ar: 'هذا الإجراء لا يمكن التراجع عنه.', fr: 'Cette action est irréversible.', en: 'This action cannot be undone.' })}</p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-rose-500/8 border border-rose-400/15 p-4 text-sm text-white/60 mb-4">
                    {t({ ar: 'سيتم حذف حسابك وبيانات الدخول والعناوين. سيتم فصل الطلبات السابقة عن الحساب لأغراض السجل التجاري.', fr: 'Votre compte, vos identifiants et vos adresses seront supprimés. Les anciennes commandes seront détachées du compte pour le registre commercial.', en: 'Your account, login data, and addresses will be deleted. Previous orders will be detached from the account for business records.' })}
                  </div>
                  <div className="space-y-4">
                    <input type="password" placeholder={t({ ar: 'كلمة المرور', fr: 'Mot de passe', en: 'Password' })} value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} className={inputCls} />
                    <input placeholder={t({ ar: 'اكتب DELETE للتأكيد', fr: 'Tapez DELETE pour confirmer', en: 'Type DELETE to confirm' })} value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} className={inputCls} />
                    {deleteMsg && <p className="text-sm text-rose-300">{deleteMsg}</p>}
                    <button onClick={submitDeleteAccount} disabled={deleteSaving} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60 transition">
                      {deleteSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      {t({ ar: 'حذف الحساب نهائياً', fr: 'Supprimer définitivement', en: 'Delete account permanently' })}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

