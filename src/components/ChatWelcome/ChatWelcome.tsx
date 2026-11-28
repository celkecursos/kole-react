import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './ChatWelcome.css';
import { useMessages } from '../../i18n/context';

export interface ChatSuggestion {
  id?: string;
  /** Texto do cartão (e, sem `text`, o que vai para o campo). */
  title: string;
  /** Linha miúda abaixo do título. */
  description?: string;
  icon?: IconProp;
  /** O que mandar ao escolher, se for diferente do título. */
  text?: string;
}

export interface ChatWelcomeProps {
  /** Saudação (ex.: "Boa tarde, Ana. Como posso ajudar?"). */
  title: ReactNode;
  description?: ReactNode;
  /** Ícone ou imagem acima da saudação. */
  icon?: IconProp;
  suggestions?: ChatSuggestion[];
  /** A pessoa escolheu uma sugestão: o app envia ou coloca o texto no campo. */
  onSelect?: (sugestao: ChatSuggestion) => void;
  /** `cards` (padrão): grade de cartões · `pills`: botões em linha, para painéis estreitos (ex.: `ChatWidget`). */
  appearance?: 'cards' | 'pills';
  /** Abaixo das sugestões (ex.: um aviso sobre o uso dos dados). */
  children?: ReactNode;
  className?: string;
}

/** Tela inicial de uma conversa: saudação e sugestões clicáveis. Vai no `empty` da `Chat`. */
export function ChatWelcome({ title: titulo, description: descricao, icon: icone, suggestions: sugestoes = [], onSelect: aoEscolher, appearance: aparencia = 'cards', children, className }: ChatWelcomeProps) {
  const t = useMessages();
  return (
    <div className={cx('kl-chat-welcome', `kl-chat-welcome--${aparencia}`, className)}>
      {icone && (
        <span className="kl-chat-welcome-icon" aria-hidden="true">
          <Icon icon={icone} />
        </span>
      )}
      <h2 className="kl-chat-welcome-title">{titulo}</h2>
      {descricao && <p className="kl-chat-welcome-desc">{descricao}</p>}
      {sugestoes.length > 0 && (
        <ul className="kl-chat-welcome-suggestions" aria-label={t.conversa.sugestoesRotulo}>
          {sugestoes.map((s) => (
            <li key={s.id ?? s.title}>
              <button type="button" className="kl-chat-welcome-suggestion" onClick={() => aoEscolher?.(s)}>
                {s.icon && (
                  <span className="kl-chat-welcome-suggestion-icon" aria-hidden="true">
                    <Icon icon={s.icon} />
                  </span>
                )}
                <span className="kl-chat-welcome-suggestion-text">
                  <span className="kl-chat-welcome-suggestion-title">{s.title}</span>
                  {s.description && aparencia === 'cards' && <span className="kl-chat-welcome-suggestion-desc">{s.description}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {children}
    </div>
  );
}
