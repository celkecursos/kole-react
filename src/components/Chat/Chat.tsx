import { Children, isValidElement, useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import './Chat.css';
import { useMessages } from '../../i18n/context';

export interface ChatProps {
  /** As mensagens (`Message`), da mais antiga para a mais nova. */
  children?: ReactNode;
  /** Mostrado quando não há mensagens. Padrão: um `EmptyState`. */
  empty?: ReactNode;
  /** Campo de envio fixo abaixo da rolagem (normalmente um `MessageInput`). */
  field?: ReactNode;
  /** Largura máxima das mensagens e do campo, centralizados (ex.: `48rem` numa página inteira). */
  maxWidth?: string;
  /** Nome da conversa para leitores de tela. */
  label?: string;
  goToEndLabel?: string;
  className?: string;
}

/** distância do fim (px) que ainda conta como "no fim" */
const LIMIAR = 24;

/**
 * Área rolável de uma conversa. Acompanha o fim quando chegam mensagens ou a
 * última cresce (streaming); se a pessoa rolar para cima, para de puxar e
 * mostra "Ir para o fim". Ocupa a altura do contêiner pai.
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
  // ref para a lógica (o ResizeObserver não vê estado novo); estado para o botão
  const noFim = useRef(true);
  const [longe, setLonge] = useState(false);
  const filhos = Children.toArray(children);
  const semMensagens = filhos.length === 0;
  const quantas = useRef(filhos.length);
  // a mensagem que a própria pessoa acabou de enviar sempre leva ao fim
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

  // conteúdo ou caixa mudou de tamanho: se estava no fim, continua no fim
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
