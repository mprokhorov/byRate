import { useMemo, useRef, useState } from 'react';
import type { BankRate } from '../types';
import { formatNum } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { useFlipList } from '../utils/transitions';
import { BankLogo, BynSymbol, FilterIcon, FlagIcon, SearchIcon } from '../components/Icons';

interface ExchangersScreenProps {
  banks: BankRate[];
  loading: boolean;
}

type SortKey = 'default' | 'usd-buy' | 'usd-sell' | 'eur-buy' | 'eur-sell' | 'rub-buy' | 'rub-sell';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'default', label: 'По умолчанию' },
  { key: 'usd-buy', label: 'Покупка USD' },
  { key: 'usd-sell', label: 'Продажа USD' },
  { key: 'eur-buy', label: 'Покупка EUR' },
  { key: 'eur-sell', label: 'Продажа EUR' },
  { key: 'rub-buy', label: 'Покупка RUB' },
  { key: 'rub-sell', label: 'Продажа RUB' },
];

export function ExchangersScreen({ banks, loading }: ExchangersScreenProps) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('default');
  const [showFilters, setShowFilters] = useState(false);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const best = useMemo(() => {
    if (banks.length === 0) return null;
    return {
      usdBuy: Math.max(...banks.map((b) => b.usd.buy)),
      usdSell: Math.min(...banks.map((b) => b.usd.sell)),
      eurBuy: Math.max(...banks.map((b) => b.eur.buy)),
      eurSell: Math.min(...banks.map((b) => b.eur.sell)),
      rubBuy: Math.max(...banks.map((b) => b.rub.buy)),
      rubSell: Math.min(...banks.map((b) => b.rub.sell)),
    };
  }, [banks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? banks.filter((b) => b.name.toLowerCase().includes(q)) : [...banks];

    switch (sortBy) {
      case 'usd-buy':
        return list.sort((a, b) => b.usd.buy - a.usd.buy);
      case 'usd-sell':
        return list.sort((a, b) => a.usd.sell - b.usd.sell);
      case 'eur-buy':
        return list.sort((a, b) => b.eur.buy - a.eur.buy);
      case 'eur-sell':
        return list.sort((a, b) => a.eur.sell - b.eur.sell);
      case 'rub-buy':
        return list.sort((a, b) => b.rub.buy - a.rub.buy);
      case 'rub-sell':
        return list.sort((a, b) => a.rub.sell - b.rub.sell);
      default:
        return list;
    }
  }, [banks, query, sortBy]);

  // Smooth WAAPI FLIP animation when bank cards reorder on sort change
  useFlipList(gridRef, `${sortBy}:${filtered.map((b) => b.id).join(',')}`);

  return (
    <div className="screen-scroll native-scroll">
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-left">
            <h1 className="zen-header-title">Обменники</h1>
            <span className="zen-header-sub">Минск · {banks.length || '—'} банков</span>
          </div>
          <button
            type="button"
            className={`zen-icon-btn ${showFilters || sortBy !== 'default' ? 'is-active' : ''}`}
            onClick={() => {
              triggerHaptic('selection');
              setShowFilters((v) => !v);
            }}
            aria-label="Сортировка банков"
          >
            <FilterIcon size={19} />
          </button>
        </div>
      </header>

      <div className="screen-content">
        {best && (
          <div className="best-summary-grid">
            <div className="zen-outline-card">
              <div className="best-summary-head">
                <FlagIcon code="USD" size={18} />
                <span>Лучший USD</span>
              </div>
              <div className="best-summary-vals tabular-nums">
                <span className="best-pair">
                  <small>сдать</small>
                  <span className="best-pair-val">
                    {formatNum(best.usdBuy, 3)}
                    <BynSymbol />
                  </span>
                </span>
                <span className="best-pair">
                  <small>купить</small>
                  <span className="best-pair-val">
                    {formatNum(best.usdSell, 3)}
                    <BynSymbol />
                  </span>
                </span>
              </div>
            </div>
            <div className="zen-outline-card">
              <div className="best-summary-head">
                <FlagIcon code="EUR" size={18} />
                <span>Лучший EUR</span>
              </div>
              <div className="best-summary-vals tabular-nums">
                <span className="best-pair">
                  <small>сдать</small>
                  <span className="best-pair-val">
                    {formatNum(best.eurBuy, 3)}
                    <BynSymbol />
                  </span>
                </span>
                <span className="best-pair">
                  <small>купить</small>
                  <span className="best-pair-val">
                    {formatNum(best.eurSell, 3)}
                    <BynSymbol />
                  </span>
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="search-field">
          <SearchIcon size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск банка"
            aria-label="Поиск банка"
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

        <div className={`filter-collapse ${showFilters ? 'is-open' : ''}`}>
          <div className="filter-collapse-inner">
            <div className="chip-row native-scroll-x">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`filter-chip ${sortBy === opt.key ? 'is-active' : ''}`}
                  onClick={() => {
                    triggerHaptic('selection');
                    setSortBy(opt.key);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={gridRef} className="adaptive-grid cols-2">
          {loading && banks.length === 0 ? (
            <div className="zen-card skeleton-card">
              <div className="skeleton-line wide" />
              <div className="skeleton-line short" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">Банки не найдены</div>
          ) : (
            filtered.map((bank, idx) => (
              <article
                key={bank.id}
                data-flip-id={bank.id}
                className="bank-card stagger-card"
                style={{ '--i': Math.min(idx, 10) } as React.CSSProperties}
              >
                <div className="bank-card-head">
                  <BankLogo
                    id={bank.id}
                    name={bank.name}
                    short={bank.short}
                    accent={bank.accent}
                    size={36}
                  />
                  <h3 className="bank-name">{bank.name}</h3>
                </div>

                <div className="bank-cols-head">
                  <span>Покупка</span>
                  <span>Продажа</span>
                </div>

                <div className="bank-rows">
                  <div className="bank-row">
                    <span
                      className={`bank-val tabular-nums ${
                        best && bank.usd.buy === best.usdBuy ? 'is-best' : ''
                      }`}
                    >
                      {formatNum(bank.usd.buy, 3)}
                      <BynSymbol />
                    </span>
                    <FlagIcon code="USD" size={20} />
                    <span
                      className={`bank-val right tabular-nums ${
                        best && bank.usd.sell === best.usdSell ? 'is-best' : ''
                      }`}
                    >
                      {formatNum(bank.usd.sell, 3)}
                      <BynSymbol />
                    </span>
                  </div>

                  <div className="bank-row">
                    <span
                      className={`bank-val tabular-nums ${
                        best && bank.eur.buy === best.eurBuy ? 'is-best' : ''
                      }`}
                    >
                      {formatNum(bank.eur.buy, 3)}
                      <BynSymbol />
                    </span>
                    <FlagIcon code="EUR" size={20} />
                    <span
                      className={`bank-val right tabular-nums ${
                        best && bank.eur.sell === best.eurSell ? 'is-best' : ''
                      }`}
                    >
                      {formatNum(bank.eur.sell, 3)}
                      <BynSymbol />
                    </span>
                  </div>

                  <div className="bank-row">
                    <span
                      className={`bank-val tabular-nums ${
                        best && bank.rub.buy === best.rubBuy ? 'is-best' : ''
                      }`}
                    >
                      {formatNum(bank.rub.buy, 4)}
                      <BynSymbol />
                    </span>
                    <FlagIcon code="RUB" size={20} />
                    <span
                      className={`bank-val right tabular-nums ${
                        best && bank.rub.sell === best.rubSell ? 'is-best' : ''
                      }`}
                    >
                      {formatNum(bank.rub.sell, 4)}
                      <BynSymbol />
                    </span>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
