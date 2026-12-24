import { useLayoutEffect, useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';

type TransitionType = 'theme' | 'tab-left' | 'tab-right' | 'sub-push' | 'sub-pop' | 'filter';

/**
 * 2026 Native View Transitions API wrapper with automatic reduced-motion and fallback handling.
 */
export function runViewTransition(update: () => void, type?: TransitionType): void {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (typeof document.startViewTransition !== 'function' || reduced) {
    update();
    return;
  }

  const root = document.documentElement;
  if (type) root.dataset.vt = type;

  const vt = document.startViewTransition(() => {
    flushSync(update);
  });

  vt.finished
    .catch(() => {})
    .finally(() => {
      if (type && root.dataset.vt === type) {
        delete root.dataset.vt;
      }
    });
}

const SPRING_FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * WAAPI FLIP list reordering hook:
 * Whenever `orderKey` changes (e.g. bank sort mode), every direct child with `data-flip-id`
 * smoothly glides from its old position to its new slot on the GPU compositor.
 */
export function useFlipList(
  containerRef: RefObject<HTMLElement | null>,
  orderKey: string
): void {
  const prevRects = useRef<Map<string, DOMRect>>(new Map());
  const prevKey = useRef<string>(orderKey);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-flip-id]'));
    const nextRects = new Map<string, DOMRect>();
    for (const el of nodes) {
      const id = el.dataset.flipId;
      if (id) nextRects.set(id, el.getBoundingClientRect());
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!reduced && prevKey.current !== orderKey && prevRects.current.size > 0) {
      for (const el of nodes) {
        const id = el.dataset.flipId;
        if (!id) continue;
        const before = prevRects.current.get(id);
        const after = nextRects.get(id);
        if (!before || !after) continue;

        const dx = before.left - after.left;
        const dy = before.top - after.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;

        el.animate(
          [
            { transform: `translate3d(${dx}px, ${dy}px, 0)` },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          {
            duration: 420,
            easing: SPRING_FLIP_EASING,
            composite: 'replace',
          }
        );
      }
    }

    prevRects.current = nextRects;
    prevKey.current = orderKey;
  }, [containerRef, orderKey]);
}
