import { useCallback, useEffect, useState } from 'react';
import type {
  AppSettings,
  BankRate,
  CryptoCoin,
  MainTab,
  MoreSubpage,
  NbrbRate,
} from './types';
import { fetchBankRates, fetchCryptoRates, fetchNbrbRates } from './utils/api';
import { formatShortDate } from './utils/format';
import { setHapticsEnabled, triggerHaptic } from './utils/haptics';
import { runViewTransition } from './utils/transitions';
import {
  TabBanksIcon,
  TabConverterIcon,
  TabCryptoIcon,
  TabHomeIcon,
  TabMoreIcon,
} from './components/Icons';
import { FavoritesSheet } from './components/FavoritesSheet';
import { HomeScreen } from './screens/HomeScreen';
import { ExchangersScreen } from './screens/ExchangersScreen';
import { CryptoScreen } from './screens/CryptoScreen';
import { ConverterScreen } from './screens/ConverterScreen';
import { MoreScreen } from './screens/MoreScreen';

const SETTINGS_KEY = 'byrate_settings_v1';
const TAB_ORDER: MainTab[] = ['home', 'banks', 'crypto', 'converter', 'more'];

const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'dark',
  hapticsEnabled: true,
  favoriteCurrencies: ['EUR', 'RUB', 'USD'],
  favoriteCrypto: ['BTC'],
  converterCurrencies: ['BYN', 'EUR', 'GBP', 'USD'],
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [tabDir, setTabDir] = useState<'left' | 'right' | 'none'>('none');
  const [moreSubpage, setMoreSubpage] = useState<MoreSubpage>(null);
  const [chartCurrency, setChartCurrency] = useState<string>('USD');

  const [nbrbRates, setNbrbRates] = useState<NbrbRate[]>([]);
  const [nbrbDate, setNbrbDate] = useState<string | null>(null);
  const [nbrbUpdatedAt, setNbrbUpdatedAt] = useState<string | null>(null);
  const [banks, setBanks] = useState<BankRate[]>([]);
  const [crypto, setCrypto] = useState<CryptoCoin[]>([]);
  const [cryptoUpdatedAt, setCryptoUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [favSheetMode, setFavSheetMode] = useState<'home' | 'converter' | null>(null);

  // Sync theme & status bar color using native View Transitions API
  useEffect(() => {
    const applyTheme = (animate: boolean) => {
      const root = document.documentElement;
      const dark =
        settings.themeMode === 'dark' ||
        (settings.themeMode === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      const nextTheme = dark ? 'dark' : 'light';
      const apply = () => {
        root.dataset.theme = nextTheme;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', dark ? '#101012' : '#FFFFFF');
      };

      if (animate && root.dataset.theme && root.dataset.theme !== nextTheme) {
        runViewTransition(apply, 'theme');
      } else {
        apply();
      }
    };
    applyTheme(true);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (settings.themeMode === 'system') applyTheme(true);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [settings.themeMode]);

  useEffect(() => {
    setHapticsEnabled(settings.hapticsEnabled);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    await Promise.allSettled([
      fetchNbrbRates().then((res) => {
        setNbrbRates(res.rates || []);
        setNbrbDate(res.date || null);
        setNbrbUpdatedAt(res.updatedAt || null);
      }),
      fetchBankRates().then((res) => {
        setBanks(res.banks || []);
      }),
      fetchCryptoRates().then((res) => {
        setCrypto(res.coins || []);
        setCryptoUpdatedAt(res.updatedAt || null);
      }),
    ]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const toggleCurrency = (mode: 'home' | 'converter', code: string) => {
    const field = mode === 'home' ? 'favoriteCurrencies' : 'converterCurrencies';
    setSettings((prev) => {
      const current = prev[field];
      const exists = current.includes(code);
      if (exists && current.length <= 1) return prev;
      const next = exists ? current.filter((c) => c !== code) : [...current, code];
      return { ...prev, [field]: next };
    });
  };

  const toggleFavoriteCrypto = (symbol: string) => {
    setSettings((prev) => {
      const exists = prev.favoriteCrypto.includes(symbol);
      const next = exists
        ? prev.favoriteCrypto.filter((s) => s !== symbol)
        : [...prev.favoriteCrypto, symbol];
      return { ...prev, favoriteCrypto: next };
    });
  };

  const switchTab = (nextTab: MainTab) => {
    triggerHaptic('selection');
    if (nextTab === activeTab) {
      if (nextTab === 'more') setMoreSubpage(null);
      return;
    }
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    setTabDir(nextIdx > prevIdx ? 'right' : 'left');
    setActiveTab(nextTab);
  };

  const activeIdx = TAB_ORDER.indexOf(activeTab);

  const tabs: { id: MainTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Главная', icon: <TabHomeIcon size={21} /> },
    { id: 'banks', label: 'Обменники', icon: <TabBanksIcon size={21} /> },
    { id: 'crypto', label: 'Крипта', icon: <TabCryptoIcon size={21} /> },
    { id: 'converter', label: 'Конвертер', icon: <TabConverterIcon size={21} /> },
    { id: 'more', label: 'Ещё', icon: <TabMoreIcon size={21} /> },
  ];

  const isDarkTheme =
    settings.themeMode === 'dark' ||
    (settings.themeMode === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <div className="app-shell">
      {/* Desktop Responsive Sidebar Navigation (>= 860px) */}
      <aside className="desktop-sidebar" aria-label="Навигация">
        <div className="sidebar-brand">
          <img src="./icons/icon.svg?v=2" alt="byRate" className="sidebar-logo" />
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-name">byRate</span>
            <span className="sidebar-brand-sub">Беларусь · НБРБ</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div
            className="sidebar-active-pill"
            aria-hidden="true"
            style={{ transform: `translate3d(0, ${activeIdx * 48}px, 0)` }}
          />
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => switchTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="sidebar-nav-icon">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {nbrbDate && (
            <div className="sidebar-date-chip">
              <span className="status-dot" />
              <span>НБРБ на {formatShortDate(nbrbDate)}</span>
            </div>
          )}
          <button
            type="button"
            className="sidebar-theme-btn"
            onClick={() => {
              triggerHaptic('selection');
              updateSettings({ themeMode: isDarkTheme ? 'light' : 'dark' });
            }}
          >
            <span>{isDarkTheme ? 'Светлая тема' : 'Тёмная тема'}</span>
          </button>
        </div>
      </aside>

      {/* Main Responsive Workspace */}
      <main className="app-main">
        <div key={activeTab} className={`screen-transition dir-${tabDir}`}>
          {activeTab === 'home' && (
            <HomeScreen
              rates={nbrbRates}
              favoriteCurrencies={settings.favoriteCurrencies}
              crypto={crypto}
              favoriteCrypto={settings.favoriteCrypto}
              cryptoUpdatedAt={cryptoUpdatedAt}
              loading={loading}
              onRefresh={() => void refreshAll()}
              onOpenFavorites={() => setFavSheetMode('home')}
              onSelectCurrencyChart={(code) => {
                setChartCurrency(code);
                setMoreSubpage('chart');
                setTabDir('right');
                setActiveTab('more');
              }}
              onOpenCryptoTab={() => switchTab('crypto')}
            />
          )}

          {activeTab === 'banks' && <ExchangersScreen banks={banks} loading={loading} />}

          {activeTab === 'crypto' && (
            <CryptoScreen
              coins={crypto}
              updatedAt={cryptoUpdatedAt}
              favoriteCrypto={settings.favoriteCrypto}
              onToggleFavorite={toggleFavoriteCrypto}
            />
          )}

          {activeTab === 'converter' && (
            <ConverterScreen
              rates={nbrbRates}
              currencies={settings.converterCurrencies}
              onOpenEditor={() => setFavSheetMode('converter')}
            />
          )}

          {activeTab === 'more' && (
            <MoreScreen
              subpage={moreSubpage}
              onNavigate={setMoreSubpage}
              rates={nbrbRates}
              chartCurrency={chartCurrency}
              onChangeChartCurrency={setChartCurrency}
              settings={settings}
              onUpdateSettings={updateSettings}
              onOpenFavorites={() => setFavSheetMode('home')}
              lastUpdatedAt={nbrbUpdatedAt}
            />
          )}
        </div>
      </main>

      {/* Mobile Edge-to-Edge Docked Zenmoney Bottom Tab Bar (< 860px) */}
      <nav className="tabbar-dock" aria-label="Навигация">
        <div className="tabbar-bar">
          <div
            className="tabbar-indicator"
            aria-hidden="true"
            style={{
              transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
            }}
          />
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`tabbar-item ${isActive ? 'is-active' : ''}`}
                onClick={() => switchTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="tabbar-icon">{tab.icon}</span>
                <span className="tabbar-label">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <FavoritesSheet
        open={favSheetMode !== null}
        title={
          favSheetMode === 'converter' ? 'Валюты конвертера' : 'Изменение избранного'
        }
        rates={nbrbRates}
        includeByn={favSheetMode === 'converter'}
        selectedCodes={
          favSheetMode === 'converter'
            ? settings.converterCurrencies
            : settings.favoriteCurrencies
        }
        onToggle={(code) => {
          if (favSheetMode) toggleCurrency(favSheetMode, code);
        }}
        onClose={() => setFavSheetMode(null)}
      />
    </div>
  );
}

export default App;
