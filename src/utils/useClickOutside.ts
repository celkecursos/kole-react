import { useEffect, type RefObject } from 'react';

/** Calls `aoClicarFora` on pointerdown outside ALL the given elements. */
export function useClickOutside(
  refs: Array<RefObject<HTMLElement | null>>,
  active: boolean,
  onClickOutside: () => void,
) {
  useEffect(() => {
    if (!active) return;
    const handler = (e: PointerEvent) => {
      const target = e.target as Node;
      if (refs.some((r) => r.current?.contains(target))) return;
      onClickOutside();
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
    // refs são estáveis (useRef); o callback muda a cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, onClickOutside]);
}
