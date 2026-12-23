import { useMemo, useState } from 'react';
import type { NbrbRate } from '../types';
import { formatNum, getCurrencyDisplayName } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { EditIcon, FlagIcon, ShareIcon } from '../components/Icons';

interface ConverterScreenProps {
  rates: NbrbRate[];
  currencies: string[];
  onOpenEditor: () => void;
}

export function ConverterScreen({ rates, currencies, onOpenEditor }: ConverterScreenProps) {
  const [activeCode, setActiveCode] = useState<string>('USD');
  const [rawInput, setRawInput] = useState<string>('100');
  const [toast, setToast] = useState<string | null>(null);

  const unitInByn = useMemo(() => {
    const map = new Map<string, number>();
    map.set('BYN', 1);
    for (const r of rates) {
      map.set(r.code, r.rate / (r.scale || 1));
    }
    return map;
  }, [rates]);

  const numericAmount = useMemo(() => {
    const cleaned = rawInput.replace(/\s+/g, '').replace(',', '.');
    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [rawInput]);

  const bynAmount = useMemo(() => {
    const factor = unitInByn.get(activeCode) ?? 1;
    return numericAmount * factor;
  }, [numericAmount, activeCode, unitInByn]);

  const handleInputChange = (code: string, value: string) => {
    const sanitized = value.replace(/[^0-9.,]/g, '');
    setActiveCode(code);
    setRawInput(sanitized);
  };

  const handleShare = async () => {
    triggerHaptic('light');
    const lines = currencies.map((code) => {
      const rate = unitInByn.get(code) ?? 1;
      const val = code === activeCode ? numericAmount : bynAmount / rate;
      return `${code}: ${formatNum(val, 2)}`;
    });
    const text = `Конвертация byRate (НБРБ):\n${lines.join('\n')}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: 'byRate — Конвертер валют', text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setToast('Скопировано в буфер');
      window.setTimeout(() => setToast(null), 1800);
    } catch {
      // User cancelled share
    }
  };

  return (
    <div className="screen-scroll native-scroll">
      <header className="glass-top-chrome">
        <div className="top-bar">
          <span className="glass-status-chip">По курсу НБРБ</span>
          <div className="glass-pill-group">
            <button
              type="button"
              className="glass-group-btn"
              onClick={() => {
                triggerHaptic('selection');
                onOpenEditor();
              }}
              aria-label="Изменить список валют"
            >
              <EditIcon size={18} />
            </button>
            <div className="glass-group-divider" />
            <button
              type="button"
              className="glass-group-btn"
              onClick={handleShare}
              aria-label="Поделиться расчётом"
            >
              <ShareIcon size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="screen-content">
        <h1 className="page-title">Конвертер валют</h1>

        <div className="converter-card">
          {currencies.map((code) => {
            const isActive = code === activeCode;
            const rate = unitInByn.get(code) ?? 1;
            const converted = bynAmount / rate;
            const displayValue = isActive
              ? rawInput
              : converted === 0
                ? '0'
                : formatNum(converted, converted >= 100 ? 2 : 4);

            return (
              <label
                key={code}
                className={`converter-row ${isActive ? 'is-focused' : ''}`}
                onClick={() => {
                  if (!isActive) {
                    triggerHaptic('selection');
                    setActiveCode(code);
                    setRawInput(converted > 0 ? String(Number(converted.toFixed(2))) : '');
                  }
                }}
              >
                <div className="converter-left">
                  <span className="icon-halo">
                    <FlagIcon code={code} size={42} />
                  </span>
                  <span className="converter-code">{code}</span>
                </div>
                <div className="converter-right">
                  <input
                    type="text"
                    inputMode="decimal"
                    className="converter-input tabular-nums"
                    value={displayValue}
                    placeholder="0"
                    onFocus={(e) => {
                      setActiveCode(code);
                      if (rawInput === '0') setRawInput('');
                      e.currentTarget.select();
                    }}
                    onChange={(e) => handleInputChange(code, e.target.value)}
                    aria-label={`Сумма в ${code}`}
                  />
                  <span className="converter-name">{getCurrencyDisplayName(code)}</span>
                </div>
              </label>
            );
          })}
        </div>

        <div className="quick-amounts">
          {[10, 50, 100, 500, 1000].map((preset) => (
            <button
              key={preset}
              type="button"
              className="filter-chip tabular-nums"
              onClick={() => {
                triggerHaptic('selection');
                setRawInput(String(preset));
              }}
            >
              {preset}
            </button>
          ))}
          <button
            type="button"
            className="filter-chip"
            onClick={() => {
              triggerHaptic('light');
              setRawInput('0');
            }}
          >
            Сброс
          </button>
        </div>

        {toast && <div className="toast-pill">{toast}</div>}
      </div>
    </div>
  );
}
