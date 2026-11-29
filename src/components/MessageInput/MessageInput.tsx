import { forwardRef, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { formatBytes, fileIcon } from '../../utils/attachments';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Button } from '../Button/Button';
import { useFieldIds } from '../Field/Field';
import './MessageInput.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

/** File attached to the message, shown as a chip above the text. */
export interface MessageAttachment {
  id: string | number;
  name: string;
  /** In bytes. */
  size?: number;
  /** MIME type (sets the icon). */
  type?: string;
  /** Upload in progress, from 0 to 100: the bar appears and Send waits. */
  progress?: number;
  /** The upload failed: the chip turns red with this text. */
  error?: string;
}

export interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Receives the text trimmed; only comes empty when there are attachments. */
  onSend: (text: string) => void;
  /** An answer is arriving: Send becomes Stop. */
  generating?: boolean;
  /** Called by the Stop button (without it, Stop is disabled). */
  onStop?: () => void;
  disabled?: boolean;
  placeholder?: string;
  /** Character limit; the counter appears near the limit. */
  maxChars?: number;
  /** How many lines the field grows to before scrolling. */
  maxRows?: number;
  autoFocus?: boolean;
  /** The app's own buttons to the left of Send (attach, pick documents…). */
  extraActions?: ReactNode;
  /** Chips of the attached files, above the text. With attachments, it can be sent without text. */
  attachments?: MessageAttachment[];
  /** Shows the "×" on each chip. */
  onAttachmentRemove?: (id: MessageAttachment['id']) => void;
  /** Files dropped on the field or pasted into it (Ctrl+V of an image): the app validates and uploads. */
  onFilesAdd?: (files: File[]) => void;
  /** Field label for screen readers. */
  label?: string;
  sendLabel?: string;
  stopLabel?: string;
  id?: string;
  className?: string;
}

/** from which fraction of the limit the counter appears */
const COUNTER_WARNING = 0.8;

/**
 * Message input: Enter sends, Shift+Enter breaks the line. Grows
 * with the text up to `maxRows` and then scrolls.
 */
