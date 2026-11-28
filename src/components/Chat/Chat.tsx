import { Children, isValidElement, useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import './Chat.css';
import { useMessages } from '../../i18n/context';

export interface ChatProps {
  /** The messages (`Message`), from oldest to newest. */
  children?: ReactNode;
  /** Shown when there are no messages. Default: a `EmptyState`. */
  empty?: ReactNode;
  /** Send field fixed below the scroll area (usually a `MessageInput`). */
  field?: ReactNode;
  /** Maximum width of the messages and the field, centered (e.g. `48rem` on a full page). */
  maxWidth?: string;
  /** Chat name for screen readers. */
  label?: string;
  goToEndLabel?: string;
  className?: string;
}

/** distance from the end (px) that still counts as "at the end" */
const LIMIAR = 24;

/**
 * Scrollable area of a conversation. Follows the end when messages arrive or the
 * last one grows (streaming); if the person scrolls up, it stops pulling and
 * shows "Go to end". Takes the parent container's height.
 */
export function Chat({
  children,
  empty: vazio,
  field: campo,
  maxWidth: larguraMaxima,
  label: rotuloProp,
  goToEndLabel: rotuloIrParaFimProp,
  className,
}: ChatProps) {
  const t = useMessages();
  const rotulo = rotuloProp ?? t.conversa.rotulo;
  const rotuloIrParaFim = rotuloIrParaFimProp ?? t.conversa.irFim;
  const rolagem = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  // ref for the logic (the ResizeObserver doesn't see new state); state for the button
  const noFim = useRef(true);
  const [longe, setLonge] = useState(false);
  const filhos = Children.toArray(children);
  const semMensagens = filhos.length === 0;
  const quantas = useRef(filhos.length);
  // a message the person just sent always scrolls to the end
  const novaDoUsuario =
    filhos.length > quantas.current &&
    filhos.slice(quantas.current).some((f) => isValidElement<{ author?: string }>(f) && f.props.author === 'user');

  const irParaFim = useCallback(() => {
    const el = rolagem.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    noFim.current = true;
    setLonge(false);
  }, []);

  // content or box changed size: if it was at the end, it stays at the end
  useLayoutEffect(() => {
    const el = rolagem.current;
    const ls = lista.current;
    if (!el || !ls) return;
    irParaFim();
    const ro = new ResizeObserver(() => {
      if (noFim.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(el);
    ro.observe(ls);
    return () => ro.disconnect();
  }, [irParaFim, semMensagens]);

  useLayoutEffect(() => {
    quantas.current = filhos.length;
    if (novaDoUsuario) irParaFim();
  });

  const aoRolar = () => {
    const el = rolagem.current;
    if (!el) return;
    const fim = el.scrollHeight - el.scrollTop - el.clientHeight <= LIMIAR;
    noFim.current = fim;
    setLonge(!fim);
  };

  const estilo = larguraMaxima ? ({ '--chat-width': larguraMaxima } as CSSProperties) : undefined;

  return (
    <div className={cx('kl-chat', className)} style={estilo}>
      <div className="kl-chat-area">
        <div ref={rolagem} className="kl-chat-scroll" tabIndex={0} aria-label={rotulo} onScroll={aoRolar}>
          <div ref={lista} className="kl-chat-messages" role="log" aria-live="polite">
            {semMensagens ? (
              <div className="kl-chat-empty">
                {vazio ?? <EmptyState title={t.conversa.vazioTitulo} description={t.conversa.vazioDescricao} icon="message-square" />}
              </div>
            ) : (
              children
            )}
          </div>
        </div>
        {longe && !semMensagens && (
          <Button
            className="kl-chat-end"
            label={rotuloIrParaFim}
            icon="arrow-down"
            severity="secondary"
            size="small"
            shadow="medium"
            onClick={irParaFim}
          />
        )}
      </div>
      {campo && <div className="kl-chat-field">{campo}</div>}
    </div>
  );
}
