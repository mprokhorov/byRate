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
  BynSymbol,
  ChartLineIcon,
  ChevronRightIcon,
  FlagIcon,
  RatesListIcon,
  ResourcesIcon,
  SearchIcon,
  SettingsIcon,
  StocksIcon,
} from '../components/Icons';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { DatePickerSheet } from '../components/DatePickerSheet';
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
  const [renderedSubpage, setRenderedSubpage] = useState<MoreSubpage>(subpage);
  const [subVisible, setSubVisible] = useState<boolean>(subpage !== null);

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
    if (dx > 0) setEdgeSwipeX(dx);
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

  const menuItems: {
    id: MoreSubpage;
    label: string;
    subtitle: string;
    color: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'all-rates', label: 'Все курсы валют', subtitle: 'Полный список НБРБ', color: '#43B85A', icon: <RatesListIcon size={20} /> },
    { id: 'chart', label: 'График торгов', subtitle: 'Динамика за неделю, месяц и год', color: '#2F9BFF', icon: <ChartLineIcon size={20} /> },
    { id: 'commodities', label: 'Ресурсы', subtitle: 'Золото, серебро, нефть и газ', color: '#F59E0B', icon: <ResourcesIcon size={20} /> },
    { id: 'archive', label: 'Архив валют', subtitle: 'Официальные курсы НБРБ на дату', color: '#8B5CF6', icon: <ArchiveIcon size={20} /> },
    { id: 'stocks', label: 'Акции', subtitle: 'Котировки мировых компаний', color: '#EB443B', icon: <StocksIcon size={20} /> },
    { id: 'settings', label: 'Настройки', subtitle: 'Тема, избранное, кэш и отклик', color: '#52525B', icon: <SettingsIcon size={20} /> },
  ];

  const swipeRatio = Math.min(1, edgeSwipeX / 360);
  const rootParallax = subVisible ? -20 * (1 - swipeRatio) : 0;
  const rootOpacity = subVisible ? 0.45 + 0.55 * swipeRatio : 1;

  return (
    <div className="nav-stack">
      <div
        className={`nav-root-layer ${edgeSwiping ? 'is-swiping' : ''}`}
        style={{
          transform: `translate3d(${rootParallax}%, 0, 0)`,
          opacity: rootOpacity,
          pointerEvents: subVisible ? 'none' : 'auto',
        }}
      >
        <div className="screen-scroll native-scroll">
          <header className="zen-header">
            <div className="zen-header-inner">
              <div className="zen-header-left">
                <h1 className="zen-header-title">Ещё</h1>
                <span className="zen-header-sub">Аналитика, архив и настройки</span>
              </div>
            </div>
          </header>

          <div className="screen-content">
            <div className="adaptive-grid cols-2">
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
                  <span className="zen-cat-circle" style={{ background: item.color }}>
                    {item.icon}
                  </span>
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
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-nav-left">
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              aria-label="Назад"
            >
              <BackIcon size={20} />
            </button>
            <div className="zen-header-left">
              <h1 className="zen-header-title">Все курсы валют</h1>
              <span className="zen-header-sub">НБРБ · {rates.length} валют</span>
            </div>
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

        <div className="adaptive-grid cols-2">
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
                    <FlagIcon code={r.code} size={36} />
                    <span className="rate-code">{r.code}</span>
                  </div>
                  <div className="rate-card-right">
                    <span className="rate-value tabular-nums">
                      {r.scale} {getCurrencySymbol(r.code)} = {formatNum(r.rate, 4)}
                      <BynSymbol />
                    </span>
                    <span className={`zen-delta tabular-nums ${deltaClass}`}>
                      {formatDelta(r.diff, '', 4)}
                      <BynSymbol />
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
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [chartSize, setChartSize] = useState<{ width: number; height: number }>({
    width: 600,
    height: 220,
  });

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextW = Math.round(rect.width);
        const nextH = Math.round(rect.height);
        setChartSize((prev) =>
          prev.width === nextW && prev.height === nextH ? prev : { width: nextW, height: nextH }
        );
      }
    };

    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  const isUp = (stats?.diff ?? 0) >= 0;
  const strokeColor = isUp ? '#43B85A' : '#EB443B';

  const svgW = Math.max(200, chartSize.width);
  const svgH = Math.max(160, chartSize.height);
  const padLeft = 8;
  const padRight = 56;
  const padTop = 18;
  const padBottom = 18;
  const plotW = Math.max(60, svgW - padLeft - padRight);
  const plotH = Math.max(60, svgH - padTop - padBottom);

  const { linePath, areaPath, activeCoords, gridLevels } = useMemo(() => {
    if (points.length < 2 || !stats) {
      return { linePath: '', areaPath: '', activeCoords: null, gridLevels: [] };
    }
    const span = Math.max(stats.max - stats.min, 0.0001);
    const coords = points.map((p, idx) => {
      const x = padLeft + (idx / (points.length - 1)) * plotW;
      const y = padTop + (1 - (p.rate - stats.min) / span) * plotH;
      return { x, y };
    });
    const line = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
      .join(' ');
    const baseY = padTop + plotH;
    const area = `${line} L${(padLeft + plotW).toFixed(1)},${baseY.toFixed(1)} L${padLeft.toFixed(1)},${baseY.toFixed(1)} Z`;
    const idx = activeIndex !== null ? activeIndex : coords.length - 1;
    const levels = [0, 0.5, 1].map((t) => ({
      y: padTop + t * plotH,
      value: stats.max - t * (stats.max - stats.min),
    }));
    return { linePath: line, areaPath: area, activeCoords: coords[idx] || null, gridLevels: levels };
  }, [points, stats, activeIndex, plotW, plotH]);

  const handlePointer = (clientX: number, rect: DOMRect) => {
    if (points.length < 2) return;
    const relX = clientX - rect.left - padLeft;
    const ratio = Math.max(0, Math.min(1, relX / plotW));
    const idx = Math.round(ratio * (points.length - 1));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  return (
    <div className="screen-scroll native-scroll">
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-nav-left">
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              aria-label="Назад"
            >
              <BackIcon size={20} />
            </button>
            <div className="zen-header-left">
              <h1 className="zen-header-title">График торгов</h1>
              <span className="zen-header-sub">НБРБ / БВФБ</span>
            </div>
          </div>
        </div>
      </header>

      <div className="screen-content">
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
              <FlagIcon code={selectedCode} size={36} />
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
              <div className="chart-big-price">
                {activePoint ? (
                  <AnimatedNumber
                    value={activePoint.rate}
                    decimals={4}
                    suffix={<BynSymbol />}
                    duration={180}
                  />
                ) : (
                  '—'
                )}
              </div>
              {stats && (
                <div
                  className={`zen-delta tabular-nums ${
                    stats.diff > 0 ? 'delta-up' : stats.diff < 0 ? 'delta-down' : 'delta-flat'
                  }`}
                >
                  {formatDelta(stats.diff, '', 4)}
                  <BynSymbol /> ({stats.pct > 0 ? '+' : ''}
                  {formatNum(stats.pct, 2)}%)
                </div>
              )}
            </div>
          </div>

          <div
            ref={canvasRef}
            className="chart-canvas-wrap"
            onPointerDown={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' || e.buttons === 1 || e.pointerType === 'touch') {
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
                width={svgW}
                height={svgH}
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="chart-svg"
              >
                <defs>
                  <linearGradient id="zenChartArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {gridLevels.map((lvl, i) => (
                  <g key={i}>
                    <line
                      x1={padLeft}
                      y1={lvl.y}
                      x2={padLeft + plotW}
                      y2={lvl.y}
                      stroke="var(--chart-grid)"
                      strokeDasharray="3 5"
                    />
                    <text
                      x={svgW - 2}
                      y={lvl.y + 3.5}
                      textAnchor="end"
                      className="chart-axis-label"
                    >
                      {formatNum(lvl.value, 4)}
                    </text>
                  </g>
                ))}
                <path d={areaPath} fill="url(#zenChartArea)" className="chart-area-fade" />
                <path
                  d={linePath}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  className="chart-line-draw"
                />
                {activeCoords && (
                  <>
                    <line
                      x1={activeCoords.x}
                      y1={padTop - 6}
                      x2={activeCoords.x}
                      y2={padTop + plotH}
                      stroke="var(--text-muted)"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={activeCoords.x}
                      cy={activeCoords.y}
                      r="9"
                      fill={strokeColor}
                      opacity="0.22"
                    />
                    <circle
                      cx={activeCoords.x}
                      cy={activeCoords.y}
                      r="4.5"
                      fill={strokeColor}
                      stroke="var(--surface)"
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
            <div className="zen-outline-card">
              <span className="stat-label">Минимум за период</span>
              <span className="stat-val tabular-nums">
                {formatNum(stats.min, 4)}
                <BynSymbol />
              </span>
            </div>
            <div className="zen-outline-card">
              <span className="stat-label">Максимум за период</span>
              <span className="stat-val tabular-nums">
                {formatNum(stats.max, 4)}
                <BynSymbol />
              </span>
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
    const usdInByn = usd ? usd.rate / (usd.scale || 1) : 3.0155;
    if (quoteCurrency === 'BYN') return usdInByn;
    const eurInByn = eur ? eur.rate / (eur.scale || 1) : 3.222;
    return usdInByn / eurInByn;
  }, [quoteCurrency, rates]);

  const symbolNode =
    quoteCurrency === 'BYN' ? <BynSymbol /> : quoteCurrency === 'EUR' ? '€' : '$';
  const symbolStr = quoteCurrency === 'EUR' ? '€' : '$';

  const cycleCurrency = () => {
    triggerHaptic('selection');
    setQuoteCurrency((c) => (c === 'USD' ? 'BYN' : c === 'BYN' ? 'EUR' : 'USD'));
  };

  return (
    <div className="screen-scroll native-scroll">
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-nav-left">
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              aria-label="Назад"
            >
              <BackIcon size={20} />
            </button>
            <div className="zen-header-left">
              <h1 className="zen-header-title">Ресурсы</h1>
              <span className="zen-header-sub">Металлы и энергоносители</span>
            </div>
          </div>
          <button
            type="button"
            className="zen-outline-pill interactive"
            onClick={cycleCurrency}
            title="Переключить валюту отображения"
          >
            <FlagIcon code={quoteCurrency} size={20} />
            <span>{quoteCurrency}</span>
          </button>
        </div>
      </header>

      <div className="screen-content">
        <div className="adaptive-grid cols-2">
          {loading && items.length === 0 ? (
            <div className="zen-card skeleton-card">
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
                  className="zen-card stagger-card"
                  style={{ '--i': Math.min(idx, 8) } as React.CSSProperties}
                >
                  <div className="zen-card-row">
                    <div className="rate-card-left">
                      <div
                        className="commodity-badge"
                        style={{ background: item.accent }}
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
                      <span className="rate-value">
                        <AnimatedNumber
                          value={price}
                          decimals={2}
                          suffix={symbolNode}
                          duration={260}
                        />
                      </span>
                      <span className={`zen-delta tabular-nums ${deltaClass}`}>
                        {quoteCurrency === 'BYN' ? (
                          <>
                            {formatDelta(diff, '', 2)}
                            <BynSymbol />
                          </>
                        ) : (
                          formatDelta(diff, symbolStr, 2)
                        )}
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

/* ==================== Subview 4: Архив валют ==================== */
const ARCHIVE_MIN_DATE = '1995-03-29';

function ArchiveView({ onBack }: { onBack: () => void }) {
  const today = getTodayIsoMinsk();
  const [date, setDate] = useState(today);
  const [pickerOpen, setPickerOpen] = useState(false);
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
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-nav-left">
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              aria-label="Назад"
            >
              <BackIcon size={20} />
            </button>
            <div className="zen-header-left">
              <h1 className="zen-header-title">Архив валют</h1>
              <span className="zen-header-sub">НБРБ на дату</span>
            </div>
          </div>
          <button
            type="button"
            className="zen-outline-pill date-pill-btn interactive"
            onClick={() => {
              triggerHaptic('selection');
              setPickerOpen(true);
            }}
            aria-label="Выбрать дату архива"
          >
            <ArchiveIcon size={16} />
            <span className="tabular-nums">{formatShortDate(date)}</span>
          </button>
        </div>
      </header>

      <div className="screen-content">
        <div key={date} className="adaptive-grid cols-2 tab-content-fade">
          {loading ? (
            <div className="zen-card skeleton-card">
              <div className="skeleton-line wide" />
              <div className="skeleton-line short" />
            </div>
          ) : sorted.length === 0 ? (
            <div className="empty-state">Нет данных НБРБ за выбранную дату</div>
          ) : (
            sorted.map((r) => {
              const deltaClass =
                r.diff > 0 ? 'delta-up' : r.diff < 0 ? 'delta-down' : 'delta-flat';
              const rateDecimals = r.rate >= 100 ? 2 : 4;
              const diffDecimals = Math.abs(r.diff) >= 10 ? 2 : 4;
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
                      <FlagIcon code={r.code} size={36} />
                      <span className="rate-code">{r.code}</span>
                    </div>
                    <div className="rate-card-right">
                      <span className="rate-value tabular-nums">
                        {r.scale} {getCurrencySymbol(r.code)} = {formatNum(r.rate, rateDecimals)}
                        <BynSymbol />
                      </span>
                      <span className={`zen-delta tabular-nums ${deltaClass}`}>
                        {formatDelta(r.diff, '', diffDecimals)}
                        <BynSymbol />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <DatePickerSheet
        open={pickerOpen}
        value={date}
        minDate={ARCHIVE_MIN_DATE}
        maxDate={today}
        onSelect={(next) => setDate(next)}
        onClose={() => setPickerOpen(false)}
      />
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
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-nav-left">
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              aria-label="Назад"
            >
              <BackIcon size={20} />
            </button>
            <div className="zen-header-left">
              <h1 className="zen-header-title">Акции</h1>
              <span className="zen-header-sub">NASDAQ · NYSE</span>
            </div>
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

        <div className="adaptive-grid cols-2">
          {loading && items.length === 0 ? (
            <div className="zen-card skeleton-card">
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
                  className="zen-card stagger-card"
                  style={{ '--i': Math.min(idx, 8) } as React.CSSProperties}
                >
                  <div className="zen-card-row">
                    <div className="rate-card-left">
                      <div
                        className="stock-badge"
                        style={{ background: stock.accent }}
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
                      <span className={`zen-delta tabular-nums ${deltaClass}`}>
                        {formatDelta(stock.diff, '$', 2)}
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
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-nav-left">
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              aria-label="Назад"
            >
              <BackIcon size={20} />
            </button>
            <div className="zen-header-left">
              <h1 className="zen-header-title">Настройки</h1>
              <span className="zen-header-sub">Оформление и данные</span>
            </div>
          </div>
        </div>
      </header>

      <div className="screen-content narrow-content">
        <div className="settings-section-title">Основные</div>
        <div className="zen-list-group">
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
        <div className="zen-list-group">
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
