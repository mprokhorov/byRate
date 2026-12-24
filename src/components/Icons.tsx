import type { CSSProperties } from 'react';

interface IconProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

const KNOWN_FLAGS = new Set([
  'aed', 'amd', 'aud', 'azn', 'bgn', 'brl', 'byn', 'cad', 'chf', 'cny',
  'czk', 'dkk', 'eur', 'gbp', 'gel', 'hkd', 'huf', 'ils', 'inr', 'irr',
  'isk', 'jpy', 'kgs', 'krw', 'kwd', 'kzt', 'mdl', 'mxn', 'nok', 'nzd',
  'pln', 'ron', 'rsd', 'rub', 'sek', 'sgd', 'thb', 'tjs', 'try', 'uah',
  'usd', 'uzs', 'vnd', 'xdr', 'zar',
]);

const BANK_LOGO_MAP: Record<string, string> = {
  belarusbank: './banks/belarusbank.png',
  alfabank: './banks/alfabank.png',
  mtbank: './banks/mtbank.png',
  bsb: './banks/bsb.png',
  sber: './banks/sber.svg',
  belapb: './banks/belapb.png',
  prior: './banks/prior.svg',
  bnb: './banks/bnb.svg',
  rrb: './banks/rrb.png',
  dabrabyt: './banks/dabrabyt.png',
  techno: './banks/techno.svg',
};

export function FlagIcon({
  code,
  size = 40,
  className = '',
}: {
  code: string;
  size?: number;
  className?: string;
}) {
  const lower = code.toLowerCase();
  if (KNOWN_FLAGS.has(lower)) {
    return (
      <img
        src={`./flags/${lower}.svg`}
        alt={code.toUpperCase()}
        width={size}
        height={size}
        decoding="async"
        style={{ width: size, height: size }}
        className={`flag-circle ${className}`.trim()}
      />
    );
  }

  const c = code.toUpperCase();
  const hues = [210, 155, 260, 25, 340, 190, 42];
  const hash = c.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const hue = hues[hash % hues.length];
  return (
    <div
      className={`flag-fallback ${className}`.trim()}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, hsl(${hue} 65% 46%), hsl(${hue} 70% 30%))`,
        fontSize: Math.max(10, Math.round(size * 0.3)),
      }}
      aria-hidden="true"
    >
      {c.slice(0, 3)}
    </div>
  );
}

export function BankLogo({
  id,
  name,
  short,
  accent,
  size = 38,
}: {
  id: string;
  name: string;
  short: string;
  accent: string;
  size?: number;
}) {
  const src = BANK_LOGO_MAP[id];
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        decoding="async"
        style={{ width: size, height: size }}
        className="bank-logo-img"
      />
    );
  }

  return (
    <div className="bank-badge" style={{ background: accent, width: size, height: size }}>
      {short}
    </div>
  );
}

export function TabHomeIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20v-9.5Z" />
      <path d="M12 10.5v6M10 13.5h4" />
    </svg>
  );
}

export function TabBanksIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3l9-5Z" />
    </svg>
  );
}

export function TabCryptoIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 8h4a2 2 0 0 1 0 4h-4m0 0h4.5a2 2 0 0 1 0 4H9.5m0-8v8m2-9.5V8m0 8v1.5" />
    </svg>
  );
}

export function TabConverterIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16V4m0 0L3.5 7.5M7 4l3.5 3.5M17 8v12m0 0 3.5-3.5M17 20l-3.5-3.5" />
    </svg>
  );
}

export function TabMoreIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5.5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="18.5" cy="12" r="2" />
    </svg>
  );
}

export function SearchIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function FilterIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M7 12h10M10 18h4" />
    </svg>
  );
}

export function BackIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function EditIcon({ size = 19 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function ShareIcon({ size = 19 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12m0-12L8 7m4-4 4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}

export function StarIcon({ size = 20, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function RefreshIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 1-15.4 6.36M3 12a9 9 0 0 1 15.4-6.36" />
      <path d="M21 3v5h-5M3 21v-5h5" />
    </svg>
  );
}

export function RatesListIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.6 2.5 1.8c0 1.4-1.5 1.8-2.5 2.2-1 .4-2.5.8-2.5 2.2 0 1.2 1 1.8 2.5 1.8s2.5-.6 2.5-1.5" />
    </svg>
  );
}

export function ChartLineIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  );
}

export function ResourcesIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 3 21 19 3 19" />
      <path d="M7.5 14h9" />
    </svg>
  );
}

export function ArchiveIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

export function StocksIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20V14M9.3 20V10M14.7 20V12M20 20V6" />
    </svg>
  );
}

export function SettingsIcon({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

/**
 * Official graphical symbol of the Belarusian ruble (BYN),
 * approved by the National Bank of the Republic of Belarus (Resolution №25, Jan 27, 2026).
 */
export function BynSymbol({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0.1 0 2.46 2.65"
      aria-label="BYN"
      role="img"
      className={`byn-symbol ${className}`.trim()}
    >
      <path
        d="m.540018-.00017v1.76423h-.428397v.24908h.428397v.63252h1.03611c.28397 0 .48463-.03667.60255-.11007s.20665-.16768.26561-.28318c.06017-.11671.08992-.24213.08992-.37569 0-.16364-.04151-.30671-.12454-.42943-.08302-.12392-.19339-.2082-.33176-.2527-.13717-.0445-.32261-.06666-.55604-.06666h-.631486v-.81597h1.36633v-.31213h-1.71669zm.350366 1.42937h.467156c.23223 0 .39673.01207.49299.03617.09626.02406.17116.07285.22531.14625.05415.07339.08113.1649.08113.2744 0 .154-.04705.26923-.14211.34623-.09385.07701-.23535.11576-.42426.11576h-.700216v-.33487h.621156v-.24908h-.621156v-.33486z"
        fill="currentColor"
      />
    </svg>
  );
}
