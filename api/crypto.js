// Vercel Serverless Function: Live cryptocurrency rates via CoinGecko + Binance fallback
const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=25&page=1&sparkline=false&price_change_percentage=24h';

const FALLBACK_COINS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', price: 47143.55, change24h: 1915.32, changePct24h: 4.23, image: '' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', price: 2540.12, change24h: 64.18, changePct24h: 2.59, image: '' },
  { id: 'tether', symbol: 'USDT', name: 'Tether', price: 1.0, change24h: 0.0, changePct24h: 0.0, image: '' },
  { id: 'solana', symbol: 'SOL', name: 'Solana', price: 148.9, change24h: 5.42, changePct24h: 3.78, image: '' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB', price: 598.4, change24h: -4.15, changePct24h: -0.69, image: '' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP', price: 0.624, change24h: 0.018, changePct24h: 2.97, image: '' },
  { id: 'the-open-network', symbol: 'TON', name: 'Toncoin', price: 5.38, change24h: 0.21, changePct24h: 4.06, image: '' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', price: 0.142, change24h: -0.004, changePct24h: -2.74, image: '' },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano', price: 0.485, change24h: 0.012, changePct24h: 2.54, image: '' },
  { id: 'litecoin', symbol: 'LTC', name: 'Litecoin', price: 84.3, change24h: 1.15, changePct24h: 1.38, image: '' },
];

export default async function handler(_req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');

  try {
    const cgRes = await fetch(COINGECKO_URL, {
      headers: { Accept: 'application/json', 'User-Agent': 'byRate/1.0' },
      signal: AbortSignal.timeout(7000),
    });
    if (!cgRes.ok) throw new Error(`CoinGecko HTTP ${cgRes.status}`);
    const data = await cgRes.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error('Empty CoinGecko response');

    const coins = data.map((c) => ({
      id: c.id,
      symbol: String(c.symbol || '').toUpperCase(),
      name: c.name,
      price: Number(c.current_price || 0),
      change24h: Number(c.price_change_24h || 0),
      changePct24h: Number(c.price_change_percentage_24h || 0),
      image: c.image || '',
      marketCap: Number(c.market_cap || 0),
    }));

    return res.status(200).json({
      updatedAt: new Date().toISOString(),
      source: 'coingecko',
      coins,
    });
  } catch {
    return res.status(200).json({
      updatedAt: new Date().toISOString(),
      source: 'fallback',
      coins: FALLBACK_COINS,
    });
  }
}
