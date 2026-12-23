import { useMemo, useRef, useState } from 'react';
import type { NbrbRate } from '../types';
import { getCurrencyDisplayName } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { FlagIcon, SearchIcon, StarIcon } from './Icons';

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
  const [tab, setTab] = useState<'favorites' | 'all'>('all');
  const [query, setQuery] = useState('');
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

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

  if (!open) return null;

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

  return (
    <div
      className="sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          triggerHaptic('light');
          onClose();
        }
      }}
    >
      <div
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="sheet-handle-bar" aria-hidden="true">
          <div className="sheet-handle" />
        </div>

        <div className="sheet-header">
          <h2 className="sheet-title">{title}</h2>
          <button
            type="button"
            className="glass-pill-btn primary"
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
          >
            Готово
          </button>
        </div>

        {/* Text-only segmented tabs per trackbus-design */}
        <div className="segmented-control" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'favorites'}
            className={`seg-btn ${tab === 'favorites' ? 'is-active' : ''}`}
            onClick={() => {
              triggerHaptic('selection');
              setTab('favorites');
            }}
          >
            Избранное ({selectedCodes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`seg-btn ${tab === 'all' ? 'is-active' : ''}`}
            onClick={() => {
              triggerHaptic('selection');
              setTab('all');
            }}
          >
            Все
          </button>
        </div>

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
          <div className="glass-list-group">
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
                      <span className="icon-halo sm">
                        <FlagIcon code={item.code} size={30} />
                      </span>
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
