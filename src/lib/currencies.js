// Budget currencies offered on project requests. USD is the default.
export const CURRENCIES = [
  { code: 'usd', label: 'USD $' },
  { code: 'cad', label: 'CAD $' },
  { code: 'gbp', label: 'GBP £' },
  { code: 'eur', label: 'EUR €' },
  { code: 'aud', label: 'AUD $' },
  { code: 'nzd', label: 'NZD $' },
  { code: 'jmd', label: 'JMD $' },
  { code: 'ttd', label: 'TTD $' },
  { code: 'zar', label: 'ZAR R' },
  { code: 'ngn', label: 'NGN ₦' },
  { code: 'inr', label: 'INR ₹' },
  { code: 'aed', label: 'AED د.إ' },
  { code: 'sgd', label: 'SGD $' },
  { code: 'jpy', label: 'JPY ¥' },
  { code: 'chf', label: 'CHF' },
  { code: 'sek', label: 'SEK kr' },
  { code: 'brl', label: 'BRL R$' },
  { code: 'mxn', label: 'MXN $' },
];

export const DEFAULT_CURRENCY = 'usd';

export function currencyCode(value) {
  const code = String(value || '').toLowerCase();
  return CURRENCIES.some((item) => item.code === code) ? code : DEFAULT_CURRENCY;
}

export function currencyName(code) {
  return currencyCode(code).toUpperCase();
}