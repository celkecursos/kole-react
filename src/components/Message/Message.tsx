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

/** `user` = on the right, emphasized · `assistant` = on the left, neutral · `system` = centered notice. */
export type MessageAuthor = 'user' | 'assistant' | 'system';
/**
 * `sending` = not yet confirmed · `generating` = the answer is arriving
 * (without content, shows the three dots) · `done` · `error`.
 */
export type MessageState = 'sending' | 'generating' | 'done' | 'error';

export interface MessageProps {
  author?: MessageAuthor;
  /** The content. Plain text keeps line breaks; Markdown arrives already rendered by the app. */
  children?: ReactNode;
  /** Name of the author, above the bubble. */
  name?: string;
  /** `true` = `name` initials · text = photo URL · or a node of your own (`<Avatar>`, icon). */
  avatar?: ReactNode;
  /** When it was sent. `Date` becomes `HH:mm` (today) or `dd/mm/aaaa HH:mm`; text shows as it came. */
  time?: Date | string;
  state?: MessageState;
  /** Error text, with `state="error"`. */
  error?: ReactNode;
  /** Shows "Tentar novamente" on error. */
  onRetry?: () => void;
  /** Button that copies the message text. */
  copyable?: boolean;
  /** What to copy, when the content isn't plain text. Default: the visible text. */
  copyText?: string;
  /** Other actions below the bubble (small buttons). */
  actions?: ReactNode;
  /** Below the content, inside the bubble (e.g. `Sources`). */
  footer?: ReactNode;
  retryLabel?: string;
  copyLabel?: string;
  /** Read by the screen reader in place of the three dots. */
  generatingLabel?: string;
  sendingLabel?: string;
  className?: string;
}

function formatarHora(d: Date, idioma: Language) {
  // pt-BR: 14:05 or 13/11/2026 14:05, as always; other languages via Intl
  if (idioma === 'pt-BR') return d.toDateString() === new Date().toDateString() ? formatBrTime(d) : formatBrDateTime(d);
  return dateFormat(idioma, d.toDateString() === new Date().toDateString() ? { timeStyle: 'short' } : { dateStyle: 'short', timeStyle: 'short' }).format(d);
}

/** A `Chat` message: bubble with author, time, state and actions. */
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
      // the answer is still changing: the screen reader waits for it to finish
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
        {/* error before any content: just the error strip, without an empty bubble */}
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
