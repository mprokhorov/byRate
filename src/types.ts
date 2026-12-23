export type MainTab = 'home' | 'banks' | 'crypto' | 'converter' | 'more';

export type MoreSubpage =
  | null
  | 'all-rates'
  | 'chart'
  | 'commodities'
  | 'archive'
  | 'stocks'
  | 'settings';

export type ThemeMode = 'dark' | 'light' | 'system';

export interface NbrbRate {
  id: number;
  code: string;
  name: string;
  scale: number;
  rate: number;
  diff: number;
  diffPct: number;
  date: string;
}

export interface NbrbPayload {
  date: string;
  updatedAt: string;
  rates: NbrbRate[];
}

export interface ChartPoint {
  date: string;
  rate: number;
}

export interface BankPair {
  buy: number;
  sell: number;
}

export interface BankRate {
  id: string;
  name: string;
  short: string;
  accent: string;
  live: boolean;
  updatedAt: string | null;
  usd: BankPair;
  eur: BankPair;
  rub: BankPair;
}

export interface BanksPayload {
  updatedAt: string;
  liveCount: number;
  banks: BankRate[];
}

export interface CryptoCoin {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  changePct24h: number;
  image: string;
  marketCap?: number;
}

export interface CryptoPayload {
  updatedAt: string;
  source: string;
  coins: CryptoCoin[];
}

export interface MarketItem {
  symbol: string;
  code?: string;
  name: string;
  ruName?: string;
  unit?: string;
  accent: string;
  price: number;
  diff: number;
  diffPct: number;
  live: boolean;
}

export interface MarketsPayload {
  type: 'commodities' | 'stocks';
  updatedAt: string;
  items: MarketItem[];
}

export interface AppSettings {
  themeMode: ThemeMode;
  hapticsEnabled: boolean;
  favoriteCurrencies: string[];
  favoriteCrypto: string[];
  converterCurrencies: string[];
}
