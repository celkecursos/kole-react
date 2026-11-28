import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const semAssinatura = () => () => {};

/**
 * `true` only in the browser after hydration. On the server (SSR/Next.js) and in the
 * hydration render it's `false`, with no extra render in a client-only app.
 */
export function useNoNavegador(): boolean {
  return useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  );
}

function Portal({ children }: { children: ReactNode }) {
  return useNoNavegador() ? createPortal(children, document.body) : null;
}

/** `createPortal(node, document.body)` that doesn't break on SSR (there's no `document` there). */
export function portal(no: ReactNode) {
  return <Portal>{no}</Portal>;
}
