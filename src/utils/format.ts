export const CURRENCY_SYMBOLS: Record<string, string> = {
  BYN: 'BYN',
  USD: '$',
  EUR: '€',
  RUB: '₽',
  GBP: '£',
  PLN: 'zł',
  CHF: '₣',
  CNY: '¥',
  JPY: '¥',
  AED: 'Dh',
  AMD: '֏',
  AUD: '$',
  BRL: 'R$',
  CAD: '$',
  CZK: 'Kč',
  DKK: 'kr',
  KZT: '₸',
  NOK: 'kr',
  SEK: 'kr',
  TRY: '₺',
  UAH: '₴',
  GEL: '₾',
  INR: '₹',
  KRW: '₩',
  SGD: '$',
  NZD: '$',
  MDL: 'L',
  KGS: 'с',
  VND: '₫',
  IRR: 'Rl',
  ISK: 'kr',
  KWD: 'KD',
  XDR: 'XDR',
  BGN: 'лв',
  HUF: 'Ft',
  RON: 'lei',
  RSD: 'din',
  TJS: 'SM',
  UZS: 'soʻm',
  AZN: '₼',
  HKD: '$',
  THB: '฿',
  MXN: '$',
  ZAR: 'R',
  ILS: '₪',
};

export const CURRENCY_SINGULAR_NAMES: Record<string, string> = {
  BYN: 'Белорусский рубль',
  USD: 'Доллар США',
  EUR: 'Евро',
  RUB: 'Российский рубль',
  GBP: 'Британский фунт стерлингов',
  PLN: 'Польский злотый',
  CHF: 'Швейцарский франк',
  CNY: 'Китайский юань',
  JPY: 'Японская иена',
  AED: 'Дирхам ОАЭ',
  AMD: 'Армянский драм',
  AUD: 'Австралийский доллар',
  BRL: 'Бразильский реал',
  CAD: 'Канадский доллар',
  CZK: 'Чешская крона',
  DKK: 'Датская крона',
  KZT: 'Казахстанский тенге',
  NOK: 'Норвежская крона',
  SEK: 'Шведская крона',
  TRY: 'Турецкая лира',
  UAH: 'Украинская гривна',
  GEL: 'Грузинский лари',
  INR: 'Индийская рупия',
  KRW: 'Южнокорейская вона',
  SGD: 'Сингапурский доллар',
  NZD: 'Новозеландский доллар',
  MDL: 'Молдавский лей',
  KGS: 'Киргизский сом',
  VND: 'Вьетнамский донг',
  IRR: 'Иранский риал',
  ISK: 'Исландская крона',
  KWD: 'Кувейтский динар',
  XDR: 'СДР (МВФ)',
  BGN: 'Болгарский лев',
  HUF: 'Венгерский форинт',
  RON: 'Румынский лей',
  RSD: 'Сербский динар',
  TJS: 'Таджикский сомони',
  UZS: 'Узбекский сум',
  AZN: 'Азербайджанский манат',
  HKD: 'Гонконгский доллар',
  THB: 'Тайский бат',
  MXN: 'Мексиканское песо',
  ZAR: 'Южноафриканский рэнд',
  ILS: 'Израильский шекель',
};

export function getCurrencyDisplayName(code: string, fallback?: string): string {
  return CURRENCY_SINGULAR_NAMES[code] || fallback || code;
}

export function getCurrencySymbol(code: string): string {
  return CURRENCY_SYMBOLS[code] || code;
}

/**
 * Formats numbers in Russian/Belarusian convention:
 * space as thousands separator, comma as decimal separator, no trailing zeroes.
 */
export function formatNum(value: number, maxDecimals = 4, minDecimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  const fixed = value.toFixed(maxDecimals);
  const [intPart, rawFrac = ''] = fixed.split('.');
  let frac = rawFrac.replace(/0+$/, '');
  if (frac.length < minDecimals) {
    frac = frac.padEnd(minDecimals, '0');
  }
  const intFormatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return frac ? `${intFormatted},${frac}` : intFormatted;
}

export function formatDelta(value: number, suffix = '', maxDecimals = 4): string {
  const tail = suffix ? `\u00A0${suffix}` : '';
  if (!Number.isFinite(value) || Math.abs(value) < 1e-6) {
    return `0${tail}`;
  }
  const decimals = Math.abs(value) < 0.0001 ? 5 : maxDecimals;
  const formatted = formatNum(Math.abs(value), decimals);
  if (formatted === '0') return `0${tail}`;
  const sign = value > 0 ? '+' : '−';
  return `${sign}${formatted}${tail}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate || isoDate.length < 10) return isoDate;
  const [y, m, d] = isoDate.slice(0, 10).split('-');
  return `${d}.${m}.${y}`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  const d = String(dt.getDate()).padStart(2, '0');
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const y = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${d}.${m}.${y} ${hh}:${mm}`;
}

export function getTodayIsoMinsk(): string {
  const minsk = new Date(Date.now() + 3 * 3600 * 1000);
  const y = minsk.getUTCFullYear();
  const m = String(minsk.getUTCMonth() + 1).padStart(2, '0');
  const d = String(minsk.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
