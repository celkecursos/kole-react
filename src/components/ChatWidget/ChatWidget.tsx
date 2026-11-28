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
  /** Normalmente uma `Chat` (com o `MessageInput` no `field`). Ocupa a altura do painel. */
  children: ReactNode;
  /** Título do painel. Padrão: "Fale com a gente". */
  title?: string;
  /** Abaixo do título (ex.: "Respondemos em poucos minutos"). */
  subtitle?: ReactNode;
  /** Foto (URL) ou nó (ícone, `Avatar`) ao lado do título. Padrão: o ícone do botão. */
  avatar?: ReactNode;
  /** Texto do botão. No celular, só o ícone aparece. Padrão: o `title`. */
  buttonLabel?: string;
  icon?: IconProp;
  /** Bolinha com a contagem sobre o botão (mensagens não lidas). */
  unread?: number;
  /** Controlado: o app abre e fecha. */
  open?: boolean;
  onOpenChange?: (aberto: boolean) => void;
  defaultOpen?: boolean;
  /** Canto da tela. Padrão: `right`. */
  side?: 'right' | 'left';
  /** Ações no topo do painel, antes do fechar (ex.: "Nova conversa"). */
  actions?: ReactNode;
  className?: string;
}

/**
 * Chat de atendimento para site: botão fixo no canto que abre um painel com a conversa.
 * Esc fecha e o foco volta ao botão; no celular o painel ocupa a tela.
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

  // ao abrir, o foco vai para o campo de texto; ao fechar, volta ao botão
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
