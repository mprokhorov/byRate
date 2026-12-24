// Vercel Serverless Function: NBRB official exchange rates, archive & dynamics
const NBRB_BASE = 'https://api.nbrb.by/exrates/rates';

function formatIsoDate(d) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(isoDate, delta) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return formatIsoDate(dt);
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'byRate/1.0' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const action = String(req.query.action || 'rates');

  try {
    if (action === 'dynamics') {
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
      const curId = Number(req.query.curId || 431);
      const days = Math.min(365, Math.max(7, Number(req.query.days || 30)));
      const now = new Date();
      // Use Minsk time (UTC+3)
      const minskNow = new Date(now.getTime() + 3 * 3600 * 1000);
      const endDate = formatIsoDate(minskNow);
      const startDate = addDays(endDate, -days);
      const data = await fetchJson(
        `${NBRB_BASE}/dynamics/${curId}?startdate=${startDate}&enddate=${endDate}`
      );
      return res.status(200).json({
        curId,
        startDate,
        endDate,
        points: Array.isArray(data)
          ? data.map((p) => ({
              date: String(p.Date).slice(0, 10),
              rate: Number(p.Cur_OfficialRate),
            }))
          : [],
      });
    }

    // Default: rates for a specific date (or latest available: tomorrow if published, else today)
    const requestedDate = req.query.date ? String(req.query.date).slice(0, 10) : null;
    const minskNow = new Date(Date.now() + 3 * 3600 * 1000);
    const todayIso = formatIsoDate(minskNow);
    const tomorrowIso = addDays(todayIso, 1);

    if (requestedDate && requestedDate < todayIso) {
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    } else {
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
    }

    let targetDate = requestedDate || todayIso;
    let currentRates = null;

    if (!requestedDate) {
      // Try tomorrow first (NBRB publishes next-day rates after ~13:00 Minsk time)
      try {
        const nextRates = await fetchJson(`${NBRB_BASE}?ondate=${tomorrowIso}&periodicity=0`);
        if (Array.isArray(nextRates) && nextRates.length > 0) {
          currentRates = nextRates;
          targetDate = tomorrowIso;
        }
      } catch {
        // Ignore if tomorrow's rates are not yet published
      }
    }

    if (!currentRates) {
      currentRates = await fetchJson(`${NBRB_BASE}?ondate=${targetDate}&periodicity=0`);
    }

    const prevDate = addDays(targetDate, -1);
    let prevMap = new Map();
    try {
      const prevRates = await fetchJson(`${NBRB_BASE}?ondate=${prevDate}&periodicity=0`);
      if (Array.isArray(prevRates)) {
        prevMap = new Map(prevRates.map((r) => [r.Cur_Abbreviation, Number(r.Cur_OfficialRate)]));
      }
    } catch {
      // Delta falls back to 0 if previous day unavailable
    }

    const rates = (Array.isArray(currentRates) ? currentRates : []).map((r) => {
      const rate = Number(r.Cur_OfficialRate);
      const prev = prevMap.get(r.Cur_Abbreviation);
      const diff = typeof prev === 'number' ? Number((rate - prev).toFixed(4)) : 0;
      const diffPct =
        typeof prev === 'number' && prev > 0 ? Number((((rate - prev) / prev) * 100).toFixed(2)) : 0;
      return {
        id: r.Cur_ID,
        code: r.Cur_Abbreviation,
        name: r.Cur_Name,
        scale: r.Cur_Scale,
        rate,
        diff,
        diffPct,
        date: String(r.Date).slice(0, 10),
      };
    });

    return res.status(200).json({
      date: targetDate,
      updatedAt: new Date().toISOString(),
      rates,
    });
  } catch (err) {
    return res.status(502).json({ error: 'NBRB API unavailable', detail: String(err) });
  }
}
