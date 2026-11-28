import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './ChatWelcome.css';
import { useMessages } from '../../i18n/context';

export interface ChatSuggestion {
  id?: string;
  /** Card text (and, without `text`, what goes into the field). */
  title: string;
  /** Small line below the title. */
  description?: string;
  icon?: IconProp;
  /** What to send on pick, if different from the title. */
  text?: string;
}

export interface ChatWelcomeProps {
  /** Greeting (e.g. "Boa tarde, Ana. Como posso ajudar?"). */
  title: ReactNode;
  description?: ReactNode;
  /** Icon or image above the greeting. */
  icon?: IconProp;
  suggestions?: ChatSuggestion[];
  /** The person picked a suggestion: the app sends it or puts the text in the field. */
  onSelect?: (sugestao: ChatSuggestion) => void;
  /** `cards` (default): card grid · `pills`: buttons in a row, for narrow panels (e.g. `ChatWidget`). */
  appearance?: 'cards' | 'pills';
  /** Below the suggestions (e.g. a notice about data use). */
  children?: ReactNode;
  className?: string;
}

/** Start screen of a conversation: greeting and clickable suggestions. Goes in `Chat`'s `empty`. */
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
