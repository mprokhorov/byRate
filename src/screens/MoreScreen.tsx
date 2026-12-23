import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppSettings,
  ChartPoint,
  MarketItem,
  MoreSubpage,
  NbrbRate,
  ThemeMode,
} from '../types';
import { fetchMarkets, fetchNbrbDynamics, fetchNbrbRates } from '../utils/api';
import { cacheClearAll } from '../utils/cache';
import {
  formatDateTime,
  formatDelta,
  formatNum,
  formatShortDate,
  getCurrencyDisplayName,
  getCurrencySymbol,
  getTodayIsoMinsk,
} from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import {
  ArchiveIcon,
  BackIcon,
  ChartLineIcon,
  ChevronRightIcon,
  FlagIcon,
  RatesListIcon,
  ResourcesIcon,
  SearchIcon,
  SettingsIcon,
  StocksIcon,
} from '../components/Icons';
import { SegmentedControl } from '../components/SegmentedControl';

interface MoreScreenProps {
  subpage: MoreSubpage;
  onNavigate: (page: MoreSubpage) => void;
  rates: NbrbRate[];
  chartCurrency: string;
  onChangeChartCurrency: (code: string) => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenFavorites: () => void;
  lastUpdatedAt: string | null;
}

const CHART_CURRENCIES = ['USD', 'EUR', 'RUB', 'CNY', 'PLN', 'GBP'];
const CHART_PERIODS = [
  { value: 7, label: '7Д' },
  { value: 30, label: '1М' },
  { value: 90, label: '3М' },
  { value: 365, label: '1Г' },
];

