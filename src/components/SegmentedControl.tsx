import { triggerHaptic } from '../utils/haptics';

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string | number> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/**
 * iOS-style Liquid Glass segmented control with a smoothly gliding spring pill thumb.
 */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  className = '',
}: SegmentedControlProps<T>) {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const count = Math.max(1, options.length);

  return (
    <div
      className={`segmented-control ${className}`.trim()}
      role="tablist"
      style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}
    >
      <div
        className="seg-thumb"
        aria-hidden="true"
        style={{
          width: `calc((100% - 7px) / ${count})`,
          transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
        }}
      />
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`seg-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => {
              if (!isActive) {
                triggerHaptic('selection');
                onChange(opt.value);
              }
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
