import { Icon } from '../../utils/Icon';
import { createContext, useCallback, useContext, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, type ButtonSeverity } from '../Button/Button';
import { Overlay } from '../Dialog/Overlay';
import './Confirm.css';
import { useMessages } from '../../i18n/context';

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  severity?: Exclude<ButtonSeverity, 'secondary'>;
  icon?: string;
  acceptLabel?: string;
  rejectLabel?: string;
  acceptIcon?: string;
  /** Only the OK button (notice). */
  okOnly?: boolean;
}

/** Removal: always red and with a trash can (can't be changed). */
export type RemoveOptions = Omit<Partial<ConfirmOptions>, 'severity' | 'acceptIcon' | 'okOnly'>;

/** Notice: a single button, just to acknowledge. */
export type NoticeOptions = Omit<ConfirmOptions, 'okOnly' | 'rejectLabel'>;

export interface ConfirmFn {
  (options: ConfirmOptions): Promise<boolean>;
  /** The standard shortcut for deleting saved data (irreversible). */
  remove: (options?: RemoveOptions) => Promise<boolean>;
  /** Acknowledgment only — "alert" is `notify({ severity: 'danger' })`. */
  notify: (options: NoticeOptions) => Promise<void>;
}

const Ctx = createContext<ConfirmFn | null>(null);

const DEFAULT_ICON: Record<string, string> = {
  pri: 'circle-question-mark',
  ok: 'circle-check',
  warn: 'triangle-alert',
  err: 'trash-2',
};

/** Provides `useConfirm()` to the tree. Already included in `UiProvider`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const t = useMessages();
  const [current, setCurrent] = useState<ConfirmOptions | null>(null);
  const resolve = useRef<((v: boolean) => void) | null>(null);
  const titleId = useId();
  const msgId = useId();

  const confirm = useCallback((options: ConfirmOptions) => {
    resolve.current?.(false);
    setCurrent(options);
    return new Promise<boolean>((res) => {
      resolve.current = res;
    });
  }, []);

  const api = useMemo<ConfirmFn>(
    () =>
      Object.assign((o: ConfirmOptions) => confirm(o), {
        remove: (o: RemoveOptions = {}) =>
          confirm({
            title: t.confirm.removeTitle,
            message: t.confirm.removeMessage,
            acceptLabel: t.common.remove,
            ...o,
            severity: 'danger',
            icon: 'trash-2',
            acceptIcon: 'trash-2',
          }),
        notify: (o: NoticeOptions) =>
          confirm({ acceptLabel: t.confirm.gotIt, icon: o.severity && o.severity !== 'primary' ? undefined : 'info', ...o, okOnly: true }).then(
            () => undefined,
          ),
      }),
    [confirm, t],
  );

  const answer = (v: boolean) => {
    resolve.current?.(v);
    resolve.current = null;
    setCurrent(null);
  };

  const sev = current?.severity ?? 'primary';

  return (
    <Ctx.Provider value={api}>
      {children}
      {current && (
        <Overlay
          onDismiss={() => answer(false)}
          labelId={titleId}
          descriptionId={current.message ? msgId : undefined}
          initialFocus="[data-accept]"
          className="kl-dialog kl-dialog--small kl-confirm"
        >
          <div className="kl-confirm-head">
            <span className="kl-confirm-badge" data-sev-confirm={sev}>
              <Icon icon={current.icon ?? DEFAULT_ICON[sev]} />
            </span>
            <span className="kl-confirm-title" id={titleId}>
              {current.title}
            </span>
          </div>
          {current.message && (
            <p className="kl-confirm-msg" id={msgId}>
              {current.message}
            </p>
          )}
          <div className="kl-confirm-footer">
            {!current.okOnly && (
              <Button label={current.rejectLabel ?? t.common.cancel} appearance="text" severity="secondary" onClick={() => answer(false)} />
            )}
            <Button
              data-accept=""
              label={current.acceptLabel ?? (current.okOnly ? t.common.ok : t.common.confirm)}
              icon={current.acceptIcon}
              severity={sev}
              onClick={() => answer(true)}
            />
          </div>
        </Overlay>
      )}
    </Ctx.Provider>
  );
}

/**
 * `const confirm = useConfirm();`
 * `if (await confirm({ title: 'Delete?', severity: 'danger' })) …`
 * `if (await confirm.remove({ message: '"TJ-PR 2026" will be removed.' })) …`
 * `await confirm.notify({ title: 'Deadline passed', severity: 'warning' })`
 */
export function useConfirm(): ConfirmFn {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useConfirmacao precisa de <ProvedorConfirmacao> (ou <ProvedorUi>) acima na árvore.');
  return ctx;
}
