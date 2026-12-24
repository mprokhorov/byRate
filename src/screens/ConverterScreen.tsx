import { useMemo, useRef, useState } from 'react';
import type { NbrbRate } from '../types';
import { formatNum, getCurrencyDisplayName } from '../utils/format';
import { triggerHaptic } from '../utils/haptics';
import { FlagIcon, SettingsIcon, ShareIcon } from '../components/Icons';

interface ConverterScreenProps {
  rates: NbrbRate[];
  currencies: string[];
  onOpenEditor: () => void;
}

function formatEditableNumber(val: number): string {
  if (!Number.isFinite(val) || val === 0) return '';
  const decimals = val >= 100 ? 2 : 4;
  return String(Number(val.toFixed(decimals))).replace('.', ',');
}

function sanitizeDecimalInput(value: string): string {
  const cleaned = value.replace(/[^0-9.,]/g, '');
  let hasSep = false;
  let out = '';
  for (const ch of cleaned) {
    if (ch === '.' || ch === ',') {
      if (hasSep) continue;
      hasSep = true;
      out += ch;
    } else {
      out += ch;
    }
  }
  return out;
}

export function ConverterScreen({ rates, currencies, onOpenEditor }: ConverterScreenProps) {
  // True source of conversion so focusing another currency row NEVER mutates or transfers values
  const [sourceCode, setSourceCode] = useState<string>('USD');
  const [sourceAmount, setSourceAmount] = useState<number>(100);
  // Focused row & live typed text (null when focused row hasn't been edited yet)
  const [focusedCode, setFocusedCode] = useState<string>('USD');
  const [editText, setEditText] = useState<string | null>('100');
  const [toast, setToast] = useState<string | null>(null);
  const justFocusedRef = useRef(false);

  const activeFocusedCode = currencies.includes(focusedCode)
    ? focusedCode
    : (currencies[0] ?? 'USD');

  const unitInByn = useMemo(() => {
    const map = new Map<string, number>();
    map.set('BYN', 1);
    for (const r of rates) {
      map.set(r.code, r.rate / (r.scale || 1));
    }
    return map;
  }, [rates]);

  const bynAmount = useMemo(() => {
    const factor = unitInByn.get(sourceCode) ?? 1;
    return sourceAmount * factor;
  }, [sourceAmount, sourceCode, unitInByn]);

  const handleFocus = (code: string, input: HTMLInputElement) => {
    justFocusedRef.current = true;
    if (code !== activeFocusedCode) {
      triggerHaptic('selection');
      setFocusedCode(code);
      setEditText(null);
    } else if (editText === '0') {
      setEditText('');
    }
    requestAnimationFrame(() => {
      input.select();
    });
  };

  const handleInputChange = (code: string, value: string) => {
    justFocusedRef.current = false;
    const sanitized = sanitizeDecimalInput(value);
    setFocusedCode(code);
    setEditText(sanitized);
    setSourceCode(code);
    const parsed = Number.parseFloat(sanitized.replace(',', '.'));
    setSourceAmount(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
  };

  const handleQuickAmount = (preset: number) => {
    triggerHaptic('selection');
    setFocusedCode(activeFocusedCode);
    setSourceCode(activeFocusedCode);
    setSourceAmount(preset);
    setEditText(String(preset));
  };

  const handleReset = () => {
    triggerHaptic('light');
    setFocusedCode(activeFocusedCode);
    setSourceCode(activeFocusedCode);
    setSourceAmount(0);
    setEditText('');
  };

  const handleShare = async () => {
    triggerHaptic('light');
    const lines = currencies.map((code) => {
      const rate = unitInByn.get(code) ?? 1;
      const val = code === sourceCode ? sourceAmount : bynAmount / rate;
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
            <span className="zen-header-sub">Официальный курс</span>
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
              const isFocused = code === activeFocusedCode;
              const rate = unitInByn.get(code) ?? 1;
              const converted = code === sourceCode ? sourceAmount : bynAmount / rate;

              const displayValue = isFocused
                ? editText !== null
                  ? editText
                  : formatEditableNumber(converted)
                : converted === 0
                  ? '0'
                  : formatNum(converted, converted >= 100 ? 2 : 4);

              return (
                <label
                  key={code}
                  className={`converter-row ${isFocused ? 'is-focused' : ''}`}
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
                      onFocus={(e) => handleFocus(code, e.currentTarget)}
                      onMouseUp={(e) => {
                        if (justFocusedRef.current) {
                          e.preventDefault();
                          justFocusedRef.current = false;
                        }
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
              <div className="aside-title">Быстрая сумма ({activeFocusedCode})</div>
              <div className="quick-amounts">
                {[10, 50, 100, 250, 500, 1000].map((preset) => {
                  const isActivePreset =
                    sourceCode === activeFocusedCode &&
                    sourceAmount === preset &&
                    editText === String(preset);
                  return (
                    <button
                      key={preset}
                      type="button"
                      className={`filter-chip tabular-nums ${isActivePreset ? 'is-active' : ''}`}
                      onClick={() => handleQuickAmount(preset)}
                    >
                      {preset}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="filter-chip"
                  onClick={handleReset}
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
