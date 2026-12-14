export interface CurrencyOption {
  code: 'COP' | 'USD' | 'EUR' | 'GBP' | 'JPY';
  label: string;
  country: string;
  flag: string;
  symbol: string;
  /** Conversion multiplier from base COP pesos */
  rateFromCop: number;
  decimals: number;
}

export const FREE_SHIPPING_THRESHOLD_COP = 350000;
export const STANDARD_SHIPPING_COP = 20000;

export const CURRENCIES: CurrencyOption[] = [
  {
    code: 'COP',
    label: 'Colombia (COP $)',
    country: 'Colombia',
    flag: '🇨🇴',
    symbol: 'COP ',
    rateFromCop: 1,
    decimals: 0,
  },
  {
    code: 'USD',
    label: 'United States (USD $)',
    country: 'United States',
    flag: '🇺🇸',
    symbol: '$',
    rateFromCop: 1 / 4250,
    decimals: 2,
  },
  {
    code: 'EUR',
    label: 'European Union (EUR €)',
    country: 'European Union',
    flag: '🇪🇺',
    symbol: '€',
    rateFromCop: 0.92 / 4250,
    decimals: 2,
  },
  {
    code: 'GBP',
    label: 'United Kingdom (GBP £)',
    country: 'United Kingdom',
    flag: '🇬🇧',
    symbol: '£',
    rateFromCop: 0.79 / 4250,
    decimals: 2,
  },
  {
    code: 'JPY',
    label: 'Japan (JPY ¥)',
    country: 'Japan',
    flag: '🇯🇵',
    symbol: '¥',
    rateFromCop: 152 / 4250,
    decimals: 0,
  },
];

export function formatPrice(copAmount: number, currency: CurrencyOption): string {
  if (currency.code === 'COP') {
    if (copAmount >= 1000) {
      const thousands = copAmount / 1000;
      const formattedK = Number.isInteger(thousands)
        ? String(thousands)
        : String(Number(thousands.toFixed(1)));
      return `COP ${formattedK}k`;
    }
    return `COP ${Math.round(copAmount)}`;
  }

  const converted = copAmount * currency.rateFromCop;
  if (currency.code === 'JPY') {
    return `${currency.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${currency.symbol}${converted.toLocaleString('en-US', {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  })}`;
}

export const ANNOUNCEMENTS = [
  'KROMA SPORTS DROP 04 — LIVE NOW',
  'ACCESSORIES BOGO — BUY ONE, GET ONE FREE · LIMIT 2 PER CART',
  'FREE EXPRESS SHIPPING ON ORDERS OVER COP 350k',
];

export const POLICY_CONTENT: Record<string, { title: string; body: string[] }> = {
  'Privacy Policy': {
    title: 'PRIVACY POLICY',
    body: [
      'KROMA collects only the information necessary to fulfill orders, verify drop authenticity, and deliver shipping notifications.',
      'Payment details are encrypted and never stored on KROMA servers. You may request deletion of your customer record at any time via support@kroma-archive.com.',
    ],
  },
  'Refund Policy': {
    title: 'REFUND POLICY',
    body: [
      'All KROMA Sports, Capsule, and Studios releases are produced in strictly limited numbered runs. All sales are final.',
      'If an item arrives damaged or defective, contact our studio within 7 days of delivery with your order number and photos for an immediate replacement or store credit.',
    ],
  },
  'Shipping Policy': {
    title: 'SHIPPING POLICY',
    body: [
      'Please allow 3–7 business days for order processing on limited drop releases across Colombia.',
      'Orders over COP 350k qualify automatically for complimentary express courier shipping.',
    ],
  },
  'Terms of Service': {
    title: 'TERMS OF SERVICE',
    body: [
      'By accessing KROMA, you agree to purchase limits per household on capsule and sports drops. Automated bot checkouts are automatically cancelled and refunded.',
      'All designs, graphics, silhouettes, and brand marks are exclusive intellectual property of KROMA Studios.',
    ],
  },
  'Contact Us': {
    title: 'CONTACT US',
    body: [
      'Client Services: support@kroma-archive.com',
      'Press & Archive Inquiries: studio@kroma-archive.com',
      'Operating Hours: Monday – Friday, 9:00 AM – 6:00 PM COT.',
    ],
  },
  Stockists: {
    title: 'OFFICIAL STOCKISTS',
    body: [
      'KROMA ARCHIVE — BOGOTÁ, ZONA T',
      'KROMA STUDIO — MEDELLÍN, EL POBLADO',
      'KROMA POP-UP — CARTAGENA, CENTRO HISTÓRICO',
    ],
  },
};
