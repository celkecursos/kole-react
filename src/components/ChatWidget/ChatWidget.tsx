import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { portal } from '../../utils/portal';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import './ChatWidget.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { pluralize } from '../../i18n/languages';

export interface ChatWidgetProps {
  /** Usually a `Chat` (with `MessageInput` in `field`). Takes the panel's height. */
  children: ReactNode;
  /** Panel title. Default: "Fale com a gente". */
  title?: string;
  /** Below the title (e.g. "Respondemos em poucos minutos"). */
  subtitle?: ReactNode;
  /** Photo (URL) or node (icon, `Avatar`) next to the title. Default: the button's icon. */
  avatar?: ReactNode;
  /** Button text. On phones, only the icon shows. Default: the `title`. */
  buttonLabel?: string;
  icon?: IconProp;
  /** Dot with the count over the button (unread messages). */
  unread?: number;
  /** Controlled: the app opens and closes it. */
  open?: boolean;
  onOpenChange?: (aberto: boolean) => void;
  defaultOpen?: boolean;
  /** Screen corner. Default: `right`. */
  side?: 'right' | 'left';
  /** Actions at the top of the panel, before close (e.g. "Nova conversa"). */
  actions?: ReactNode;
  className?: string;
}

/**
 * Support chat for websites: a fixed corner button that opens a panel with the conversation.
 * Esc closes it and focus returns to the button; on mobile the panel takes the screen.
 */
export function ChatWidget({
  children,
  title: tituloProp,
  subtitle: subtitulo,
  avatar,
  buttonLabel: rotuloBotao,
  icon: icone = 'message-circle',
  unread: naoLidas,
  open: abertoProp,
  onOpenChange: aoMudarAberto,
  defaultOpen: abertoInicial = false,
  side: lado = 'right',
  actions: acoes,
  className,
}: ChatWidgetProps) {
  const txt = useMessages();
  const idioma = useLanguage();
  const titulo = tituloProp ?? txt.chat.titulo;
  const [abertoInterno, setAbertoInterno] = useState(abertoInicial);
  const aberto = abertoProp ?? abertoInterno;
  const mudar = (v: boolean) => {
    if (abertoProp === undefined) setAbertoInterno(v);
    aoMudarAberto?.(v);
  };
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const primeiraVez = useRef(true);
  const idTitulo = useId();

  // on open, focus goes to the text field; on close, back to the button
  useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false;
      if (!aberto) return;
    }
    if (aberto) {
      const t = window.setTimeout(() => (painel.current?.querySelector<HTMLElement>('textarea, input') ?? painel.current)?.focus(), 30);
      return () => window.clearTimeout(t);
    }
    botao.current?.focus();
  }, [aberto]);

  const teclar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    e.preventDefault();
    mudar(false);
  };

  const rotulo = rotuloBotao ?? titulo;
  const avatarNo =
    typeof avatar === 'string' ? (
      <Avatar name={titulo} photo={avatar} size="2.25rem" />
    ) : (
      (avatar ?? (
        <span className="kl-chat-widget-avatar" aria-hidden="true">
          <Icon icon={icone} />
        </span>
      ))
    );

  return portal(
    <div className={cx('kl-chat-widget', `kl-chat-widget--${lado}`, aberto && 'is-aberto', className)}>
      {aberto && (
        <div ref={painel} className="kl-chat-widget-panel" role="dialog" aria-labelledby={idTitulo} tabIndex={-1} onKeyDown={teclar}>
          <div className="kl-chat-widget-top">
            {avatarNo}
            <div className="kl-chat-widget-top-text">
              <span id={idTitulo} className="kl-chat-widget-title">
                {titulo}
              </span>
              {subtitulo && <span className="kl-chat-widget-subtitle">{subtitulo}</span>}
            </div>
            {acoes}
            <Button icon="x" aria-label={txt.chat.fechar} tooltip={txt.comum.fechar} severity="secondary" appearance="text" size="small" onClick={() => mudar(false)} />
          </div>
          <div className="kl-chat-widget-body">{children}</div>
        </div>
      )}
      <button
        ref={botao}
        type="button"
        className={cx('kl-chat-widget-button', aberto && 'is-aberto')}
        aria-expanded={aberto}
        aria-label={aberto ? txt.chat.fechar : `${rotulo}${naoLidas ? `, ${pluralize(idioma, naoLidas, txt.chat.novas)}` : ''}`}
        onClick={() => mudar(!aberto)}
      >
        <Icon icon={aberto ? 'x' : icone} className="kl-chat-widget-button-icon" />
        {!aberto && <span className="kl-chat-widget-button-text">{rotulo}</span>}
        {!aberto && !!naoLidas && (
          <span className="kl-chat-widget-badge" aria-hidden="true">
            {naoLidas > 9 ? '9+' : naoLidas}
          </span>
        )}
      </button>
    </div>,
  );
}