export function MoreScreen({
  subpage,
  onNavigate,
  rates,
  chartCurrency,
  onChangeChartCurrency,
  settings,
  onUpdateSettings,
  onOpenFavorites,
  lastUpdatedAt,
}: MoreScreenProps) {
  // Keep previous subpage mounted during iOS pop slide-out animation
  const [renderedSubpage, setRenderedSubpage] = useState<MoreSubpage>(subpage);
  const [subVisible, setSubVisible] = useState<boolean>(subpage !== null);

  // Interactive edge-swipe back gesture (1:1 finger tracking like iOS UINavigationController)
  const [edgeSwipeX, setEdgeSwipeX] = useState(0);
  const [edgeSwiping, setEdgeSwiping] = useState(false);
  const edgeStart = useRef<{ x: number; y: number; t: number } | null>(null);

  useEffect(() => {
    if (subpage !== null) {
      setRenderedSubpage(subpage);
      setEdgeSwipeX(0);
      setEdgeSwiping(false);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setSubVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
    setSubVisible(false);
    const timer = window.setTimeout(() => {
      setRenderedSubpage(null);
      setEdgeSwipeX(0);
    }, 360);
    return () => window.clearTimeout(timer);
  }, [subpage]);

  const handleEdgeTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t || t.clientX > 32) return;
    edgeStart.current = { x: t.clientX, y: t.clientY, t: performance.now() };
  };

  const handleEdgeTouchMove = (e: React.TouchEvent) => {
    const start = edgeStart.current;
    const t = e.touches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = Math.abs(t.clientY - start.y);
    if (!edgeSwiping) {
      if (dy > dx && dy > 10) {
        edgeStart.current = null;
        return;
      }
      if (dx > 8) setEdgeSwiping(true);
    }
    if (dx > 0) {
      setEdgeSwipeX(dx);
    }
  };

  const handleEdgeTouchEnd = () => {
    const start = edgeStart.current;
    edgeStart.current = null;
    if (!start || !edgeSwiping) {
      setEdgeSwipeX(0);
      setEdgeSwiping(false);
      return;
    }
    const dt = Math.max(16, performance.now() - start.t);
    const velocity = edgeSwipeX / dt;
    setEdgeSwiping(false);

    if (edgeSwipeX > 105 || velocity > 0.5) {
      triggerHaptic('light');
      onNavigate(null);
    } else {
      setEdgeSwipeX(0);
    }
  };

  const menuItems: { id: MoreSubpage; label: string; subtitle: string; icon: React.ReactNode }[] = [
    { id: 'all-rates', label: 'Все курсы валют', subtitle: 'Полный список НБРБ', icon: <RatesListIcon size={21} /> },
    { id: 'chart', label: 'График торгов', subtitle: 'Динамика за неделю, месяц и год', icon: <ChartLineIcon size={21} /> },
    { id: 'commodities', label: 'Ресурсы', subtitle: 'Золото, серебро, нефть и газ', icon: <ResourcesIcon size={21} /> },
    { id: 'archive', label: 'Архив валют', subtitle: 'Курсы на любую дату с 2016 года', icon: <ArchiveIcon size={21} /> },
    { id: 'stocks', label: 'Акции', subtitle: 'Котировки мировых компаний', icon: <StocksIcon size={21} /> },
    { id: 'settings', label: 'Настройки', subtitle: 'Тема, избранное, кэш и отклик', icon: <SettingsIcon size={21} /> },
  ];

  const swipeRatio = Math.min(1, edgeSwipeX / 360);
  const rootParallax = subVisible ? -22 * (1 - swipeRatio) : 0;
  const rootOpacity = subVisible ? 0.55 + 0.45 * swipeRatio : 1;

  return (
    <div className="nav-stack">
      {/* Root Menu Layer (stays mounted with smooth iOS parallax behind pushed subpages) */}
      <div
        className={`nav-root-layer ${edgeSwiping ? 'is-swiping' : ''}`}
        style={{
          transform: `translate3d(${rootParallax}%, 0, 0)`,
          opacity: rootOpacity,
          pointerEvents: subVisible ? 'none' : 'auto',
        }}
      >
        <div className="screen-scroll native-scroll">
          <div className="screen-content top-pad-lg">
            <h1 className="page-title">Другое</h1>

            <div className="card-stack">
              {menuItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className="menu-row-card stagger-card"
                  style={{ '--i': idx } as React.CSSProperties}
                  onClick={() => {
                    triggerHaptic('selection');
                    onNavigate(item.id);
                  }}
                >
                  <span className="menu-row-icon">{item.icon}</span>
                  <span className="menu-row-text">
                    <span className="menu-row-label">{item.label}</span>
                    <span className="menu-row-sub">{item.subtitle}</span>
                  </span>
                  <span className="menu-row-chevron">
                    <ChevronRightIcon size={18} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pushed Subpage Layer (slides smoothly from right + supports left-edge swipe back) */}
      {renderedSubpage !== null && (
        <div
          className={`nav-sub-layer ${subVisible ? 'is-open' : ''} ${edgeSwiping ? 'is-swiping' : ''}`}
          style={
            subVisible && edgeSwipeX > 0
              ? { transform: `translate3d(${edgeSwipeX}px, 0, 0)` }
              : undefined
          }
          onTouchStart={handleEdgeTouchStart}
          onTouchMove={handleEdgeTouchMove}
          onTouchEnd={handleEdgeTouchEnd}
        >
          {renderedSubpage === 'all-rates' && (
            <AllRatesView
              rates={rates}
              onBack={() => onNavigate(null)}
              onSelectCurrency={(code) => {
                onChangeChartCurrency(code);
                onNavigate('chart');
              }}
            />
          )}

          {renderedSubpage === 'chart' && (
            <ChartView
              rates={rates}
              selectedCode={chartCurrency}
              onSelectCode={onChangeChartCurrency}
              onBack={() => onNavigate(null)}
            />
          )}

          {renderedSubpage === 'commodities' && (
            <CommoditiesView rates={rates} onBack={() => onNavigate(null)} />
          )}

          {renderedSubpage === 'archive' && (
            <ArchiveView onBack={() => onNavigate(null)} />
          )}

          {renderedSubpage === 'stocks' && (
            <StocksView onBack={() => onNavigate(null)} />
          )}

          {renderedSubpage === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={onUpdateSettings}
              onOpenFavorites={onOpenFavorites}
              lastUpdatedAt={lastUpdatedAt}
              onBack={() => onNavigate(null)}
            />
          )}
        </div>
      )}
    </div>
  );
}

