// Vercel Serverless Function: Commodities (Ресурсы) and Stocks (Акции) via Yahoo Finance
const COMMODITIES = [
  { symbol: 'GC=F', code: 'XAU', name: 'Gold', ruName: 'Золото', unit: 'oz', accent: '#F5B800', fallbackPrice: 3602.3, fallbackDiff: 3.54 },
  { symbol: 'PL=F', code: 'XPT', name: 'Platinum', ruName: 'Платина', unit: 'oz', accent: '#CBD5E1', fallbackPrice: 1324.5, fallbackDiff: 13.5 },
  { symbol: 'PA=F', code: 'XPD', name: 'Palladium', ruName: 'Палладий', unit: 'oz', accent: '#94A3B8', fallbackPrice: 897.92, fallbackDiff: 8.51 },
  { symbol: 'SI=F', code: 'XAG', name: 'Silver', ruName: 'Серебро', unit: 'oz', accent: '#E2E8F0', fallbackPrice: 41.33, fallbackDiff: -0.23 },
  { symbol: 'HG=F', code: 'HG', name: 'Copper', ruName: 'Медь', unit: 'lb', accent: '#D97742', fallbackPrice: 5.4, fallbackDiff: -0.03 },
  { symbol: 'BZ=F', code: 'BRENT', name: 'Brent', ruName: 'Нефть Brent', unit: 'bbl', accent: '#334155', fallbackPrice: 90.88, fallbackDiff: -3.07 },
  { symbol: 'CL=F', code: 'WTI', name: 'WTI', ruName: 'Нефть WTI', unit: 'bbl', accent: '#475569', fallbackPrice: 81.49, fallbackDiff: -2.14 },
  { symbol: 'NG=F', code: 'NG', name: 'Natural Gas', ruName: 'Природный газ', unit: 'MMBtu', accent: '#0EA5E9', fallbackPrice: 3.52, fallbackDiff: 0.08 },
];

const STOCKS = [
  { symbol: 'AA', name: 'Alcoa Inc', accent: '#1D4ED8', fallbackPrice: 40.82, fallbackDiff: 0 },
  { symbol: 'AAPL', name: 'Apple Inc.', accent: '#111827', fallbackPrice: 341.59, fallbackDiff: -0.32 },
  { symbol: 'ADBE', name: 'Adobe Systems Inc.', accent: '#E11D48', fallbackPrice: 205.92, fallbackDiff: 3.35 },
  { symbol: 'AIG', name: 'American International Group', accent: '#1E40AF', fallbackPrice: 75.86, fallbackDiff: 0.57 },
  { symbol: 'AMD', name: 'Advanced Micro Devices, Inc.', accent: '#18181B', fallbackPrice: 504.88, fallbackDiff: 0 },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.', accent: '#F59E0B', fallbackPrice: 272.78, fallbackDiff: 3.4 },
  { symbol: 'AXP', name: 'American Express Company', accent: '#0284C7', fallbackPrice: 300.31, fallbackDiff: 0.81 },
  { symbol: 'BA', name: 'The Boeing Company', accent: '#0369A1', fallbackPrice: 160.99, fallbackDiff: -1.12 },
  { symbol: 'BAC', name: 'Bank of America Corp.', accent: '#DC2626', fallbackPrice: 46.54, fallbackDiff: 0.24 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', accent: '#2563EB', fallbackPrice: 214.2, fallbackDiff: 1.85 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', accent: '#0EA5E9', fallbackPrice: 468.1, fallbackDiff: 2.1 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', accent: '#16A34A', fallbackPrice: 148.65, fallbackDiff: 4.12 },
  { symbol: 'TSLA', name: 'Tesla, Inc.', accent: '#DC2626', fallbackPrice: 312.4, fallbackDiff: -2.8 },
  { symbol: 'META', name: 'Meta Platforms, Inc.', accent: '#2563EB', fallbackPrice: 612.3, fallbackDiff: 5.4 },
  { symbol: 'NFLX', name: 'Netflix, Inc.', accent: '#B91C1C', fallbackPrice: 892.5, fallbackDiff: 6.2 },
  { symbol: 'V', name: 'Visa Inc.', accent: '#1D4ED8', fallbackPrice: 318.9, fallbackDiff: 1.15 },
];

async function fetchYahooQuote(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=2d`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; byRate/1.0)' },
    signal: AbortSignal.timeout(5500),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const meta = data?.chart?.result?.[0]?.meta;
  if (!meta || typeof meta.regularMarketPrice !== 'number') {
    throw new Error('No quote meta');
  }
  const price = Number(meta.regularMarketPrice);
  const prevClose = Number(meta.chartPreviousClose || meta.previousClose || price);
  const diff = Number((price - prevClose).toFixed(2));
  const diffPct = prevClose > 0 ? Number((((price - prevClose) / prevClose) * 100).toFixed(2)) : 0;
  return { price, diff, diffPct };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600');

  const type = String(req.query.type || 'commodities');
  const list = type === 'stocks' ? STOCKS : COMMODITIES;

  const settled = await Promise.allSettled(list.map((item) => fetchYahooQuote(item.symbol)));

  const items = list.map((item, idx) => {
    const r = settled[idx];
    if (r.status === 'fulfilled') {
      return {
        ...item,
        price: r.value.price,
        diff: r.value.diff,
        diffPct: r.value.diffPct,
        live: true,
      };
    }
    const diffPct =
      item.fallbackPrice > 0
        ? Number(((item.fallbackDiff / item.fallbackPrice) * 100).toFixed(2))
        : 0;
    return {
      ...item,
      price: item.fallbackPrice,
      diff: item.fallbackDiff,
      diffPct,
      live: false,
    };
  });

  return res.status(200).json({
    type,
    updatedAt: new Date().toISOString(),
    items,
  });
}
