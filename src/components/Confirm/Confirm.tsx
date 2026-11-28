import { Icon } from '../../utils/Icon';
import { createContext, useCallback, useContext, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, type ButtonSeverity } from '../Button/Button';
import { Sobreposicao } from '../Dialog/Overlay';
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
  (opcoes: ConfirmOptions): Promise<boolean>;
  /** The standard shortcut for deleting saved data (irreversible). */
  remove: (opcoes?: RemoveOptions) => Promise<boolean>;
  /** Acknowledgment only — "alert" is `notify({ severity: 'danger' })`. */
  notify: (opcoes: NoticeOptions) => Promise<void>;
}

const Ctx = createContext<ConfirmFn | null>(null);

const ICONE_PADRAO: Record<string, string> = {
  pri: 'circle-question-mark',
  ok: 'circle-check',
  warn: 'triangle-alert',
  err: 'trash-2',
};

/** Provides `useConfirm()` to the tree. Already included in `UiProvider`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const t = useMessages();
  const [atual, setAtual] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const tituloId = useId();
  const msgId = useId();

  const confirmar = useCallback((opcoes: ConfirmOptions) => {
    resolver.current?.(false);
    setAtual(opcoes);
    return new Promise<boolean>((res) => {
      resolver.current = res;
    });
  }, []);

  const api = useMemo<ConfirmFn>(
    () =>
      Object.assign((o: ConfirmOptions) => confirmar(o), {
        remove: (o: RemoveOptions = {}) =>
          confirmar({
            title: t.confirmacao.removerTitulo,
            message: t.confirmacao.removerMensagem,
            acceptLabel: t.comum.remover,
            ...o,
            severity: 'danger',
            icon: 'trash-2',
            acceptIcon: 'trash-2',
          }),
        notify: (o: NoticeOptions) =>
          confirmar({ acceptLabel: t.confirmacao.entendi, icon: o.severity && o.severity !== 'primary' ? undefined : 'info', ...o, okOnly: true }).then(
            () => undefined,
          ),
      }),
    [confirmar, t],
  );

  const responder = (v: boolean) => {
    resolver.current?.(v);
    resolver.current = null;
    setAtual(null);
  };

  const sev = atual?.severity ?? 'primary';

  return (
    <Ctx.Provider value={api}>
      {children}
      {atual && (
        <Sobreposicao
          aoDispensar={() => responder(false)}
          rotuloId={tituloId}
          descricaoId={atual.message ? msgId : undefined}
          focoInicial="[data-accept]"
          className="kl-dialog kl-dialog--small kl-confirm"
        >
          <div className="kl-confirm-head">
            <span className="kl-confirm-badge" data-sev-confirm={sev}>
              <Icon icon={atual.icon ?? ICONE_PADRAO[sev]} />
            </span>
            <span className="kl-confirm-title" id={tituloId}>
              {atual.title}
            </span>
          </div>
          {atual.message && (
            <p className="kl-confirm-msg" id={msgId}>
              {atual.message}
            </p>
          )}
          <div className="kl-confirm-footer">
            {!atual.okOnly && (
              <Button label={atual.rejectLabel ?? t.comum.cancelar} appearance="text" severity="secondary" onClick={() => responder(false)} />
            )}
            <Button
              data-accept=""
              label={atual.acceptLabel ?? (atual.okOnly ? t.comum.ok : t.comum.confirmar)}
              icon={atual.acceptIcon}
              severity={sev}
              onClick={() => responder(true)}
            />
          </div>
        </Sobreposicao>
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
