import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { formatBrDateTime, formatBrTime } from '../../utils/dates';
import { Icon } from '../../utils/Icon';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { useToastOpcional } from '../Toast/Toast';
import './Message.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { dateFormat, type Language } from '../../i18n/languages';

/** `user` = à direita, em destaque · `assistant` = à esquerda, neutra · `system` = aviso centralizado. */
export type MessageAuthor = 'user' | 'assistant' | 'system';
/**
 * `sending` = ainda não confirmada · `generating` = a resposta está chegando
 * (sem conteúdo, mostra os três pontos) · `done` · `error`.
 */
export type MessageState = 'sending' | 'generating' | 'done' | 'error';

export interface MessageProps {
  author?: MessageAuthor;
  /** O conteúdo. Texto puro preserva as quebras de linha; Markdown chega já renderizado pelo app. */
  children?: ReactNode;
  /** Nome de quem escreveu, acima da bolha. */
  name?: string;
  /** `true` = iniciais do `name` · texto = URL da foto · ou um nó próprio (`<Avatar>`, ícone). */
  avatar?: ReactNode;
  /** Quando foi enviada. `Date` vira `HH:mm` (hoje) ou `dd/mm/aaaa HH:mm`; texto aparece como veio. */
  time?: Date | string;
  state?: MessageState;
  /** Texto do erro, com `state="error"`. */
  error?: ReactNode;
  /** Mostra "Tentar novamente" no erro. */
  onRetry?: () => void;
  /** Botão que copia o texto da mensagem. */
  copyable?: boolean;
  /** O que copiar, quando o conteúdo não é texto puro. Padrão: o texto visível. */
  copyText?: string;
  /** Outras ações abaixo da bolha (botões pequenos). */
  actions?: ReactNode;
  /** Abaixo do conteúdo, dentro da bolha (ex.: `Sources`). */
  footer?: ReactNode;
  retryLabel?: string;
  copyLabel?: string;
  /** Lido pelo leitor de tela no lugar dos três pontos. */
  generatingLabel?: string;
  sendingLabel?: string;
  className?: string;
}

function formatarHora(d: Date, idioma: Language) {
  // pt-BR: 14:05 ou 13/11/2026 14:05, como sempre; outros idiomas pelo Intl
  if (idioma === 'pt-BR') return d.toDateString() === new Date().toDateString() ? formatBrTime(d) : formatBrDateTime(d);
  return dateFormat(idioma, d.toDateString() === new Date().toDateString() ? { timeStyle: 'short' } : { dateStyle: 'short', timeStyle: 'short' }).format(d);
}

/** Uma mensagem da `Chat`: bolha com autor, hora, estado e ações. */
export function Message({
  author: autor = 'assistant',
  children,
  name: nome,
  avatar,
  time: hora,
  state: estado = 'done',
  error: erro,
  onRetry: aoTentarNovamente,
  copyable: copiavel = false,
  copyText: textoCopia,
  actions: acoes,
  footer: rodape,
  retryLabel: rotuloTentarNovamenteProp,
  copyLabel: rotuloCopiarProp,
  generatingLabel: rotuloGerandoProp,
  sendingLabel: rotuloEnviandoProp,
  className,
}: MessageProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const rotuloTentarNovamente = rotuloTentarNovamenteProp ?? t.mensagem.tentarNovamente;
  const rotuloCopiar = rotuloCopiarProp ?? t.mensagem.copiar;
  const rotuloGerando = rotuloGerandoProp ?? t.mensagem.gerando;
  const rotuloEnviando = rotuloEnviandoProp ?? t.mensagem.enviando;
  const toast = useToastOpcional();
  const conteudo = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const vazio = children === undefined || children === null || children === false || children === '';
  const texto = typeof children === 'string';
  const gerando = estado === 'generating';
  const comErro = estado === 'error';

  const copiar = async () => {
    const valor = textoCopia ?? (texto ? children : (conteudo.current?.innerText ?? ''));
    try {
      await navigator.clipboard.writeText(valor);
      toast?.success(t.mensagem.copiada);
      setCopiado(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      toast?.danger(t.comum.naoFoiPossivelCopiar, t.comum.copiaBloqueada);
    }
  };

  if (autor === 'system') {
    return (
      <div className={cx('kl-message', 'kl-message--system', className)}>
        <div className="kl-message-content" ref={conteudo}>
          {children}
        </div>
      </div>
    );
  }

  const blocoAvatar =
    avatar === true ? (
      <Avatar name={nome} tone={autor === 'user' ? 'dark' : 'light'} />
    ) : typeof avatar === 'string' ? (
      <Avatar photo={avatar} name={nome} />
    ) : (
      avatar
    );
  const comAcoes = (copiavel && !vazio && !gerando) || !!acoes;
  const dataHora = hora instanceof Date ? hora.toISOString() : undefined;

  return (
    <div
      className={cx('kl-message', `kl-message--${autor}`, `is-${estado}`, className)}
      // a resposta ainda está mudando: o leitor de tela espera ela terminar
      aria-busy={gerando || undefined}
    >
      {blocoAvatar && <div className="kl-message-avatar">{blocoAvatar}</div>}
      <div className="kl-message-column">
        {(nome || hora) && (
          <div className="kl-message-meta">
            {nome && <span className="kl-message-name">{nome}</span>}
            {hora && <time dateTime={dataHora}>{hora instanceof Date ? formatarHora(hora, idioma) : hora}</time>}
          </div>
        )}
        {/* erro antes de qualquer conteúdo: só a faixa de erro, sem bolha vazia */}
        {(!vazio || gerando || rodape) && (
          <div className="kl-message-bubble">
            {gerando && vazio ? (
              <span className="kl-message-typing">
                <span className="kl-sr">{rotuloGerando}</span>
                <span aria-hidden="true" />
                <span aria-hidden="true" />
                <span aria-hidden="true" />
              </span>
            ) : (
              <div className={cx('kl-message-content', texto && 'kl-message-content--text')} ref={conteudo}>
                {children}
                {gerando && <span className="kl-message-cursor" aria-hidden="true" />}
              </div>
            )}
            {rodape && <div className="kl-message-footer">{rodape}</div>}
          </div>
        )}
        {estado === 'sending' && <div className="kl-message-status">{rotuloEnviando}…</div>}
        {comErro && (
          <div className="kl-message-error" role="alert">
            <Icon icon="circle-alert" className="kl-message-error-icon" />
            <span className="kl-message-error-text">{erro ?? t.mensagem.erro}</span>
            {aoTentarNovamente && (
              <Button label={rotuloTentarNovamente} icon="refresh-cw" severity="danger" appearance="text" size="small" onClick={aoTentarNovamente} />
            )}
          </div>
        )}
        {comAcoes && (
          <div className="kl-message-actions">
            {copiavel && !vazio && !gerando && (
              <Button
                icon={copiado ? 'check' : 'copy'}
                aria-label={rotuloCopiar}
                tooltip={rotuloCopiar}
                severity="secondary"
                appearance="text"
                size="small"
                onClick={copiar}
              />
            )}
            {acoes}
          </div>
        )}
      </div>
    </div>
  );
}
