import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { formatBrDateTime, formatBrTime } from '../../utils/dates';
import { Icon } from '../../utils/Icon';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { useOptionalToast } from '../Toast/Toast';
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

function formatTime(d: Date, language: Language) {
  // pt-BR: 14:05 or 13/11/2026 14:05, as always; other languages via Intl
  if (language === 'pt-BR') return d.toDateString() === new Date().toDateString() ? formatBrTime(d) : formatBrDateTime(d);
  return dateFormat(language, d.toDateString() === new Date().toDateString() ? { timeStyle: 'short' } : { dateStyle: 'short', timeStyle: 'short' }).format(d);
}

/** A `Chat` message: bubble with author, time, state and actions. */
export function Message({
  author: author = 'assistant',
  children,
  name,
  avatar,
  time: timeText,
  state: state = 'done',
  error,
  onRetry,
  copyable: copyable = false,
  copyText,
  actions,
  footer,
  retryLabel: retryLabelProp,
  copyLabel: copyLabelProp,
  generatingLabel: generatingLabelProp,
  sendingLabel: sendingLabelProp,
  className,
}: MessageProps) {
  const t = useMessages();
  const language = useLanguage();
  const retryLabel = retryLabelProp ?? t.message.tryAgain;
  const copyLabel = copyLabelProp ?? t.message.copy;
  const generatingLabel = generatingLabelProp ?? t.message.generating;
  const sendingLabel = sendingLabelProp ?? t.message.sending;
  const toast = useOptionalToast();
  const content = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const empty = children === undefined || children === null || children === false || children === '';
  const text = typeof children === 'string';
  const generating = state === 'generating';
  const withError = state === 'error';

  const copy = async () => {
    const value = copyText ?? (text ? children : (content.current?.innerText ?? ''));
    try {
      await navigator.clipboard.writeText(value);
      toast?.success(t.message.copied);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast?.danger(t.common.copyFailed, t.common.clipboardBlocked);
    }
  };

  if (author === 'system') {
    return (
      <div className={cx('kl-message', 'kl-message--system', className)}>
        <div className="kl-message-content" ref={content}>
          {children}
        </div>
      </div>
    );
  }

  const avatarBlock =
    avatar === true ? (
      <Avatar name={name} tone={author === 'user' ? 'dark' : 'light'} />
    ) : typeof avatar === 'string' ? (
      <Avatar photo={avatar} name={name} />
    ) : (
      avatar
    );
  const withActions = (copyable && !empty && !generating) || !!actions;
  const dateTime = timeText instanceof Date ? timeText.toISOString() : undefined;

  return (
    <div
      className={cx('kl-message', `kl-message--${author}`, `is-${state}`, className)}
      // the answer is still changing: the screen reader waits for it to finish
      aria-busy={generating || undefined}
    >
      {avatarBlock && <div className="kl-message-avatar">{avatarBlock}</div>}
      <div className="kl-message-column">
        {(name || timeText) && (
          <div className="kl-message-meta">
            {name && <span className="kl-message-name">{name}</span>}
            {timeText && <time dateTime={dateTime}>{timeText instanceof Date ? formatTime(timeText, language) : timeText}</time>}
          </div>
        )}
        {/* error before any content: just the error strip, without an empty bubble */}
        {(!empty || generating || footer) && (
          <div className="kl-message-bubble">
            {generating && empty ? (
              <span className="kl-message-typing">
                <span className="kl-sr">{generatingLabel}</span>
                <span aria-hidden="true" />
                <span aria-hidden="true" />
                <span aria-hidden="true" />
              </span>
            ) : (
              <div className={cx('kl-message-content', text && 'kl-message-content--text')} ref={content}>
                {children}
                {generating && <span className="kl-message-cursor" aria-hidden="true" />}
              </div>
            )}
            {footer && <div className="kl-message-footer">{footer}</div>}
          </div>
        )}
        {state === 'sending' && <div className="kl-message-status">{sendingLabel}…</div>}
        {withError && (
          <div className="kl-message-error" role="alert">
            <Icon icon="circle-alert" className="kl-message-error-icon" />
            <span className="kl-message-error-text">{error ?? t.message.error}</span>
            {onRetry && (
              <Button label={retryLabel} icon="refresh-cw" severity="danger" appearance="text" size="small" onClick={onRetry} />
            )}
          </div>
        )}
        {withActions && (
          <div className="kl-message-actions">
            {copyable && !empty && !generating && (
              <Button
                icon={copied ? 'check' : 'copy'}
                aria-label={copyLabel}
                tooltip={copyLabel}
                severity="secondary"
                appearance="text"
                size="small"
                onClick={copy}
              />
            )}
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
