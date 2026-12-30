'use client';

import { PAYMENT_GATEWAYS, PaymentMethod, getPaymentLabel } from '../utils/paymentProvider';
import { useLanguage } from '../contexts/LanguageContext';
import { PaymentMethodsUltra, type PaymentMethodOption } from './PaymentMethodsUltra';

interface Props {
  selectedMethod: PaymentMethod | null;
  onSelect: (methodId: PaymentMethod) => void;
}

// Flat tag per payment method; `colors` is kept for the shared option shape.
const CARD_STYLE: Record<PaymentMethod, { colors: [string, string]; tag: string }> = {
  cod: { colors: ['#052319', '#14825a'], tag: 'دج' },
  cib: { colors: ['#050a18', '#294b9a'], tag: 'CIB' },
  dzapi: { colors: ['#2b1670', '#7a4fe0'], tag: 'DZAPI' },
  paypal: { colors: ['#031232', '#0a74b8'], tag: 'PayPal' },
};

export function PaymentMethodSelector({ selectedMethod, onSelect }: Props) {
  const { t, language } = useLanguage();
  const title = t({ ar: 'اختر طريقة الدفع', fr: 'Choisissez le moyen de paiement', en: 'Choose payment method' });
  const feeLabel = t({ ar: 'رسوم', fr: 'de frais', en: 'fees' });
  const soonLabel = t({ ar: 'قريباً', fr: 'Bientôt', en: 'Coming soon' });
  const cashNote = t({
    ar: 'ادفع نقداً عند الاستلام',
    fr: 'Payez en espèces à la livraison',
    en: 'Pay cash on delivery',
  });

  const options: PaymentMethodOption<PaymentMethod>[] = PAYMENT_GATEWAYS.map((gateway) => {
    const style = CARD_STYLE[gateway.id];
    const fee = gateway.fees.percentage || 0;
    const isCash = gateway.id === 'cod';
    return {
      id: gateway.id,
      label: getPaymentLabel(gateway.id, language),
      description: gateway.description[language] || gateway.description.en,
      colors: style.colors,
      tag: style.tag,
      fee: fee > 0 ? `~${fee}% ${feeLabel}` : undefined,
      badge: gateway.available ? undefined : soonLabel,
      disabled: !gateway.available,
      cash: isCash
        ? { currency: language === 'ar' ? 'دج' : 'DA', note: cashNote }
        : undefined,
    };
  });

  return (
    <PaymentMethodsUltra
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      title={title}
      hint={t({ ar: 'اختر طريقة الدفع المناسبة لك', fr: 'Choisissez le moyen de paiement qui vous convient', en: 'Choose the payment method that suits you' })}
      holder={t({ ar: 'اسم الزبون', fr: 'Nom du client', en: 'Your name' })}
      footer={t({
        ar: 'اختر الطريقة المفضلة لديك وسنتواصل معك لتأكيد الدفع',
        fr: 'Choisissez votre moyen de paiement préféré et nous vous contacterons pour confirmer',
        en: 'Choose your preferred payment method and we will contact you to confirm',
      })}
      options={options}
      selected={selectedMethod}
      onSelect={onSelect}
    />
  );
}
