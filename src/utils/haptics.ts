/**
 * Tactile feedback helper matching trackBus standards:
 * - iOS 17.4+ Safari & PWA hardware Taptic Engine via hidden <input type="checkbox" switch>
 * - Android / Chromium Vibration API via navigator.vibrate()
 */

export type HapticStyle = 'selection' | 'light' | 'medium';

let iosSwitchLabel: HTMLLabelElement | null = null;
let lastHapticAt = 0;
let enabled = true;

export function setHapticsEnabled(next: boolean): void {
  enabled = next;
}

function isIosTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function ensureIosTapticSwitch(): HTMLLabelElement | null {
  if (typeof document === 'undefined' || !document.body) return null;
  if (iosSwitchLabel && document.body.contains(iosSwitchLabel)) {
    return iosSwitchLabel;
  }

  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.position = 'fixed';
  label.style.left = '-9999px';
  label.style.top = '-9999px';
  label.style.width = '1px';
  label.style.height = '1px';
  label.style.opacity = '0.001';
  label.style.pointerEvents = 'none';
  label.style.overflow = 'hidden';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  input.tabIndex = -1;
  input.setAttribute('aria-hidden', 'true');

  label.appendChild(input);
  document.body.appendChild(label);
  iosSwitchLabel = label;
  return label;
}

export function triggerHaptic(style: HapticStyle = 'selection'): void {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHapticAt < 35) return;
  lastHapticAt = now;

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const ms = style === 'medium' ? 14 : style === 'light' ? 9 : 6;
      navigator.vibrate(ms);
      return;
    }

    if (isIosTouchDevice()) {
      const label = ensureIosTapticSwitch();
      label?.click();
    }
  } catch {
    // Ignore unsupported platforms
  }
}
