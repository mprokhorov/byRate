import { useEffect, useMemo, useRef, useState } from 'react';
import type { NbrbRate } from '../types';
import { getCurrencyDisplayName } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { FlagIcon, SearchIcon, StarIcon } from './Icons';
import { SegmentedControl } from './SegmentedControl';

interface FavoritesSheetProps {
  open: boolean;
  title?: string;
  rates: NbrbRate[];
  includeByn?: boolean;
  selectedCodes: string[];
  onToggle: (code: string) => void;
  onClose: () => void;
}

export function FavoritesSheet({
  open,
  title = 'Изменение избранного',
  rates,
  includeByn = false,
  selectedCodes,
  onToggle,
  onClose,
}: FavoritesSheetProps) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const [tab, setTab] = useState<'favorites' | 'all'>('all');
  const [query, setQuery] = useState('');

  // Interactive 1:1 vertical drag-to-dismiss state
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ y: number; t: number } | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setDragY(0);
      setDragging(false);
      // Double rAF guarantees initial offscreen frame paints before spring-in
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
      setQuery('');
    }, 340);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const allItems = useMemo(() => {
    const base = rates.map((r) => ({
      code: r.code,
      name: getCurrencyDisplayName(r.code, r.name),
    }));
    if (includeByn) {
      base.unshift({ code: 'BYN', name: 'Белорусский рубль' });
    }
    return base.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  }, [rates, includeByn]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (tab === 'favorites' && !selectedCodes.includes(item.code)) return false;
      if (!q) return true;
      return item.code.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
    });
  }, [allItems, tab, selectedCodes, query]);

  if (!rendered) return null;

  const onDragStart = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, input')) return;
    dragStart.current = { y: e.clientY, t: performance.now() };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dy = e.clientY - dragStart.current.y;
    // Rubber-band resistance when pulling upward
    setDragY(dy < 0 ? dy * 0.18 : dy);
  };

  const onDragEnd = (e: React.PointerEvent) => {
    if (!dragStart.current) return;
    const dy = e.clientY - dragStart.current.y;
    const dt = Math.max(16, performance.now() - dragStart.current.t);
    const velocity = dy / dt; // px/ms
    dragStart.current = null;
    setDragging(false);

    if (dy > 110 || velocity > 0.55) {
      triggerHaptic('light');
      onClose();
    } else {
      setDragY(0);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) swipeStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && tab === 'favorites') {
        triggerHaptic('selection');
        setTab('all');
      } else if (dx > 0 && tab === 'all') {
        triggerHaptic('selection');
        setTab('favorites');
      }
    }
  };

  const backdropProgress = visible ? Math.max(0, 1 - dragY / 420) : 0;

  return (
    <div
      className={`sheet-backdrop ${visible ? 'is-open' : ''}`}
      style={{ opacity: backdropProgress }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          triggerHaptic('light');
          onClose();
        }
      }}
    >
      <div
        className={`sheet-panel ${visible ? 'is-open' : ''} ${dragging ? 'is-dragging' : ''}`}
        style={
          visible
            ? { transform: `translate3d(0, ${dragY}px, 0)` }
            : undefined
        }
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="sheet-drag-zone"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <div className="sheet-handle-bar" aria-hidden="true">
            <div className="sheet-handle" />
          </div>

          <div className="sheet-header">
            <h2 className="sheet-title">{title}</h2>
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

        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'favorites', label: `Избранное (${selectedCodes.length})` },
            { value: 'all', label: 'Все' },
          ]}
        />

        <div className="search-field sheet-search">
          <SearchIcon size={16} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск валюты или кода..."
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

        <div className="sheet-section-label">Курсы валют</div>

        <div className="sheet-body native-scroll">
          <div key={tab} className="zen-list-group tab-content-fade">
            {filtered.length === 0 ? (
              <div className="empty-state">Ничего не найдено</div>
            ) : (
              filtered.map((item) => {
                const isFav = selectedCodes.includes(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    className="fav-row"
                    onClick={() => {
                      triggerHaptic('selection');
                      onToggle(item.code);
                    }}
                  >
                    <div className="fav-row-left">
                      <FlagIcon code={item.code} size={30} />
                      <div className="fav-row-text">
                        <span className="fav-row-name">{item.name}</span>
                        <span className="fav-row-code">{item.code}</span>
                      </div>
                    </div>
                    <span className={`fav-star ${isFav ? 'is-active' : ''}`}>
                      <StarIcon size={20} filled={isFav} />
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
