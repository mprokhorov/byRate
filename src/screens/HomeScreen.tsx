import type { CryptoCoin, NbrbRate } from '../types';
import {
  formatDateTime,
  formatDelta,
  formatNum,
  formatShortDate,
  getCurrencyDisplayName,
} from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { FlagIcon, RefreshIcon } from '../components/Icons';

interface HomeScreenProps {
  rates: NbrbRate[];
  favoriteCurrencies: string[];
  crypto: CryptoCoin[];
  favoriteCrypto: string[];
  cryptoUpdatedAt: string | null;
  loading: boolean;
  onRefresh: () => void;
  onOpenFavorites: () => void;
  onSelectCurrencyChart: (code: string) => void;
  onOpenCryptoTab: () => void;
}

export function HomeScreen({
  rates,
  favoriteCurrencies,
  crypto,
  favoriteCrypto,
  cryptoUpdatedAt,
  loading,
  onRefresh,
  onOpenFavorites,
  onSelectCurrencyChart,
  onOpenCryptoTab,
}: HomeScreenProps) {
  const rateMap = new Map(rates.map((r) => [r.code, r]));
  const visibleRates = favoriteCurrencies
    .map((code) => rateMap.get(code))
    .filter((r): r is NbrbRate => Boolean(r));

  const visibleCrypto = crypto.filter((c) => favoriteCrypto.includes(c.symbol));
  const rateDate = visibleRates[0]?.date ? formatShortDate(visibleRates[0].date) : null;

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <div className="country-pill" title="Беларусь (НБРБ)">
            <FlagIcon code="BYN" size={26} />
            <span>BY</span>
            {rateDate && <span className="pill-sub-dot">· {rateDate}</span>}
          </div>
          <div className="top-bar-actions">
            <button
              type="button"
              className={`glass-icon-btn ${loading ? 'is-spinning' : ''}`}
              onClick={() => {
                triggerHaptic('light');
                onRefresh();
              }}
              aria-label="Обновить курсы"
            >
              <RefreshIcon size={17} />
            </button>
            <button
              type="button"
              className="glass-pill-btn"
              onClick={() => {
                triggerHaptic('selection');
                onOpenFavorites();
              }}
            >
              Изменить
            </button>
          </div>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">Главная</h1>

        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Курсы валют</h2>
            <span className="section-badge">НБРБ</span>
          </div>

          <div className="card-stack">
            {visibleRates.length === 0 ? (
              <div className="rate-card skeleton-card">
                <div className="skeleton-line wide" />
                <div className="skeleton-line short" />
              </div>
            ) : (
              visibleRates.map((r, idx) => {
                const unitRate = r.rate / (r.scale || 1);
                const unitDiff = r.diff / (r.scale || 1);
                const deltaClass =
                  unitDiff > 0 ? 'delta-up' : unitDiff < 0 ? 'delta-down' : 'delta-flat';
                return (
                  <button
                    key={r.code}
                    type="button"
                    className="rate-card interactive stagger-card"
                    style={{ '--i': Math.min(idx, 8) } as React.CSSProperties}
                    onClick={() => {
                      triggerHaptic('selection');
                      onSelectCurrencyChart(r.code);
                    }}
                  >
                    <div className="rate-card-left">
                      <span className="icon-halo">
                        <FlagIcon code={r.code} size={44} />
                      </span>
                      <div className="rate-card-meta">
                        <span className="rate-code">{r.code}</span>
                        <span className="rate-subname">
                          {getCurrencyDisplayName(r.code, r.name)}
                        </span>
                      </div>
                    </div>
                    <div className="rate-card-right">
                      <span className="rate-date">{formatShortDate(r.date)}</span>
                      <span className="rate-value tabular-nums">
                        {formatNum(unitRate, 4)} Br
                      </span>
                      <span className={`delta-pill tabular-nums ${deltaClass}`}>
                        {formatDelta(unitDiff, 'Br', 4)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Криптовалюта</h2>
            <button
              type="button"
              className="section-link"
              onClick={() => {
                triggerHaptic('selection');
                onOpenCryptoTab();
              }}
            >
              Все
            </button>
          </div>

          <div className="card-stack">
            {visibleCrypto.map((coin) => {
              const deltaClass =
                coin.change24h > 0
                  ? 'delta-up'
                  : coin.change24h < 0
                    ? 'delta-down'
                    : 'delta-flat';
              const dec = coin.price >= 100 ? 2 : 4;
              return (
                <button
                  key={coin.id}
                  type="button"
                  className="rate-card interactive"
                  onClick={() => {
                    triggerHaptic('selection');
                    onOpenCryptoTab();
                  }}
                >
                  <div className="rate-card-left">
                    <span className="icon-halo">
                      {coin.image ? (
                        <img
                          src={coin.image}
                          alt={coin.symbol}
                          className="coin-avatar"
                          loading="lazy"
                        />
                      ) : (
                        <div className="coin-avatar-fallback">{coin.symbol.slice(0, 3)}</div>
                      )}
                    </span>
                    <div className="rate-card-meta">
                      <span className="rate-code">{coin.symbol}</span>
                      <span className="rate-subname">{coin.name}</span>
                    </div>
                  </div>
                  <div className="rate-card-right">
                    <span className="rate-date">{formatDateTime(cryptoUpdatedAt)}</span>
                    <span className="rate-value tabular-nums">
                      {formatNum(coin.price, dec)} $
                    </span>
                    <span className={`delta-pill tabular-nums ${deltaClass}`}>
                      {formatDelta(coin.change24h, '$', dec)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
