import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { triggerHaptic } from '../utils/haptics';
import { BackIcon, ChevronRightIcon } from './Icons';

interface DatePickerSheetProps {
  open: boolean;
  value: string; // YYYY-MM-DD
  minDate: string; // YYYY-MM-DD
  maxDate: string; // YYYY-MM-DD
  onSelect: (isoDate: string) => void;
  onClose: () => void;
}

const MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTHS_SHORT = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
];

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function parseIso(iso: string): { y: number; m: number; d: number } {
  const [y, m, d] = iso.split('-').map(Number);
  return { y: y || 2026, m: (m || 1) - 1, d: d || 1 };
}

function toIso(y: number, m: number, d: number): string {
  const mm = String(m + 1).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

function shiftIsoDate(iso: string, deltaDays: number, deltaMonths = 0, deltaYears = 0): string {
  const { y, m, d } = parseIso(iso);
  const dt = new Date(Date.UTC(y + deltaYears, m + deltaMonths, d + deltaDays));
  return toIso(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

function clampIso(iso: string, minDate: string, maxDate: string): string {
  if (iso < minDate) return minDate;
  if (iso > maxDate) return maxDate;
  return iso;
}

export function DatePickerSheet({
  open,
  value,
  minDate,
  maxDate,
  onSelect,
  onClose,
}: DatePickerSheetProps) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  const initial = parseIso(value);
  const [viewYear, setViewYear] = useState(initial.y);
  const [viewMonth, setViewMonth] = useState(initial.m);
  const [mode, setMode] = useState<'days' | 'years' | 'months'>('days');

  // 1:1 drag-to-dismiss on mobile
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ y: number; t: number } | null>(null);

  useEffect(() => {
    if (open) {
      const p = parseIso(value);
      setViewYear(p.y);
      setViewMonth(p.m);
      setMode('days');
      setRendered(true);
      setDragY(0);
      setDragging(false);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }
    setVisible(false);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setDragY(0);
    }, 340);
    return () => window.clearTimeout(timer);
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const minParsed = useMemo(() => parseIso(minDate), [minDate]);
  const maxParsed = useMemo(() => parseIso(maxDate), [maxDate]);

  const yearsList = useMemo(() => {
    const arr: number[] = [];
    for (let y = maxParsed.y; y >= minParsed.y; y--) {
      arr.push(y);
    }
    return arr;
  }, [minParsed.y, maxParsed.y]);

  const daysCells = useMemo(() => {
    const firstDow = (new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay() + 6) % 7; // Mon = 0
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells: ({ day: number; iso: string; disabled: boolean } | null)[] = [];
    for (let i = 0; i < firstDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(viewYear, viewMonth, d);
      cells.push({
        day: d,
        iso,
        disabled: iso < minDate || iso > maxDate,
      });
    }
    return cells;
  }, [viewYear, viewMonth, minDate, maxDate]);

  const canGoPrevMonth =
    viewYear > minParsed.y || (viewYear === minParsed.y && viewMonth > minParsed.m);
  const canGoNextMonth =
    viewYear < maxParsed.y || (viewYear === maxParsed.y && viewMonth < maxParsed.m);

  const stepMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    const ny = dt.getUTCFullYear();
    const nm = dt.getUTCMonth();
    if (ny < minParsed.y || (ny === minParsed.y && nm < minParsed.m)) return;
    if (ny > maxParsed.y || (ny === maxParsed.y && nm > maxParsed.m)) return;
    triggerHaptic('selection');
    setViewYear(ny);
    setViewMonth(nm);
  };

  const pickDate = (iso: string) => {
    const clamped = clampIso(iso, minDate, maxDate);
    triggerHaptic('selection');
    onSelect(clamped);
    onClose();
  };

  if (!rendered) return null;

  const onDragStart = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStart.current = { y: e.clientY, t: performance.now() };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dy = e.clientY - dragStart.current.y;
    setDragY(dy < 0 ? dy * 0.18 : dy);
  };

  const onDragEnd = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dy = e.clientY - dragStart.current.y;
    const dt = Math.max(16, performance.now() - dragStart.current.t);
    const velocity = dy / dt;
    dragStart.current = null;
    setDragging(false);
    if (dy > 100 || velocity > 0.55) {
      triggerHaptic('light');
      onClose();
    } else {
      setDragY(0);
    }
  };

  const presets = [
    { label: 'Сегодня', iso: maxDate },
    { label: 'Вчера', iso: clampIso(shiftIsoDate(maxDate, -1), minDate, maxDate) },
    { label: '−1 мес.', iso: clampIso(shiftIsoDate(maxDate, 0, -1), minDate, maxDate) },
    { label: '−1 год', iso: clampIso(shiftIsoDate(maxDate, 0, 0, -1), minDate, maxDate) },
  ];

  const backdropOpacity = visible ? Math.max(0.15, 1 - Math.max(0, dragY) / 420) : 0;

  return createPortal(
    <div
      className={`sheet-backdrop ${visible ? 'is-open' : ''}`}
      style={{ opacity: backdropOpacity }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          triggerHaptic('light');
          onClose();
        }
      }}
    >
      <div
        className={`sheet-panel date-sheet-panel ${visible ? 'is-open' : ''} ${dragging ? 'is-dragging' : ''}`}
        style={dragging || dragY !== 0 ? { transform: `translate3d(0, ${dragY}px, 0)` } : undefined}
        role="dialog"
        aria-modal="true"
        aria-label="Выбор даты архива"
      >
        <div
          className="sheet-drag-zone"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <div className="sheet-handle-bar">
            <span className="sheet-handle" />
          </div>

          <div className="sheet-header">
            <h2 className="sheet-title">Выбор даты</h2>
            <button
              type="button"
              className="zen-primary-pill"
              onClick={() => {
                triggerHaptic('light');
                onClose();
              }}
            >
              Готово
            </button>
          </div>
        </div>

        <div className="date-presets-row">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              className={`filter-chip ${value === p.iso ? 'is-active' : ''}`}
              onClick={() => pickDate(p.iso)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="cal-nav-bar">
          <button
            type="button"
            className="zen-icon-btn cal-step-btn"
            disabled={mode !== 'days' || !canGoPrevMonth}
            onClick={() => stepMonth(-1)}
            aria-label="Предыдущий месяц"
          >
            <BackIcon size={18} />
          </button>

          <button
            type="button"
            className={`cal-month-trigger ${mode !== 'days' ? 'is-active' : ''}`}
            onClick={() => {
              triggerHaptic('selection');
              setMode((m) => (m === 'days' ? 'years' : 'days'));
            }}
          >
            <span>
              {mode === 'years'
                ? 'Выберите год'
                : mode === 'months'
                  ? `${viewYear} год`
                  : `${MONTHS_NOMINATIVE[viewMonth]} ${viewYear}`}
            </span>
            <span className="cal-caret" aria-hidden="true">
              {mode === 'days' ? '▾' : '▴'}
            </span>
          </button>

          <button
            type="button"
            className="zen-icon-btn cal-step-btn"
            disabled={mode !== 'days' || !canGoNextMonth}
            onClick={() => stepMonth(1)}
            aria-label="Следующий месяц"
          >
            <ChevronRightIcon size={18} />
          </button>
        </div>

        {mode === 'days' && (
          <div className="cal-body tab-content-fade" key={`d-${viewYear}-${viewMonth}`}>
            <div className="cal-weekdays">
              {WEEKDAYS.map((w) => (
                <span key={w} className="cal-weekday">
                  {w}
                </span>
              ))}
            </div>
            <div className="cal-days-grid">
              {daysCells.map((cell, idx) => {
                if (!cell) return <span key={`e-${idx}`} className="cal-empty" />;
                const isSelected = cell.iso === value;
                const isToday = cell.iso === maxDate;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={cell.disabled}
                    className={`cal-day-btn tabular-nums ${isSelected ? 'is-selected' : ''} ${
                      isToday && !isSelected ? 'is-today' : ''
                    }`}
                    onClick={() => pickDate(cell.iso)}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'years' && (
          <div className="cal-years-scroll native-scroll tab-content-fade">
            <div className="cal-years-grid">
              {yearsList.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  className={`cal-choice-btn tabular-nums ${yr === viewYear ? 'is-selected' : ''}`}
                  onClick={() => {
                    triggerHaptic('selection');
                    setViewYear(yr);
                    // Clamp month if jumping into boundary year
                    if (yr === minParsed.y && viewMonth < minParsed.m) {
                      setViewMonth(minParsed.m);
                    } else if (yr === maxParsed.y && viewMonth > maxParsed.m) {
                      setViewMonth(maxParsed.m);
                    }
                    setMode('months');
                  }}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'months' && (
          <div className="cal-body tab-content-fade">
            <div className="cal-months-grid">
              {MONTHS_SHORT.map((label, mIdx) => {
                const disabled =
                  (viewYear === minParsed.y && mIdx < minParsed.m) ||
                  (viewYear === maxParsed.y && mIdx > maxParsed.m);
                return (
                  <button
                    key={label}
                    type="button"
                    disabled={disabled}
                    className={`cal-choice-btn ${mIdx === viewMonth ? 'is-selected' : ''}`}
                    onClick={() => {
                      triggerHaptic('selection');
                      setViewMonth(mIdx);
                      setMode('days');
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
