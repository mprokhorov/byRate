import { useMemo, useState } from 'react';
import type { NbrbRate } from '../types';
import { formatNum, getCurrencyDisplayName } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { FlagIcon, SettingsIcon, ShareIcon } from '../components/Icons';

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
      <header className="zen-header">
        <div className="zen-header-inner">
          <div className="zen-header-left">
            <h1 className="zen-header-title">Конвертер</h1>
            <span className="zen-header-sub">По курсу НБРБ</span>
          </div>
          <div className="top-bar-actions">
            <button
              type="button"
              className="zen-icon-btn"
              onClick={() => {
                triggerHaptic('selection');
                onOpenEditor();
              }}
              aria-label="Настроить список валют"
              title="Настроить список валют"
            >
              <SettingsIcon size={19} />
            </button>
            <button
              type="button"
              className="zen-icon-btn"
              onClick={handleShare}
              aria-label="Поделиться расчётом"
              title="Поделиться"
            >
              <ShareIcon size={19} />
            </button>
          </div>
        </div>
      </header>

      <div className="screen-content">
        <div className="converter-layout">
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
                    <FlagIcon code={code} size={38} />
                    <div className="converter-meta">
                      <span className="converter-code">{code}</span>
                      <span className="converter-name">{getCurrencyDisplayName(code)}</span>
                    </div>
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
                  </div>
                </label>
              );
            })}
          </div>

          <div className="converter-aside">
            <div className="zen-outline-card">
              <div className="aside-title">Быстрая сумма ({activeCode})</div>
              <div className="quick-amounts">
                {[10, 50, 100, 250, 500, 1000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`filter-chip tabular-nums ${rawInput === String(preset) ? 'is-active' : ''}`}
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
            </div>
          </div>
        </div>

        {toast && <div className="toast-pill">{toast}</div>}
      </div>
    </div>
  );
}
