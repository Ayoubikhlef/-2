import { useEffect, useRef, useState } from 'react';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LoyaltyCard } from './LoyaltyCard';
import { saveOrder, describeOrderError } from '../utils/orderStorage';
import { wilayas, getMunicipalities } from '../data/products';
import { Mail, Phone, MapPin, DollarSign, Banknote, CreditCard, Percent, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { formatPrice } from '../lib/utils';
import { DeliveryCalculator } from './DeliveryCalculator';
import { TrustBadges } from './AnnouncementBar';
import { getSiteSettings } from '../utils/siteSettingsStorage';
import { submitOrderToSheet } from '../utils/googleForm';
import { api } from '../utils/api';
import { TURNSTILE_ENABLED, TurnstileWidget } from './TurnstileWidget';

type PaymentMethod = 'cod' | 'paypal' | 'slickpay';

export function OrderForm() {
  const { items, total, deliveryFee, deliveryMethod, setDeliveryWilaya, clear } = useCart();
  const { t, language } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [lastOrder, setLastOrder] = useState<any | null>(null);
  const [lastLoyalty, setLastLoyalty] = useState<{ name: string; phone: string; amount: number } | null>(null);
  const [orderSummary, setOrderSummary] = useState<{
    items: { name: string; quantity: number; price: number }[];
    total: number;
    deliveryFee: number;
    deliveryMethod: 'home' | 'desk';
    wilaya: string;
    municipality: string;
    address: string;
    name: string;
    phone: string;
    discount: number;
    coupon: string | null;
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [paypalEnabled, setPaypalEnabled] = useState(false);
  const [slickpayEnabled, setSlickpayEnabled] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; type: 'percentage' | 'fixed' } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [formData, setFormData] = useState(() => ({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    wilaya: '18',
    municipality: getMunicipalities(18)[0]?.id || '1',
  }));
  const [submitting, setSubmitting] = useState(false);
  const submitLock = useRef(false);
  const [whatsappLink, setWhatsappLink] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  // Cloudflare Turnstile is heavy (third-party script + challenge iframe), so
  // it only starts loading when the checkout section approaches the viewport
  // or the visitor interacts with the form.
  const checkoutRef = useRef<HTMLElement | null>(null);
  const [captchaReady, setCaptchaReady] = useState(false);

  useEffect(() => {
    if (captchaReady) return;
    const node = checkoutRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setCaptchaReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCaptchaReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [captchaReady]);

  // Keep the cart's delivery estimate in sync with the address form.
  useEffect(() => {
    const id = Number(formData.wilaya);
    if (Number.isInteger(id) && id >= 1 && id <= 69) setDeliveryWilaya(id);
  }, [formData.wilaya, setDeliveryWilaya]);

  useEffect(() => {
    api.paypal.config().then((data) => setPaypalEnabled(Boolean(data.paypal))).catch(() => setPaypalEnabled(false));
    api.slickpay.config().then((data) => setSlickpayEnabled(Boolean(data.slickpay))).catch(() => setSlickpayEnabled(false));
    const params = new URLSearchParams(window.location.search);
    const status = params.get('paypal');
    if (status === 'success') {
      toast.success(t({ ar: 'تم استلام دفع PayPal وتأكيد الطلب.', fr: 'Paiement PayPal reçu, commande confirmée.', en: 'PayPal payment received; order confirmed.' }));
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    } else if (status === 'failed' || status === 'cancelled') {
      toast.error(t({ ar: 'لم يكتمل دفع PayPal. يمكنك المحاولة مرة أخرى أو الدفع عند الاستلام.', fr: 'Paiement PayPal incomplet. Réessayez ou payez à la livraison.', en: 'PayPal payment incomplete. Retry or pay on delivery.' }));
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    }
    const sp = params.get('slickpay');
    if (sp === 'success') {
      toast.success(t({ ar: 'تم استلام دفع SlickPay وتأكيد الطلب.', fr: 'Paiement SlickPay reçu, commande confirmée.', en: 'SlickPay payment received; order confirmed.' }));
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    } else if (sp === 'failed' || sp === 'pending') {
      toast.error(t({ ar: 'لم يكتمل دفع SlickPay. يمكنك المحاولة مرة أخرى أو الدفع عند الاستلام.', fr: 'Paiement SlickPay incomplet. Réessayez ou payez à la livraison.', en: 'SlickPay payment incomplete. Retry or pay on delivery.' }));
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
    }
  }, [t]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'wilaya') {
      const nextMunicipality = getMunicipalities(Number(value))[0]?.id || '1';
      setFormData((prev) => ({ ...prev, wilaya: value, municipality: nextMunicipality }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateCoupon = (code: string) => {
    const raw = localStorage.getItem('aos_coupons');
    if (!raw) return { valid: false, reason: t({ ar: 'الكود غير صحيح', fr: 'Code invalide', en: 'Invalid code' }) };
    let coupons: any[] = [];
    try { coupons = JSON.parse(raw); } catch { return { valid: false, reason: t({ ar: 'خطأ في البيانات', fr: 'Erreur de données', en: 'Data error' }) }; }
    const coupon = coupons.find((c: any) => c.code.toLowerCase() === code.toLowerCase() && c.active);
    if (!coupon) return { valid: false, reason: t({ ar: 'الكود غير موجود أو غير نشط', fr: 'Code inexistant ou inactif', en: 'Code not found or inactive' }) };
    if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) return { valid: false, reason: t({ ar: 'الكود منتهي الصلاحية', fr: 'Code expiré', en: 'Code expired' }) };
    if (coupon.minOrder > 0 && total < coupon.minOrder) return { valid: false, reason: t({ ar: `الحد الأدنى للطلب ${coupon.minOrder.toLocaleString()} د.ج`, fr: `Minimum de commande ${coupon.minOrder.toLocaleString()} DZD`, en: `Min order ${coupon.minOrder.toLocaleString()} DZD` }) };
    let usageData: any[] = [];
    try { const usageRaw = localStorage.getItem('aos_coupon_usage'); usageData = usageRaw ? JSON.parse(usageRaw) : []; } catch { usageData = []; }
    const usage = usageData.find((u: any) => u.code === coupon.code);
    const usedCount = usage?.usedCount || 0;
    if (coupon.maxUses > 0 && usedCount >= coupon.maxUses) return { valid: false, reason: t({ ar: 'الكود استنفذ عدد الاستخدامات', fr: 'Code épuisé', en: 'Code exhausted' }) };
    const discount = coupon.type === 'percentage' ? Math.round(total * (coupon.value / 100)) : coupon.value;
    return { valid: true, discount, type: coupon.type as 'percentage' | 'fixed', code: coupon.code };
  };

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    const result = validateCoupon(couponCode.trim());
    if (result.valid) {
      setAppliedCoupon({
        code: result.code!,
        discount: result.discount!,
        type: result.type as 'percentage' | 'fixed'
      });
      setCouponError('');
      toast.success(t({ ar: 'تم تطبيق الكود!', fr: 'Code appliqué!', en: 'Coupon applied!' }));
    } else {
      setAppliedCoupon(null);
      setCouponError(result.reason || '');
      toast.error(result.reason || '');
    }
  };

  const discountAmount = appliedCoupon ? Math.min(appliedCoupon.discount, total) : 0;
  const grandTotal = total + deliveryFee - discountAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || submitLock.current) return;
    if (items.length === 0) {
      toast.error(t({ ar: 'أضف منتجات إلى السلة أولاً', fr: 'Ajoutez des produits au panier d’abord', en: 'Add items to the cart first' }));
      return;
    }

    if (!formData.fullName || !formData.phone || !formData.address) {
      toast.error(t({ ar: 'الرجاء ملء جميع الحقول', fr: 'Veuillez remplir tous les champs', en: 'Please fill all fields' }));
      return;
    }

    const phoneDigits = formData.phone.replace(/[\s\-.]/g, '').replace(/^(\+213|00213)/, '0');
    if (!/^0[567]\d{8}$/.test(phoneDigits)) {
      toast.error(t({
        ar: 'رقم الهاتف غير صالح. أدخل رقماً جزائرياً مثل 0698765432',
        fr: 'Numéro invalide. Entrez un numéro algérien comme 0698765432',
        en: 'Invalid phone number. Enter an Algerian number like 0698765432',
      }));
      return;
    }
    if (TURNSTILE_ENABLED && !captchaToken) {
      toast.error(t({
        ar: 'أكمل التحقق الأمني أولاً ثم أعد المحاولة.',
        fr: 'Complétez la vérification de sécurité puis réessayez.',
        en: 'Complete the security check first, then try again.',
      }));
      return;
    }
    const normalizedPhone = formData.phone.replace(/[\s\-.]/g, '');

    setSubmitting(true);
    submitLock.current = true;
    try {
      const savedRecord = await saveOrder({
        customer: formData.fullName,
        phone: normalizedPhone,
        email: formData.email.trim(),
        wilaya: wilayas.find((w) => w.id.toString() === formData.wilaya)?.[language === 'ar' ? 'nameAr' : language === 'fr' ? 'nameFr' : 'nameEn'] || '',
        municipality: getMunicipalities(Number(formData.wilaya)).find((m) => m.id === formData.municipality)?.[language === 'ar' ? 'nameAr' : language === 'fr' ? 'nameFr' : 'nameEn'] || '',
        address: formData.address,
        note: '',
        wilayaId: Number(formData.wilaya),
        municipalityId: formData.municipality,
        items: items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
          productId: item.productId,
        })),
        subtotal: total,
        deliveryFee,
        deliveryMethod,
        total: grandTotal,
        source: 'form',
        paymentMethod,
        discount: discountAmount > 0 ? discountAmount : undefined,
        discountCode: appliedCoupon?.code,
        captchaToken: captchaToken || undefined,
      });

      setLastOrder(savedRecord);

      // Online payment: the order is already stored on the server with its
      // verified total; the browser only sends its id to create the hosted
      // checkout, then leaves for the provider approval page.
      if (paymentMethod === 'paypal') {
        const checkout = await api.paypal.checkout({ kind: 'order', ref: savedRecord.id });
        window.location.assign(checkout.checkoutUrl);
        return;
      }
      if (paymentMethod === 'slickpay') {
        const checkout = await api.slickpay.checkout({ kind: 'order', ref: savedRecord.id });
        if (!checkout?.checkoutUrl) throw new Error('Missing SlickPay checkout URL');
        window.location.assign(checkout.checkoutUrl);
        return;
      }

      const wilayaName = wilayas.find((w) => w.id.toString() === formData.wilaya)?.[language === 'ar' ? 'nameAr' : language === 'fr' ? 'nameFr' : 'nameEn'] || '';
      const municipalityName = getMunicipalities(Number(formData.wilaya)).find((m) => m.id === formData.municipality)?.[language === 'ar' ? 'nameAr' : language === 'fr' ? 'nameFr' : 'nameEn'] || '';

      setOrderSummary({
        items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        total: grandTotal,
        deliveryFee,
        deliveryMethod,
        wilaya: wilayaName,
        municipality: municipalityName,
        address: formData.address,
        name: formData.fullName,
        phone: formData.phone,
        discount: discountAmount,
        coupon: appliedCoupon?.code || null,
      });

      void submitOrderToSheet({
        name: formData.fullName,
        phone: normalizedPhone,
        product: items.map((i) => `${i.name} ×${i.quantity}`).join(' + '),
        quantity: items.reduce((s, i) => s + i.quantity, 0),
        address: formData.address,
        email: formData.email,
        wilaya: wilayaName,
        total: grandTotal,
        notes: `المصدر: إتمام الطلب${appliedCoupon ? ` | كود: ${appliedCoupon.code}` : ''}`,
      });

      const paymentLabel = t({ ar: 'عند الاستلام', fr: 'À la livraison', en: 'Cash on delivery' });

      const orderSummary = `
🛒 ${t({ ar: 'ملخص الطلب', fr: 'Résumé de la commande', en: 'Order Summary' })}
━━━━━━━━━━━━━━━━━━━━━
📋 ${t({ ar: 'المنتجات:', fr: 'Produits:', en: 'Products:' })}
${items.map((item) => `• ${item.name} × ${item.quantity}`).join('\n')}
━━━━━━━━━━━━━━━━━━━━━
💰 ${t({ ar: 'المجموع:', fr: 'Total:', en: 'Total:' })} ${formatPrice(total)}
${discountAmount > 0 ? `🎉 ${t({ ar: 'الخصم:', fr: 'Réduction:', en: 'Discount:' })} -${formatPrice(discountAmount)}` : ''}
🚚 ${t({ ar: 'التوصيل:', fr: 'Livraison:', en: 'Delivery:' })} ${formatPrice(deliveryFee)} (${deliveryMethod === 'desk' ? t({ ar: 'مكتب', fr: 'Point relais', en: 'Stop desk' }) : t({ ar: 'منزل', fr: 'Domicile', en: 'Home' })})
📍 ${t({ ar: 'الولاية:', fr: 'Wilaya:', en: 'Wilaya:' })} ${wilayas.find((w) => w.id.toString() === formData.wilaya)?.[language === 'ar' ? 'nameAr' : language === 'fr' ? 'nameFr' : 'nameEn']}
🏙️ ${t({ ar: 'البلدية:', fr: 'Commune:', en: 'Municipality:' })} ${getMunicipalities(Number(formData.wilaya)).find((m) => m.id === formData.municipality)?.[language === 'ar' ? 'nameAr' : language === 'fr' ? 'nameFr' : 'nameEn']}
📌 ${t({ ar: 'العنوان:', fr: 'Adresse:', en: 'Address:' })} ${formData.address}
👤 ${t({ ar: 'الاسم:', fr: 'Nom:', en: 'Name:' })} ${formData.fullName}
☎️ ${t({ ar: 'الهاتف:', fr: 'Téléphone:', en: 'Phone:' })} ${formData.phone}
📧 ${t({ ar: 'البريد:', fr: 'Email:', en: 'Email:' })} ${formData.email}
💳 ${t({ ar: 'الدفع:', fr: 'Paiement:', en: 'Payment:' })} ${paymentLabel}
━━━━━━━━━━━━━━━━━━━━━
    `;

      toast.success(t({ ar: 'تم إرسال الطلب! سيتم التواصل معك قريباً.', fr: 'Commande envoyée! Nous vous contacterons bientôt.', en: 'Order sent! We will contact you soon.' }));

      try {
        // Only celebrate once the order is confirmed; keeping this out of the
        // initial bundle avoids loading the confetti runtime on every visit.
        const { default: confetti } = await import('canvas-confetti');
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (e) {
        if (import.meta.env.DEV) console.warn('Confetti error:', e);
      }

      const whatsappMessage = `${orderSummary}\n\n✅ ${t({ ar: 'سيتم التواصل معك قريباً', fr: 'Nous vous contacterons bientôt', en: 'We will contact you soon' })}`;
      const whatsappNumber = getSiteSettings().contact.phoneInternational;
      setWhatsappLink(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`);

      setSubmitted(true);
      setLastLoyalty({ name: formData.fullName, phone: normalizedPhone, amount: grandTotal });
      setFormData({
        fullName: '',
        phone: '',
        email: '',
        address: '',
        wilaya: '18',
        municipality: getMunicipalities(18)[0]?.id || '1',
      });
      clear();
    } catch (err: any) {
      console.error('[OrderForm] submit failed:', err);
      toast.error(describeOrderError(err, language) || err?.message || t({
        ar: 'تعذر إرسال الطلب. حاول مرة أخرى.',
        fr: 'Impossible d\'envoyer la commande. Réessayez.',
        en: 'Could not send the order. Please try again.',
      }));
    } finally {
      submitLock.current = false;
      setSubmitting(false);
      if (TURNSTILE_ENABLED && captchaToken) {
        setCaptchaToken('');
        setCaptchaReset((value) => value + 1);
      }
    }
  };

  return (
    <section ref={checkoutRef} id="checkout" className="py-20 bg-gradient-to-b from-slate-50/80 to-white/70 dark:from-transparent dark:to-transparent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-center mb-12">
          {t({ ar: 'إتمام الطلب', fr: 'Finaliser la commande', en: 'Checkout' })}
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6 bg-card p-4 sm:p-6 lg:p-8 rounded-2xl shadow-lg border border-border">
              <h3 className="text-2xl font-bold mb-6">
                {t({ ar: 'بيانات التوصيل', fr: 'Données de livraison', en: 'Delivery Info' })}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 mb-2 font-semibold">
                    <Phone className="w-5 h-5 text-primary" />
                    {t({ ar: 'الاسم الكامل', fr: 'Nom complet', en: 'Full Name' })}
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder={t({ ar: 'أدخل اسمك', fr: 'Entrez votre nom', en: 'Enter your name' })}
                    className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-2 font-semibold">
                    <Phone className="w-5 h-5 text-primary" />
                    {t({ ar: 'رقم الهاتف', fr: 'Numéro de téléphone', en: 'Phone Number' })}
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="0698765432"
                    className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-2 font-semibold">
                    <Mail className="w-5 h-5 text-primary" />
                    {t({ ar: 'البريد الإلكتروني', fr: 'E-mail', en: 'Email' })}
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium">
                    {t({ ar: 'الولاية', fr: 'Wilaya', en: 'Wilaya' })}
                    <select
                      name="wilaya"
                      value={formData.wilaya}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      {wilayas.map((w) => (
                        <option key={w.id} value={w.id}>
                          {language === 'ar' ? w.nameAr : language === 'fr' ? w.nameFr : w.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-2 text-sm font-medium">
                    {t({ ar: 'البلدية', fr: 'Commune', en: 'Municipality' })}
                    <select
                      name="municipality"
                      value={formData.municipality}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      {getMunicipalities(Number(formData.wilaya)).map((municipality) => (
                        <option key={municipality.id} value={municipality.id}>
                          {language === 'ar' ? municipality.nameAr : language === 'fr' ? municipality.nameFr : municipality.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-2 font-semibold">
                    <MapPin className="w-5 h-5 text-primary" />
                    {t({ ar: 'العنوان', fr: 'Adresse', en: 'Address' })}
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder={t({ ar: 'أدخل عنوانك الكامل', fr: 'Entrez votre adresse complète', en: 'Enter complete address' })}
                    rows={3}
                    className="w-full px-4 py-3 border border-input rounded-lg bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold text-muted-foreground">
                  {t({ ar: 'طريقة الدفع', fr: 'Moyen de paiement', en: 'Payment method' })}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`flex items-center gap-2 rounded-xl border p-3 text-start text-sm font-semibold transition ${
                      paymentMethod === 'cod' ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'border-border hover:border-primary/30'
                    }`}
                  >
                    <Banknote className="h-5 w-5 shrink-0 text-primary" />
                    {t({ ar: 'الدفع عند الاستلام', fr: 'Paiement à la livraison', en: 'Cash on Delivery' })}
                  </button>
                                    {paypalEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('paypal')}
                      className={`px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                        paymentMethod === 'paypal' ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'border-border hover:border-primary/30'
                      }`}
                    >
                      <CreditCard size={16} className="inline mr-2" />
                      {t({ ar: 'الدفع الآمن عبر PayPal', fr: 'Paiement sécurisé via PayPal', en: 'Secure payment via PayPal' })}
                    </button>
                  )}
                  {slickpayEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('slickpay')}
                      className={`px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                        paymentMethod === 'slickpay' ? 'border-primary bg-primary/5 ring-1 ring-primary/30' : 'border-border hover:border-primary/30'
                      }`}
                    >
                      <CreditCard size={16} className="inline mr-2" />
                      {t({ ar: 'الدفع عبر SlickPay (CIB/Edahabia)', fr: 'Paiement via SlickPay (CIB/Edahabia)', en: 'Pay via SlickPay (CIB/Edahabia)' })}
                    </button>
                  )}
                </div>
              </div>

              <TrustBadges />
              <TurnstileWidget
                language={language}
                onToken={setCaptchaToken}
                resetKey={captchaReset}
                action="order-create"
                className="pt-1"
                show={captchaReady}
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg hover:bg-primary/90 transition-all transform hover:scale-105 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <span className="inline-flex items-center justify-center gap-2">
                  {submitting && (
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  )}
                  {submitting
                    ? t({ ar: 'جارٍ الإرسال...', fr: 'Envoi en cours...', en: 'Sending...' })
                    : t({ ar: 'تأكيد الطلب', fr: 'Confirmer la commande', en: 'Confirm Order' })}
                </span>
              </button>

              {submitted && orderSummary && (
                <div className="bg-gradient-to-br from-emerald-500/10 via-green-500/5 to-transparent border border-emerald-500/30 p-6 rounded-2xl animate-fade-in">
                  <div className="text-center mb-5">
                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                      {t({ ar: 'تم الطلب بنجاح!', fr: 'Commande réussie!', en: 'Order successful!' })}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {t({ ar: 'شكراً لك! سنتصل بك قريباً لتأكيد الطلب.', fr: 'Merci! Nous vous contacterons bientôt.', en: 'Thank you! We will contact you soon.' })}
                    </div>
                  </div>

                  <div className="rounded-xl bg-card/80 border border-border p-4 mb-4 space-y-2.5">
                    <div className="text-xs font-bold text-muted-foreground tracking-normal mb-2">
                      {t({ ar: 'ملخص الطلب', fr: 'Résumé', en: 'Order Summary' })}
                    </div>
                    {orderSummary.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <span>{item.name} × {item.quantity}</span>
                        <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                    {orderSummary.discount > 0 && (
                      <div className="flex justify-between items-center text-sm text-emerald-600">
                        <span>{t({ ar: 'الخصم', fr: 'Remise', en: 'Discount' })}{orderSummary.coupon ? ` (${orderSummary.coupon})` : ''}</span>
                        <span className="font-semibold">-{formatPrice(orderSummary.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-sm">
                      <span>
                        {t({ ar: 'التوصيل', fr: 'Livraison', en: 'Delivery' })}
                        {' · '}
                        {orderSummary.deliveryMethod === 'desk'
                          ? t({ ar: 'مكتب', fr: 'Point relais', en: 'Stop desk' })
                          : t({ ar: 'منزل', fr: 'Domicile', en: 'Home' })}
                      </span>
                      <span className="font-semibold">
                        {orderSummary.deliveryFee === 0
                          ? t({ ar: 'مجاني', fr: 'Gratuit', en: 'Free' })
                          : formatPrice(orderSummary.deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2.5 border-t border-border text-base font-bold">
                      <span>{t({ ar: 'الإجمالي', fr: 'Total', en: 'Total' })}</span>
                      <span className="text-primary">{formatPrice(orderSummary.total)}</span>
                    </div>
                    <div className="pt-2.5 border-t border-border space-y-1.5 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>{t({ ar: 'الولاية', fr: 'Wilaya', en: 'Wilaya' })}</span>
                        <span className="font-medium text-foreground">{orderSummary.wilaya} - {orderSummary.municipality}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t({ ar: 'العنوان', fr: 'Adresse', en: 'Address' })}</span>
                        <span className="font-medium text-foreground text-left max-w-[60%]">{orderSummary.address}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t({ ar: 'الدفع', fr: 'Paiement', en: 'Payment' })}</span>
                        <span className="font-medium text-foreground">{t({ ar: 'عند الاستلام', fr: 'À la livraison', en: 'Cash on delivery' })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {lastOrder && (
                      <button
                        type="button"
                        onClick={async () => {
                          // jsPDF + html2canvas are ~750 KB; load them only
                          // when the customer actually asks for the invoice.
                          const { generateInvoice } = await import('./InvoicePDF');
                          await generateInvoice(lastOrder, language);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-3 text-sm font-bold text-white hover:from-emerald-400 hover:to-green-500 shadow-md transition-all"
                      >
                        <FileText className="w-4 h-4" />
                        {t({ ar: 'الفاتورة PDF', fr: 'Facture PDF', en: 'PDF Invoice' })}
                      </button>
                    )}
                    {whatsappLink && (
                      <a
                        href={whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 px-5 py-3 text-sm font-bold text-white hover:from-green-400 hover:to-emerald-500 shadow-md transition-all"
                      >
                        <Phone className="w-4 h-4" />
                        {t({ ar: 'واتساب', fr: 'WhatsApp', en: 'WhatsApp' })}
                      </a>
                    )}
                  </div>
                </div>
              )}
              {lastLoyalty && (
                <div className="mt-4">
                  <LoyaltyCard phone={lastLoyalty.phone} name={lastLoyalty.name} amount={lastLoyalty.amount} />
                </div>
              )}
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl shadow-lg p-6 border border-border lg:sticky top-20">
              <h3 className="text-xl font-bold mb-6">
                {t({ ar: 'ملخص الطلب', fr: 'Résumé', en: 'Summary' })}
              </h3>

              <div className="space-y-3 max-h-96 overflow-y-auto mb-6 pb-6 border-b border-border">
                {items.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    {t({ ar: 'لا توجد منتجات', fr: 'Aucun produit', en: 'No products' })}
                  </p>
                ) : (
                  items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-sm">
                      <span>{item.name}</span>
                      <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t({ ar: 'العدد:', fr: 'Nombre:', en: 'Items:' })}
                  </span>
                  <span className="font-semibold">{items.length}</span>
                </div>

                {/* Coupon */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-1">
                    <Percent className="w-4 h-4" />
                    {t({ ar: 'كود الخصم', fr: 'Code promo', en: 'Coupon Code' })}
                  </label>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                      <div>
                        <span className="font-bold text-green-700 dark:text-green-400">{appliedCoupon.code}</span>
                        <span className="text-sm text-green-600 dark:text-green-500 mr-2">
                          (-{formatPrice(discountAmount)})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setAppliedCoupon(null); setCouponCode(''); setCouponError(''); }}
                        className="text-destructive hover:text-destructive/80 text-sm font-semibold"
                      >
                        {t({ ar: 'إلغاء', fr: 'Annuler', en: 'Remove' })}
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder={t({ ar: 'أدخل الكود', fr: 'Entrez le code', en: 'Enter code' })}
                        className="flex-1 px-3 py-2 border border-input rounded-lg bg-background text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition"
                      >
                        {t({ ar: 'تطبيق', fr: 'Appliquer', en: 'Apply' })}
                      </button>
                    </div>
                  )}
                  {couponError && <p className="text-xs text-destructive">{couponError}</p>}
                </div>

                {items.length > 0 && <DeliveryCalculator />}

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t({ ar: 'المجموع الفرعي', fr: 'Sous-total', en: 'Subtotal' })}
                  </span>
                  <span className="font-semibold">{formatPrice(total)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
                    <span>{t({ ar: 'الخصم', fr: 'Réduction', en: 'Discount' })}</span>
                    <span className="font-semibold">-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-lg font-bold text-primary border-t border-border pt-3">
                  <span>{t({ ar: 'الإجمالي الكلي:', fr: 'Total général:', en: 'Grand total:' })}</span>
                  <span>{formatPrice(grandTotal)}</span>
                </div>

                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 text-xs text-orange-700 dark:text-orange-400">
                  <p className="font-semibold mb-1">{t({ ar: 'معلومات الشحن', fr: 'Infos livraison', en: 'Shipping Info' })}</p>
                  {t({
                    ar: 'توصيل إلى جميع ولايات الجزائر في 3-5 أيام عمل',
                    fr: 'Livraison à toutes les wilayas d\'Algérie en 3-5 jours',
                    en: 'Delivery to all Algerian provinces in 3-5 business days'
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

