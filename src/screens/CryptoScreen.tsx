import { useMemo, useState } from 'react';
import type { CryptoCoin } from '../types';
import { formatDateTime, formatDelta, formatNum } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { SearchIcon, StarIcon } from '../components/Icons';

interface CryptoScreenProps {
  coins: CryptoCoin[];
  updatedAt: string | null;
  favoriteCrypto: string[];
  onToggleFavorite: (symbol: string) => void;
}

export function CryptoScreen({
  coins,
  updatedAt,
  favoriteCrypto,
  onToggleFavorite,
}: CryptoScreenProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return coins;
    return coins.filter(
      (c) => c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
    );
  }, [coins, query]);

  return (
    <div className="screen-scroll native-scroll">
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-left">
            <h1 className="zen-header-title">Криптовалюты</h1>
            <span className="zen-header-sub">Обновлено {formatDateTime(updatedAt)}</span>
          </div>
        </div>
      </header>

      <div className="screen-content">
        <div className="search-field">
          <SearchIcon size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск криптовалюты (BTC, ETH, TON...)"
            aria-label="Поиск криптовалюты"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Очистить"
            >
              ×
            </button>
          )}
        </div>

        <div className="adaptive-grid cols-2">
          {filtered.map((coin, idx) => {
            const isFav = favoriteCrypto.includes(coin.symbol);
            const deltaClass =
              coin.change24h > 0
                ? 'delta-up'
                : coin.change24h < 0
                  ? 'delta-down'
                  : 'delta-flat';
            const dec = coin.price >= 100 ? 2 : coin.price >= 1 ? 3 : 4;
            return (
              <div
                key={coin.id}
                className="zen-card crypto-card stagger-card"
                style={{ '--i': Math.min(idx, 10) } as React.CSSProperties}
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
                      <span className="rate-subname">{coin.name}</span>
                    </div>
                  </div>

                  <div className="crypto-right-wrap">
                    <div className="rate-card-right">
                      <span className="rate-value tabular-nums">
                        {formatNum(coin.price, dec)}
                        {'\u00A0'}$
                      </span>
                      <span className={`zen-delta tabular-nums ${deltaClass}`}>
                        {formatDelta(coin.change24h, '$', dec)} (
                        {coin.changePct24h > 0 ? '+' : ''}
                        {formatNum(coin.changePct24h, 2)}%)
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`star-icon-btn ${isFav ? 'is-active' : ''}`}
                      onClick={() => {
                        triggerHaptic('selection');
                        onToggleFavorite(coin.symbol);
                      }}
                      aria-label={isFav ? 'Убрать с главной' : 'Добавить на главную'}
                    >
                      <StarIcon size={18} filled={isFav} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
