import type { CSSProperties } from 'react';

interface IconProps {
  size?: number;
  className?: string;
  style?: CSSProperties;
}

export function FlagIcon({
  code,
  size = 40,
  className = '',
}: {
  code: string;
  size?: number;
  className?: string;
}) {
  const c = code.toUpperCase();
  const s = { width: size, height: size };

  if (c === 'BYN') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-by">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-by)">
          <rect width="40" height="27" fill="#D22730" />
          <rect y="27" width="40" height="13" fill="#007A3D" />
          <rect width="7" height="40" fill="#FFFFFF" />
          <path
            d="M1.5 4 L5.5 8 L1.5 12 L5.5 16 L1.5 20 L5.5 24 L1.5 28 L5.5 32 L1.5 36"
            fill="none"
            stroke="#D22730"
            strokeWidth="2"
          />
        </g>
      </svg>
    );
  }

  if (c === 'USD') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-us">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-us)">
          <rect width="40" height="40" fill="#FFFFFF" />
          {[0, 6, 12, 18, 24, 30, 36].map((y) => (
            <rect key={y} y={y} width="40" height="3.2" fill="#D22730" />
          ))}
          <rect width="20" height="21" fill="#1E3A8A" />
          {[4, 9, 14].map((y) =>
            [4, 10, 16].map((x) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.15" fill="#FFFFFF" />
            ))
          )}
        </g>
      </svg>
    );
  }

  if (c === 'EUR') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#003399" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180);
          const x = 20 + Math.cos(angle) * 12;
          const y = 20 + Math.sin(angle) * 12;
          return <circle key={i} cx={x} cy={y} r="1.7" fill="#FFCC00" />;
        })}
      </svg>
    );
  }

  if (c === 'RUB') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-ru">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-ru)">
          <rect width="40" height="13.5" fill="#F8FAFC" />
          <rect y="13.5" width="40" height="13" fill="#0039A6" />
          <rect y="26.5" width="40" height="13.5" fill="#D52B1E" />
        </g>
      </svg>
    );
  }

  if (c === 'GBP') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-gb">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-gb)">
          <rect width="40" height="40" fill="#012169" />
          <path d="M0 0 L40 40 M40 0 L0 40" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M0 0 L40 40 M40 0 L0 40" stroke="#C8102E" strokeWidth="3.2" />
          <path d="M20 0 V40 M0 20 H40" stroke="#FFFFFF" strokeWidth="10" />
          <path d="M20 0 V40 M0 20 H40" stroke="#C8102E" strokeWidth="5.5" />
        </g>
      </svg>
    );
  }

  if (c === 'PLN') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-pl">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-pl)">
          <rect width="40" height="20" fill="#F8FAFC" />
          <rect y="20" width="40" height="20" fill="#DC143C" />
        </g>
      </svg>
    );
  }

  if (c === 'CHF') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#D52B1E" />
        <rect x="16.5" y="9" width="7" height="22" rx="1.2" fill="#FFFFFF" />
        <rect x="9" y="16.5" width="22" height="7" rx="1.2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (c === 'CNY') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#DE2910" />
        <circle cx="13" cy="14" r="4.2" fill="#FFDE00" />
        <circle cx="21" cy="9.5" r="1.4" fill="#FFDE00" />
        <circle cx="24" cy="13.5" r="1.4" fill="#FFDE00" />
        <circle cx="23.5" cy="18.5" r="1.4" fill="#FFDE00" />
        <circle cx="20" cy="21.5" r="1.4" fill="#FFDE00" />
      </svg>
    );
  }

  if (c === 'JPY') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#F8FAFC" />
        <circle cx="20" cy="20" r="8.5" fill="#BC002D" />
      </svg>
    );
  }

  if (c === 'AED') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-ae">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-ae)">
          <rect width="40" height="13.5" fill="#00732F" />
          <rect y="13.5" width="40" height="13" fill="#FFFFFF" />
          <rect y="26.5" width="40" height="13.5" fill="#111827" />
          <rect width="12" height="40" fill="#EF3340" />
        </g>
      </svg>
    );
  }

  if (c === 'AMD') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-am">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-am)">
          <rect width="40" height="13.5" fill="#D90012" />
          <rect y="13.5" width="40" height="13" fill="#0033A0" />
          <rect y="26.5" width="40" height="13.5" fill="#F2A800" />
        </g>
      </svg>
    );
  }

  if (c === 'UAH') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-ua">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-ua)">
          <rect width="40" height="20" fill="#0057B7" />
          <rect y="20" width="40" height="20" fill="#FFD700" />
        </g>
      </svg>
    );
  }

  if (c === 'KZT') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#00AFCA" />
        <circle cx="20" cy="18" r="6" fill="#FEC50C" />
        <path d="M11 26 Q20 30 29 26" fill="none" stroke="#FEC50C" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (c === 'TRY') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#E30A17" />
        <circle cx="17.5" cy="20" r="7.5" fill="#FFFFFF" />
        <circle cx="19.5" cy="20" r="6" fill="#E30A17" />
        <circle cx="26" cy="20" r="2.2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (c === 'CAD') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <clipPath id="fl-ca">
          <circle cx="20" cy="20" r="20" />
        </clipPath>
        <g clipPath="url(#fl-ca)">
          <rect width="11" height="40" fill="#D80621" />
          <rect x="11" width="18" height="40" fill="#FFFFFF" />
          <rect x="29" width="11" height="40" fill="#D80621" />
          <path d="M20 12 L22 18 L26 17 L23 22 L25 25 L20 24 L15 25 L17 22 L14 17 L18 18 Z" fill="#D80621" />
        </g>
      </svg>
    );
  }

  if (c === 'BRL') {
    return (
      <svg viewBox="0 0 40 40" style={s} className={`flag-circle ${className}`} aria-hidden="true">
        <circle cx="20" cy="20" r="20" fill="#009B3A" />
        <polygon points="20,7 34,20 20,33 6,20" fill="#FEDF00" />
        <circle cx="20" cy="20" r="6.5" fill="#002776" />
      </svg>
    );
  }

  // Crisp monogram badge for remaining currencies
  const hues = [210, 155, 260, 25, 340, 190, 42];
  const hash = c.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const hue = hues[hash % hues.length];
  return (
    <div
      className={`flag-fallback ${className}`}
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
