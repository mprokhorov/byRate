import type {
  BanksPayload,
  ChartPoint,
  CryptoPayload,
  MarketsPayload,
  NbrbPayload,
} from '../types';
import { cacheGet, cacheSet } from './cache';

async function fetchJsonWithCache<T>(url: string, cacheKey: string): Promise<T> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as T;
    void cacheSet(cacheKey, data);
    return data;
  } catch (err) {
    const cached = await cacheGet<T>(cacheKey);
    if (cached) return cached;
    throw err;
  }
}

export function fetchNbrbRates(date?: string): Promise<NbrbPayload> {
  const qs = date ? `?action=rates&date=${encodeURIComponent(date)}` : '?action=rates';
  const key = date ? `nbrb_rates_${date}` : 'nbrb_rates_latest';
  return fetchJsonWithCache<NbrbPayload>(`/api/nbrb${qs}`, key);
}

export async function fetchNbrbDynamics(
  curId: number,
  days: number
): Promise<{ points: ChartPoint[] }> {
  const key = `nbrb_dyn_${curId}_${days}`;
  return fetchJsonWithCache<{ points: ChartPoint[] }>(
    `/api/nbrb?action=dynamics&curId=${curId}&days=${days}`,
    key
  );
}

export function fetchBankRates(): Promise<BanksPayload> {
  return fetchJsonWithCache<BanksPayload>('/api/banks', 'banks_latest');
}

export function fetchCryptoRates(): Promise<CryptoPayload> {
  return fetchJsonWithCache<CryptoPayload>('/api/crypto', 'crypto_latest');
}

export function fetchMarkets(type: 'commodities' | 'stocks'): Promise<MarketsPayload> {
  return fetchJsonWithCache<MarketsPayload>(`/api/markets?type=${type}`, `markets_${type}`);
}
