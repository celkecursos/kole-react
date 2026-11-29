import { Icon } from '../../utils/Icon';
import { forwardRef, useContext, useEffect, useImperativeHandle, useRef, useState, type DragEvent } from 'react';
import { formatBytes, fileIcon, fileKind, type Attachment } from '../../utils/attachments';
import { cx } from '../../utils/cx';
import { joinList } from '../../utils/text';
import { RowAction } from '../RowAction/RowAction';
import { Field, RevealFieldsCtx, useFieldIds, type FieldBaseProps } from '../Field/Field';
import { FileDialog } from './FileDialog';
import './File.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate, pluralize } from '../../i18n/languages';

export interface AttachmentFieldProps extends Omit<FieldBaseProps, 'variant' | 'required'> {
  /** Serializable list of attachments (without the `File`). */
  value?: Attachment[];
  onChange?: (value: Attachment[]) => void;
  /** Native picker filter (e.g. `image/*,.pdf`). */
  accept?: string;
  /** Several files (default: yes). With `false`, a new choice replaces the old one. */
  multiple?: boolean;
  /** Maximum size per file, in bytes (0 = no limit). */
  maxSize?: number;
  /** Minimum number of attachments; above zero the field is required. */
  min?: number;
  disabled?: boolean;
  id?: string;
}

/** What `AttachmentField`'s `ref` exposes. */
export interface AttachmentFieldRef {
  /** The session's `File` behind the attachment, or `null` (attachment already saved on the backend). */
  getFile: (attachment: Pick<Attachment, 'name' | 'size'>) => File | null;
}

const keyOf = (a: Pick<Attachment, 'name' | 'size'>) => `${a.name}|${a.size}`;

/**
 * Attachment drop zone (click or drag). The value is `Attachment[]`; the real `File` stays
 * in the session and comes out through `ref.current.getFile(attachment)` at upload time.
 */
export const AttachmentField = forwardRef<AttachmentFieldRef, AttachmentFieldProps>(function AttachmentField({
  label,
  tooltip,
  error,
  warning,
  className,
  id: externalId,
  value: value = [],
  onChange,
  accept,
  multiple = true,
  maxSize: maxSize = 0,
  min: min = 0,
  disabled = false,
}, ref) {
  const t = useMessages();
  const language = useLanguage();
  const { id, msgId } = useFieldIds(externalId);
  const input = useRef<HTMLInputElement>(null);
  const files = useRef(new Map<string, File>());
  const urls = useRef(new Map<string, string>());
  const [over, setOver] = useState(false);
  const [rejected, setRejected] = useState('');
  const [viewing, setViewing] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const attempts = useContext(RevealFieldsCtx);

  useImperativeHandle(ref, () => ({ getFile: (a) => files.current.get(keyOf(a)) ?? null }), []);

  // releases the preview URLs on unmount
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = (list: FileList | null) => {
    if (!list?.length || disabled) return;
    setTouched(true);
    const accepted: Attachment[] = [];
    const tooLarge: string[] = [];
    for (const f of Array.from(list)) {
      if (maxSize && f.size > maxSize) {
        tooLarge.push(f.name);
        continue;
      }
      const k = keyOf({ name: f.name, size: f.size });
      files.current.set(k, f);
      let url = urls.current.get(k);
      if (!url) {
        url = URL.createObjectURL(f);
        urls.current.set(k, url);
      }
      accepted.push({ name: f.name, size: f.size, type: f.type, url });
    }
    setRejected(tooLarge.length ? pluralize(language, tooLarge.length, t.attachment.exceeds, { names: joinList(tooLarge, language), size: formatBytes(maxSize) }) : '');
    if (!accepted.length) return;
    if (!multiple) onChange?.(accepted.slice(0, 1));
    else {
      const existing = new Set(value.map(keyOf));
      onChange?.([...value, ...accepted.filter((a) => !existing.has(keyOf(a)))]);
    }
  };

  const remove = (a: Attachment) => {
    setTouched(true);
    onChange?.(value.filter((x) => keyOf(x) !== keyOf(a)));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    add(e.dataTransfer.files);
  };

  const missing = min > 0 && value.length < min && (touched || attempts > 0);
  const finalError =
    error ||
    rejected ||
    (missing ? pluralize(language, min, t.attachment.minFiles) : undefined);

  return (
    <Field
      label={label}
      tooltip={tooltip}
      error={finalError}
      warning={warning}
      required={min > 0}
      className={className}
      htmlFor={id}
      msgId={msgId}
    >
      <div
        className={cx('kl-attachment-zone', over && 'is-over', finalError && 'is-invalid', disabled && 'is-disabled')}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <Icon icon="cloud-upload" />
        <span>
          <strong>{t.attachment.choose}</strong> {multiple ? t.attachment.dragMany : t.attachment.dragOne}
        </span>
        {maxSize > 0 && <small>{interpolate(t.attachment.maxSize, { size: formatBytes(maxSize) })}</small>}
        <input
          ref={input}
          id={id}
          type="file"
          className="kl-sr"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={finalError || warning || tooltip ? msgId : undefined}
          aria-invalid={finalError ? true : undefined}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {value.length > 0 && (
        <ul className="kl-attachment-list">
          {value.map((a, i) => (
            <li key={keyOf(a)} className="kl-attachment-item">
              <button type="button" className="kl-attachment-open" onClick={() => setViewing(i)} title={interpolate(t.attachment.view, { name: a.name })}>
                <span className="kl-attachment-thumb">
                  {fileKind(a.type, a.name) === 'image' && a.url ? (
                    <img src={a.thumbnail ?? a.url} alt="" />
                  ) : (
                    <Icon icon={fileIcon(a.type, a.name)} />
                  )}
                </span>
                <span className="kl-attachment-text">
                  <span className="kl-attachment-name">{a.name}</span>
                  <span className="kl-attachment-size">{formatBytes(a.size)}</span>
                </span>
              </button>
              {!disabled && <RowAction icon="x" label={interpolate(t.attachment.removeName, { name: a.name })} severity="danger" onClick={() => remove(a)} />}
            </li>
          ))}
        </ul>
      )}

      <FileDialog
        open={viewing !== null}
        onClose={() => setViewing(null)}
        files={value}
        index={viewing ?? 0}
        onIndexChange={setViewing}
      />
    </Field>
  );
});
