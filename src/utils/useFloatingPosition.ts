import { useCallback, useLayoutEffect, useState, type RefObject } from 'react';

export interface FloatingPosition {
  top: number;
  left: number;
  width: number;
  /** true when it opened UPWARD for lack of space below */
  above: boolean;
}

/**
 * `fixed` position of a floating panel anchored to an element (select,
 * tooltip). Recomputes on scroll (of any container) and resize.
 */
export function useFloatingPosition(
  anchor: RefObject<HTMLElement | null>,
  open: boolean,
  estimatedHeight = 260,
  spacing = 4,
): FloatingPosition | null {
  const [pos, setPos] = useState<FloatingPosition | null>(null);

  const measure = useCallback(() => {
    const el = anchor.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const below = window.innerHeight - r.bottom;
    const above = below < estimatedHeight && r.top > below;
    setPos({
      top: above ? r.top - spacing : r.bottom + spacing,
      left: r.left,
      width: r.width,
      above,
    });
  }, [anchor, estimatedHeight, spacing]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, measure]);

  return pos;
}