/* ==================== Subview 1: Все курсы валют ==================== */
function AllRatesView({
  rates,
  onBack,
  onSelectCurrency,
}: {
  rates: NbrbRate[];
  onBack: () => void;
  onSelectCurrency: (code: string) => void;
}) {
  const [query, setQuery] = useState('');

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...rates]
      .sort((a, b) => a.code.localeCompare(b.code))
      .filter((r) => {
        if (!q) return true;
        return (
          r.code.toLowerCase().includes(q) ||
          getCurrencyDisplayName(r.code, r.name).toLowerCase().includes(q)
        );
      });
  }, [rates, query]);

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            aria-label="Назад"
          >
            <BackIcon size={20} />
          </button>
          <span className="glass-status-chip">НБРБ · {rates.length} валют</span>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">Курсы валют</h1>

        <div className="search-field">
          <SearchIcon size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск валюты..."
            aria-label="Поиск валюты"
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

        <div className="card-stack">
          {sorted.map((r) => {
            const deltaClass =
              r.diff > 0 ? 'delta-up' : r.diff < 0 ? 'delta-down' : 'delta-flat';
            return (
              <button
                key={r.code}
                type="button"
                className="archive-rate-card interactive"
                onClick={() => {
                  triggerHaptic('selection');
                  onSelectCurrency(r.code);
                }}
              >
                <div className="archive-card-top">
                  <span className="archive-name">{getCurrencyDisplayName(r.code, r.name)}</span>
                  <span className="rate-date">{formatShortDate(r.date)}</span>
                </div>
                <div className="archive-card-bottom">
                  <div className="rate-card-left">
                    <span className="icon-halo sm">
                      <FlagIcon code={r.code} size={38} />
                    </span>
                    <span className="rate-code">{r.code}</span>
                  </div>
                  <div className="rate-card-right">
                    <span className="rate-value tabular-nums">
                      {r.scale} {getCurrencySymbol(r.code)} = {formatNum(r.rate, 4)} Br
                    </span>
                    <span className={`delta-pill tabular-nums ${deltaClass}`}>
                      {formatDelta(r.diff, 'Br', 4)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==================== Subview 2: График торгов ==================== */
function ChartView({
  rates,
  selectedCode,
  onSelectCode,
  onBack,
}: {
  rates: NbrbRate[];
  selectedCode: string;
  onSelectCode: (code: string) => void;
  onBack: () => void;
}) {
  const [days, setDays] = useState(30);
  const [points, setPoints] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const curRate = useMemo(
    () => rates.find((r) => r.code === selectedCode) || rates.find((r) => r.code === 'USD'),
    [rates, selectedCode]
  );

  useEffect(() => {
    if (!curRate) return;
    let cancelled = false;
    setLoading(true);
    setActiveIndex(null);
    fetchNbrbDynamics(curRate.id, days)
      .then((res) => {
        if (!cancelled) setPoints(res.points || []);
      })
      .catch(() => {
        if (!cancelled) setPoints([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [curRate, days]);

  const stats = useMemo(() => {
    if (points.length === 0) return null;
    const vals = points.map((p) => p.rate);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const first = vals[0];
    const last = vals[vals.length - 1];
    const diff = last - first;
    const pct = first > 0 ? (diff / first) * 100 : 0;
    return { min, max, first, last, diff, pct };
  }, [points]);

  const activePoint =
    activeIndex !== null && points[activeIndex]
      ? points[activeIndex]
      : points[points.length - 1] || null;

  const svgW = 320;
  const svgH = 180;
  const padY = 18;

  const { linePath, areaPath, activeCoords } = useMemo(() => {
    if (points.length < 2 || !stats) {
      return { linePath: '', areaPath: '', activeCoords: null };
    }
    const span = Math.max(stats.max - stats.min, 0.0001);
    const coords = points.map((p, idx) => {
      const x = (idx / (points.length - 1)) * svgW;
      const y = svgH - padY - ((p.rate - stats.min) / span) * (svgH - padY * 2);
      return { x, y };
    });
    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(' ');
    const area = `${line} L${svgW},${svgH} L0,${svgH} Z`;
    const idx = activeIndex !== null ? activeIndex : coords.length - 1;
    return { linePath: line, areaPath: area, activeCoords: coords[idx] || null };
  }, [points, stats, activeIndex]);

  const handlePointer = (clientX: number, rect: DOMRect) => {
    if (points.length < 2) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (points.length - 1));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            aria-label="Назад"
          >
            <BackIcon size={20} />
          </button>
          <span className="section-badge">НБРБ / БВФБ</span>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">График торгов</h1>

        <div className="chip-row native-scroll-x">
          {CHART_CURRENCIES.map((code) => (
            <button
              key={code}
              type="button"
              className={`filter-chip ${selectedCode === code ? 'is-active' : ''}`}
              onClick={() => {
                triggerHaptic('selection');
                onSelectCode(code);
              }}
            >
              {code}
            </button>
          ))}
        </div>

        <div className="chart-card">
          <div className="chart-card-head">
            <div className="rate-card-left">
              <span className="icon-halo sm">
                <FlagIcon code={selectedCode} size={36} />
              </span>
              <div>
                <div className="rate-code">
                  {curRate?.scale || 1} {selectedCode}
                </div>
                <div className="rate-subname">
                  {activePoint ? formatShortDate(activePoint.date) : '—'}
                </div>
              </div>
            </div>
            <div className="rate-card-right">
              <div className="chart-big-price tabular-nums">
                {activePoint ? `${formatNum(activePoint.rate, 4)} Br` : '—'}
              </div>
              {stats && (
                <div
                  className={`delta-pill tabular-nums ${
                    stats.diff > 0 ? 'delta-up' : stats.diff < 0 ? 'delta-down' : 'delta-flat'
                  }`}
                >
                  {formatDelta(stats.diff, 'Br', 4)} ({stats.pct > 0 ? '+' : ''}
                  {formatNum(stats.pct, 2)}%)
                </div>
              )}
            </div>
          </div>

          <div
            className="chart-canvas-wrap"
            onPointerDown={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
            onPointerMove={(e) => {
              if (e.buttons === 1 || e.pointerType === 'touch') {
                handlePointer(e.clientX, e.currentTarget.getBoundingClientRect());
              }
            }}
            onPointerLeave={() => setActiveIndex(null)}
          >
            {loading ? (
              <div className="chart-loading">Загрузка графика...</div>
            ) : points.length < 2 ? (
              <div className="chart-loading">Нет данных за период</div>
            ) : (
              <svg
                key={`${selectedCode}-${days}`}
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="chart-svg"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="byrateArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFDD2D" stopOpacity="0.42" />
                    <stop offset="65%" stopColor="#FFDD2D" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#FFDD2D" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {[0.2, 0.5, 0.8].map((t) => (
                  <line
                    key={t}
                    x1={0}
                    y1={svgH * t}
                    x2={svgW}
                    y2={svgH * t}
                    stroke="rgba(155,165,185,0.12)"
                    strokeDasharray="4 4"
                  />
                ))}
                <path d={areaPath} fill="url(#byrateArea)" className="chart-area-fade" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#FFDD2D"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  className="chart-glow-path chart-line-draw"
                />
                {activeCoords && (
                  <>
                    <line
                      x1={activeCoords.x}
                      y1={0}
                      x2={activeCoords.x}
                      y2={svgH}
                      stroke="rgba(255,221,45,0.45)"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={activeCoords.x}
                      cy={activeCoords.y}
                      r="9"
                      fill="rgba(255,221,45,0.22)"
                    />
                    <circle
                      cx={activeCoords.x}
                      cy={activeCoords.y}
                      r="4.8"
                      fill="#FFDD2D"
                      stroke="#0B0D14"
                      strokeWidth="2"
                    />
                  </>
                )}
              </svg>
            )}
          </div>

          <SegmentedControl
            value={days}
            onChange={setDays}
            options={CHART_PERIODS}
            className="chart-periods"
          />
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-tile">
              <span className="stat-label">Минимум</span>
              <span className="stat-val tabular-nums">{formatNum(stats.min, 4)} Br</span>
            </div>
            <div className="stat-tile">
              <span className="stat-label">Максимум</span>
              <span className="stat-val tabular-nums">{formatNum(stats.max, 4)} Br</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== Subview 3: Ресурсы ==================== */
function CommoditiesView({ rates, onBack }: { rates: NbrbRate[]; onBack: () => void }) {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [quoteCurrency, setQuoteCurrency] = useState<'USD' | 'BYN' | 'EUR'>('USD');

  useEffect(() => {
    let cancelled = false;
    fetchMarkets('commodities')
      .then((res) => {
        if (!cancelled) setItems(res.items || []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const factor = useMemo(() => {
    if (quoteCurrency === 'USD') return 1;
    const usd = rates.find((r) => r.code === 'USD');
    const eur = rates.find((r) => r.code === 'EUR');
    const usdInByn = usd ? usd.rate / (usd.scale || 1) : 3.015;
    if (quoteCurrency === 'BYN') return usdInByn;
    const eurInByn = eur ? eur.rate / (eur.scale || 1) : 3.222;
    return usdInByn / eurInByn;
  }, [quoteCurrency, rates]);

  const symbol = quoteCurrency === 'BYN' ? 'Br' : quoteCurrency === 'EUR' ? '€' : '$';

  const cycleCurrency = () => {
    triggerHaptic('selection');
    setQuoteCurrency((c) => (c === 'USD' ? 'BYN' : c === 'BYN' ? 'EUR' : 'USD'));
  };

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            aria-label="Назад"
          >
            <BackIcon size={20} />
          </button>
          <button
            type="button"
            className="country-pill interactive"
            onClick={cycleCurrency}
            title="Переключить валюту отображения"
          >
            <FlagIcon code={quoteCurrency} size={24} />
            <span>{quoteCurrency}</span>
          </button>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">Ресурсы</h1>

        <div className="card-stack">
          {loading && items.length === 0 ? (
            <div className="rate-card skeleton-card">
              <div className="skeleton-line wide" />
              <div className="skeleton-line short" />
            </div>
          ) : (
            items.map((item, idx) => {
              const price = item.price * factor;
              const diff = item.diff * factor;
              const deltaClass =
                diff > 0 ? 'delta-up' : diff < 0 ? 'delta-down' : 'delta-flat';
              return (
                <div
                  key={item.symbol}
                  className="rate-card stagger-card"
                  style={{ '--i': Math.min(idx, 8) } as React.CSSProperties}
                >
                  <div className="rate-card-left">
                    <div
                      className="commodity-badge"
                      style={{
                        background: `linear-gradient(145deg, ${item.accent}, color-mix(in srgb, ${item.accent} 58%, #000))`,
                      }}
                      aria-hidden="true"
                    >
                      {item.code?.slice(0, 3) || item.name.slice(0, 2)}
                    </div>
                    <div className="rate-card-meta">
                      <span className="rate-code">{item.name}</span>
                      <span className="rate-subname">{item.ruName || item.unit}</span>
                    </div>
                  </div>
                  <div className="rate-card-right">
                    <span className="rate-value tabular-nums">
                      {formatNum(price, 2)} {symbol}
                    </span>
                    <span className={`delta-pill tabular-nums ${deltaClass}`}>
                      {formatDelta(diff, symbol, 2)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== Subview 4: Архив валют ==================== */
function ArchiveView({ onBack }: { onBack: () => void }) {
  const today = getTodayIsoMinsk();
  const [date, setDate] = useState(today);
  const [archiveRates, setArchiveRates] = useState<NbrbRate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchNbrbRates(date)
      .then((res) => {
        if (!cancelled) setArchiveRates(res.rates || []);
      })
      .catch(() => {
        if (!cancelled) setArchiveRates([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const sorted = useMemo(
    () => [...archiveRates].sort((a, b) => a.code.localeCompare(b.code)),
    [archiveRates]
  );

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            aria-label="Назад"
          >
            <BackIcon size={20} />
          </button>
          <label className="glass-pill-btn date-pill-label">
            <span>{formatShortDate(date)}</span>
            <input
              type="date"
              value={date}
              max={today}
              min="2016-07-01"
              onChange={(e) => {
                if (e.target.value) {
                  triggerHaptic('selection');
                  setDate(e.target.value);
                }
              }}
              className="hidden-date-input"
              aria-label="Выбрать дату архива"
            />
          </label>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">Архив валют</h1>

        <div key={date} className="card-stack tab-content-fade">
          {loading ? (
            <div className="rate-card skeleton-card">
              <div className="skeleton-line wide" />
              <div className="skeleton-line short" />
            </div>
          ) : (
            sorted.map((r) => {
              const deltaClass =
                r.diff > 0 ? 'delta-up' : r.diff < 0 ? 'delta-down' : 'delta-flat';
              return (
                <div key={r.code} className="archive-rate-card">
                  <div className="archive-card-top">
                    <span className="archive-name">
                      {getCurrencyDisplayName(r.code, r.name)}
                    </span>
                    <span className="rate-date">{formatShortDate(r.date)}</span>
                  </div>
                  <div className="archive-card-bottom">
                    <div className="rate-card-left">
                      <span className="icon-halo sm">
                        <FlagIcon code={r.code} size={38} />
                      </span>
                      <span className="rate-code">{r.code}</span>
                    </div>
                    <div className="rate-card-right">
                      <span className="rate-value tabular-nums">
                        {r.scale} {getCurrencySymbol(r.code)} = {formatNum(r.rate, 4)} Br
                      </span>
                      <span className={`delta-pill tabular-nums ${deltaClass}`}>
                        {formatDelta(r.diff, 'Br', 4)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== Subview 5: Акции ==================== */
function StocksView({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchMarkets('stocks')
      .then((res) => {
        if (!cancelled) setItems(res.items || []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.symbol.toLowerCase().includes(q) || i.name.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            aria-label="Назад"
          >
            <BackIcon size={20} />
          </button>
          <span className="glass-status-chip">NASDAQ · NYSE</span>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">Акции</h1>

        <div className="search-field">
          <SearchIcon size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Тикер или компания (AAPL, NVDA...)"
            aria-label="Поиск акций"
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

        <div className="card-stack">
          {loading && items.length === 0 ? (
            <div className="rate-card skeleton-card">
              <div className="skeleton-line wide" />
              <div className="skeleton-line short" />
            </div>
          ) : (
            filtered.map((stock, idx) => {
              const deltaClass =
                stock.diff > 0 ? 'delta-up' : stock.diff < 0 ? 'delta-down' : 'delta-flat';
              return (
                <div
                  key={stock.symbol}
                  className="rate-card stagger-card"
                  style={{ '--i': Math.min(idx, 8) } as React.CSSProperties}
                >
                  <div className="rate-card-left">
                    <div
                      className="stock-badge"
                      style={{
                        background: `linear-gradient(145deg, ${stock.accent}, color-mix(in srgb, ${stock.accent} 55%, #000))`,
                      }}
                      aria-hidden="true"
                    >
                      {stock.symbol.slice(0, 4)}
                    </div>
                    <div className="rate-card-meta">
                      <span className="rate-code">{stock.symbol}</span>
                      <span className="rate-subname">{stock.name}</span>
                    </div>
                  </div>
                  <div className="rate-card-right">
                    <span className="rate-value tabular-nums">
                      {formatNum(stock.price, 2)} $
                    </span>
                    <span className={`delta-pill tabular-nums ${deltaClass}`}>
                      {formatDelta(stock.diff, '$', 2)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== Subview 6: Настройки ==================== */
function SettingsView({
  settings,
  onUpdateSettings,
  onOpenFavorites,
  lastUpdatedAt,
  onBack,
}: {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onOpenFavorites: () => void;
  lastUpdatedAt: string | null;
  onBack: () => void;
}) {
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const themes: { value: ThemeMode; label: string }[] = [
    { value: 'dark', label: 'Тёмная' },
    { value: 'light', label: 'Светлая' },
    { value: 'system', label: 'Авто' },
  ];

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <button
            type="button"
            className="glass-icon-btn"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            aria-label="Назад"
          >
            <BackIcon size={20} />
          </button>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">Настройки</h1>

        <div className="settings-section-title">Основные</div>
        <div className="glass-list-group">
          <div className="settings-row">
            <div>
              <div className="settings-label">Страна</div>
              <div className="settings-value">Беларусь (НБРБ)</div>
            </div>
            <FlagIcon code="BYN" size={26} />
          </div>

          <button
            type="button"
            className="settings-row interactive"
            onClick={() => {
              triggerHaptic('selection');
              onOpenFavorites();
            }}
          >
            <div>
              <div className="settings-label">Избранное</div>
              <div className="settings-value">Изменение избранных валют</div>
            </div>
            <ChevronRightIcon size={18} />
          </button>

          <div className="settings-row column">
            <div className="settings-label">Оформление</div>
            <SegmentedControl
              value={settings.themeMode}
              onChange={(mode) => onUpdateSettings({ themeMode: mode })}
              options={themes}
              className="compact"
            />
          </div>

          <div className="settings-row">
            <div>
              <div className="settings-label">Тактильный отклик</div>
              <div className="settings-value">Taptic Engine на iPhone</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.hapticsEnabled}
              className={`ios-switch ${settings.hapticsEnabled ? 'is-on' : ''}`}
              onClick={() => {
                triggerHaptic('light');
                onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled });
              }}
            >
              <span className="ios-switch-thumb" />
            </button>
          </div>
        </div>

        <div className="settings-section-title">Офлайн и данные</div>
        <div className="glass-list-group">
          <div className="settings-row">
            <div>
              <div className="settings-label">Последнее обновление курсов</div>
              <div className="settings-value tabular-nums">{formatDateTime(lastUpdatedAt)}</div>
            </div>
          </div>

          <button
            type="button"
            className="settings-row interactive"
            onClick={async () => {
              triggerHaptic('medium');
              await cacheClearAll();
              setCacheNotice('Кэш очищен');
              window.setTimeout(() => setCacheNotice(null), 1800);
            }}
          >
            <div className="settings-value danger">Очистить локальный кэш</div>
          </button>

          <div className="settings-row">
            <div>
              <div className="settings-label">О приложении</div>
              <div className="settings-value">byRate · PWA для Беларуси · Без рекламы</div>
            </div>
          </div>
        </div>

        {cacheNotice && <div className="toast-pill">{cacheNotice}</div>}
      </div>
    </div>
  );
}
