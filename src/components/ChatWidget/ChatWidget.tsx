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
  onOpenChange?: (open: boolean) => void;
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
  title: titleProp,
  subtitle,
  avatar,
  buttonLabel,
  icon: icon = 'message-circle',
  unread,
  open: openProp,
  onOpenChange,
  defaultOpen: initialOpen = false,
  side: side = 'right',
  actions,
  className,
}: ChatWidgetProps) {
  const txt = useMessages();
  const language = useLanguage();
  const title = titleProp ?? txt.chatWidget.title;
  const [innerOpen, setInnerOpen] = useState(initialOpen);
  const open = openProp ?? innerOpen;
  const change = (v: boolean) => {
    if (openProp === undefined) setInnerOpen(v);
    onOpenChange?.(v);
  };
  const buttonNode = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const firstTime = useRef(true);
  const titleId = useId();

  // on open, focus goes to the text field; on close, back to the button
  useEffect(() => {
    if (firstTime.current) {
      firstTime.current = false;
      if (!open) return;
    }
    if (open) {
      const t = window.setTimeout(() => (panel.current?.querySelector<HTMLElement>('textarea, input') ?? panel.current)?.focus(), 30);
      return () => window.clearTimeout(t);
    }
    buttonNode.current?.focus();
  }, [open]);

  const keyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    e.preventDefault();
    change(false);
  };

  const label = buttonLabel ?? title;
  const avatarNode =
    typeof avatar === 'string' ? (
      <Avatar name={title} photo={avatar} size="2.25rem" />
    ) : (
      (avatar ?? (
        <span className="kl-chat-widget-avatar" aria-hidden="true">
          <Icon icon={icon} />
        </span>
      ))
    );

  return portal(
    <div className={cx('kl-chat-widget', `kl-chat-widget--${side}`, open && 'is-open', className)}>
      {open && (
        <div ref={panel} className="kl-chat-widget-panel" role="dialog" aria-labelledby={titleId} tabIndex={-1} onKeyDown={keyDown}>
          <div className="kl-chat-widget-top">
            {avatarNode}
            <div className="kl-chat-widget-top-text">
              <span id={titleId} className="kl-chat-widget-title">
                {title}
              </span>
              {subtitle && <span className="kl-chat-widget-subtitle">{subtitle}</span>}
            </div>
            {actions}
            <Button icon="x" aria-label={txt.chatWidget.close} tooltip={txt.common.close} severity="secondary" appearance="text" size="small" onClick={() => change(false)} />
          </div>
          <div className="kl-chat-widget-body">{children}</div>
        </div>
      )}
      <button
        ref={buttonNode}
        type="button"
        className={cx('kl-chat-widget-button', open && 'is-open')}
        aria-expanded={open}
        aria-label={open ? txt.chatWidget.close : `${label}${unread ? `, ${pluralize(language, unread, txt.chatWidget.newMessages)}` : ''}`}
        onClick={() => change(!open)}
      >
        <Icon icon={open ? 'x' : icon} className="kl-chat-widget-button-icon" />
        {!open && <span className="kl-chat-widget-button-text">{label}</span>}
        {!open && !!unread && (
          <span className="kl-chat-widget-badge" aria-hidden="true">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
    </div>,
  );
}