export const MessageInput = forwardRef<HTMLTextAreaElement, MessageInputProps>(function MessageInput(
  {
    value,
    onChange,
    onSend,
    generating: generating = false,
    onStop,
    disabled: disabled = false,
    placeholder: placeholderProp,
    maxChars,
    maxRows: maxRows = 6,
    autoFocus,
    extraActions,
    attachments: attachments = [],
    onAttachmentRemove,
    onFilesAdd,
    label: labelProp,
    sendLabel: sendLabelProp,
    stopLabel: stopLabelProp,
    id: externalId,
    className,
  },
  ref,
) {
  const { id } = useFieldIds(externalId);
  const t = useMessages();
  const placeholder = placeholderProp ?? t.message.placeholder;
  const labelText = labelProp ?? t.message.label;
  const sendLabel = sendLabelProp ?? t.message.send;
  const stopLabel = stopLabelProp ?? t.message.stop;
  const field = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => field.current as HTMLTextAreaElement);

  const text = value.trim();
  const loadingAttachment = attachments.some((a) => a.progress != null && a.progress < 100 && !a.error);
  const readyAttachments = attachments.filter((a) => !a.error).length;
  const canSend =
    !disabled && !generating && !loadingAttachment && (text !== '' || readyAttachments > 0) && (!maxChars || value.length <= maxChars);
  const [dropping, setDropping] = useState(false);
  const pct = maxChars ? value.length / maxChars : 0;

  // height = content, up to the row limit; from there on, it scrolls
  const fitHeight = useCallback(() => {
    const el = field.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const row = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
    const max = row * maxRows + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [maxRows]);

  useLayoutEffect(fitHeight, [value, fitHeight]);

  // width changed (window, panel): lines wrap at another point
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      fitHeight();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitHeight]);

  const send = () => {
    if (!canSend) return;
    onSend(text);
  };

  // dragging files onto the field, or pasting an image
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');
  const drag = onFilesAdd
    ? {
        onDragEnter: (e: DragEvent<HTMLDivElement>) => {
          if (!hasFiles(e) || disabled) return;
          e.preventDefault();
          setDropping(true);
        },
        onDragOver: (e: DragEvent<HTMLDivElement>) => {
          if (!hasFiles(e) || disabled) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        },
        onDragLeave: (e: DragEvent<HTMLDivElement>) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropping(false);
        },
        onDrop: (e: DragEvent<HTMLDivElement>) => {
          setDropping(false);
          if (!hasFiles(e) || disabled) return;
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files);
          if (files.length) onFilesAdd(files);
        },
      }
    : {};
  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (!onFilesAdd) return;
    const files = Array.from(e.clipboardData.files);
    if (!files.length) return;
    e.preventDefault();
    onFilesAdd(files);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    // an Enter that confirms the IME composition (Japanese, Chinese…) doesn't send
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    send();
  };

  return (
    <div className={cx('kl-message-input', disabled && 'is-disabled', dropping && 'is-dropping', className)} onClick={() => field.current?.focus()} {...drag}>
      <label className="kl-sr" htmlFor={id}>
        {labelText}
      </label>
      {attachments.length > 0 && (
        <ul className="kl-message-input-attachments" aria-label={t.message.attachments} onClick={(e) => e.stopPropagation()}>
          {attachments.map((a) => {
            const loading = a.progress != null && a.progress < 100 && !a.error;
            return (
              <li key={a.id} className={cx('kl-message-input-attachment', !!a.error && 'is-error', loading && 'is-loading')} title={a.error ?? a.name}>
                <Icon icon={a.error ? 'triangle-alert' : fileIcon(a.type ?? '', a.name)} className="kl-message-input-attachment-icon" />
                <span className="kl-message-input-attachment-text">
                  <span className="kl-message-input-attachment-name">{a.name}</span>
                  <span className="kl-message-input-attachment-detail">
                    {a.error ?? (loading ? interpolate(t.message.sendingProgress, { n: Math.round(a.progress!) }) : a.size != null ? formatBytes(a.size) : '')}
                  </span>
                </span>
                {loading && (
                  <span className="kl-message-input-attachment-bar" role="progressbar" aria-label={interpolate(t.message.sendingName, { name: a.name })} aria-valuenow={Math.round(a.progress!)} aria-valuemin={0} aria-valuemax={100}>
                    <span style={{ width: `${a.progress}%` }} />
                  </span>
                )}
                {onAttachmentRemove && (
                  <button type="button" className="kl-message-input-attachment-remove" aria-label={interpolate(t.message.removeName, { name: a.name })} title={t.common.remove} onClick={() => onAttachmentRemove(a.id)}>
                    <Icon icon="x" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {dropping && (
        <div className="kl-message-input-drop" aria-hidden="true">
          <Icon icon="upload" /> Solte para anexar
        </div>
      )}
      <textarea
        ref={field}
        id={id}
        rows={1}
        className="kl-message-input-text"
        value={value}
        placeholder={placeholder}
        maxLength={maxChars}
        disabled={disabled}
        autoFocus={autoFocus}
        enterKeyHint="send"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onPaste={handlePaste}
      />
      <div className="kl-message-input-bar" onClick={(e) => e.stopPropagation()}>
        {extraActions && <div className="kl-message-input-extras">{extraActions}</div>}
        {maxChars && pct >= COUNTER_WARNING && (
          <span className={cx('kl-message-input-counter', pct >= 1 ? 'is-danger' : pct >= 0.9 && 'is-warning')} aria-hidden="true">
            {value.length}/{maxChars}
          </span>
        )}
        {generating ? (
          <Button
            
            icon="square"
            aria-label={stopLabel}
            tooltip={stopLabel}
            severity="secondary"
            disabled={!onStop}
            onClick={onStop}
          />
        ) : (
          <Button icon="send" aria-label={sendLabel} tooltip={sendLabel} disabled={!canSend} onClick={send} />
        )}
      </div>
    </div>
  );
});
