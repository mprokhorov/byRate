import type { CryptoCoin, NbrbRate } from '../types';
import {
  formatDateTime,
  formatDelta,
  formatNum,
  formatShortDate,
  getCurrencyDisplayName,
} from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { BynSymbol, FlagIcon, RefreshIcon, SettingsIcon } from '../components/Icons';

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
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-left">
            <h1 className="zen-header-title">Главная</h1>
            {rateDate && <span className="zen-header-sub">На {rateDate}</span>}
          </div>
          <div className="top-bar-actions">
            <button
              type="button"
              className={`zen-icon-btn ${loading ? 'is-spinning' : ''}`}
              onClick={() => {
                triggerHaptic('light');
                onRefresh();
              }}
              aria-label="Обновить курсы"
              title="Обновить"
            >
              <RefreshIcon size={19} />
            </button>
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('selection');
                onOpenFavorites();
              }}
              aria-label="Настроить избранное"
              title="Настроить избранное"
            >
              <SettingsIcon size={19} />
            </button>
          </div>
        </div>
      </header>

      <div className="screen-content">
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Курсы валют</h2>
            <span className="zen-outline-tag">
              <FlagIcon code="BYN" size={14} />
              <span>Беларусь</span>
            </span>
          </div>

          <div className="adaptive-grid cols-3">
            {visibleRates.length === 0 ? (
              <div className="zen-card skeleton-card">
                <div className="skeleton-line wide" />
                <div className="skeleton-line short" />
              </div>
            ) : (
              visibleRates.map((r, idx) => {
                const unitRate = r.rate / (r.scale || 1);
                const unitDiff = r.diff / (r.scale || 1);
                const deltaClass =
                  unitDiff > 0 ? 'delta-up' : unitDiff < 0 ? 'delta-down' : 'delta-flat';
                const barWidth = Math.min(100, Math.max(12, Math.abs(r.diffPct) * 32));
                return (
                  <button
                    key={r.code}
                    type="button"
                    className="zen-card interactive stagger-card"
                    style={{ '--i': Math.min(idx, 8) } as React.CSSProperties}
                    onClick={() => {
                      triggerHaptic('selection');
                      onSelectCurrencyChart(r.code);
                    }}
                  >
                    <div className="zen-card-row">
                      <div className="rate-card-left">
                        <FlagIcon code={r.code} size={40} />
                        <div className="rate-card-meta">
                          <span className="rate-code">{r.code}</span>
                          <span className="rate-subname">
                            {getCurrencyDisplayName(r.code, r.name)}
                          </span>
                        </div>
                      </div>
                      <div className="rate-card-right">
                        <span className="rate-value tabular-nums">
                          {formatNum(unitRate, 4)}
                          <BynSymbol />
                        </span>
                        <span className={`zen-delta tabular-nums ${deltaClass}`}>
                          {formatDelta(unitDiff, '', 4)}
                          <BynSymbol />
                        </span>
                      </div>
                    </div>
                    <div className="zen-progress-track" aria-hidden="true">
                      <div
                        className={`zen-progress-fill ${deltaClass}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Криптовалюты</h2>
            <button
              type="button"
              className="section-link"
              onClick={() => {
                triggerHaptic('selection');
                onOpenCryptoTab();
              }}
            >
              Все криптовалюты
            </button>
          </div>

          <div className="adaptive-grid cols-3">
            {visibleCrypto.map((coin, idx) => {
              const deltaClass =
                coin.change24h > 0
                  ? 'delta-up'
                  : coin.change24h < 0
                    ? 'delta-down'
                    : 'delta-flat';
              const dec = coin.price >= 100 ? 2 : 4;
              const barWidth = Math.min(100, Math.max(14, Math.abs(coin.changePct24h) * 14));
              return (
                <button
                  key={coin.id}
                  type="button"
                  className="zen-card interactive stagger-card"
                  style={{ '--i': Math.min(idx + 3, 8) } as React.CSSProperties}
                  onClick={() => {
                    triggerHaptic('selection');
                    onOpenCryptoTab();
                  }}
                >
                  <div className="zen-card-row">
                    <div className="rate-card-left">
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
                      <div className="rate-card-meta">
                        <span className="rate-code">{coin.symbol}</span>
                        <span className="rate-subname">
                          {coin.name} · {formatDateTime(cryptoUpdatedAt).slice(11)}
                        </span>
                      </div>
                    </div>
                    <div className="rate-card-right">
                      <span className="rate-value tabular-nums">
                        {formatNum(coin.price, dec)}
                        {'\u00A0'}$
                      </span>
                      <span className={`zen-delta tabular-nums ${deltaClass}`}>
                        {formatDelta(coin.change24h, '$', dec)}
                      </span>
                    </div>
                  </div>
                  <div className="zen-progress-track" aria-hidden="true">
                    <div
                      className={`zen-progress-fill ${deltaClass}`}
                      style={{ width: `${barWidth}%` }}
                    />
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
