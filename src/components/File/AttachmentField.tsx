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
  onChange?: (valor: Attachment[]) => void;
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
  getFile: (anexo: Pick<Attachment, 'name' | 'size'>) => File | null;
}

const chaveDe = (a: Pick<Attachment, 'name' | 'size'>) => `${a.name}|${a.size}`;

/**
 * Attachment drop zone (click or drag). The value is `Attachment[]`; the real `File` stays
 * in the session and comes out through `ref.current.getFile(attachment)` at upload time.
 */
export const AttachmentField = forwardRef<AttachmentFieldRef, AttachmentFieldProps>(function CampoAnexo({
  label: rotulo,
  tooltip: dica,
  error: erro,
  warning: aviso,
  className,
  id: idExterno,
  value: valor = [],
  onChange: aoMudar,
  accept,
  multiple = true,
  maxSize: maxTamanho = 0,
  min: minimo = 0,
  disabled = false,
}, ref) {
  const t = useMessages();
  const idioma = useLanguage();
  const { id, msgId } = useFieldIds(idExterno);
  const input = useRef<HTMLInputElement>(null);
  const arquivos = useRef(new Map<string, File>());
  const urls = useRef(new Map<string, string>());
  const [sobre, setSobre] = useState(false);
  const [recusados, setRecusados] = useState('');
  const [visualizando, setVisualizando] = useState<number | null>(null);
  const [mexido, setMexido] = useState(false);
  const tentativas = useContext(RevealFieldsCtx);

  useImperativeHandle(ref, () => ({ getFile: (a) => arquivos.current.get(chaveDe(a)) ?? null }), []);

  // releases the preview URLs on unmount
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const adicionar = (lista: FileList | null) => {
    if (!lista?.length || disabled) return;
    setMexido(true);
    const aceitos: Attachment[] = [];
    const grandes: string[] = [];
    for (const f of Array.from(lista)) {
      if (maxTamanho && f.size > maxTamanho) {
        grandes.push(f.name);
        continue;
      }
      const k = chaveDe({ name: f.name, size: f.size });
      arquivos.current.set(k, f);
      let url = urls.current.get(k);
      if (!url) {
        url = URL.createObjectURL(f);
        urls.current.set(k, url);
      }
      aceitos.push({ name: f.name, size: f.size, type: f.type, url });
    }
    setRecusados(grandes.length ? pluralize(idioma, grandes.length, t.anexo.excede, { nomes: joinList(grandes, idioma), tamanho: formatBytes(maxTamanho) }) : '');
    if (!aceitos.length) return;
    if (!multiple) aoMudar?.(aceitos.slice(0, 1));
    else {
      const existentes = new Set(valor.map(chaveDe));
      aoMudar?.([...valor, ...aceitos.filter((a) => !existentes.has(chaveDe(a)))]);
    }
  };

  const remover = (a: Attachment) => {
    setMexido(true);
    aoMudar?.(valor.filter((x) => chaveDe(x) !== chaveDe(a)));
  };

  const aoSoltar = (e: DragEvent) => {
    e.preventDefault();
    setSobre(false);
    adicionar(e.dataTransfer.files);
  };

  const faltam = minimo > 0 && valor.length < minimo && (mexido || tentativas > 0);
  const erroFinal =
    erro ||
    recusados ||
    (faltam ? pluralize(idioma, minimo, t.anexo.minimo) : undefined);

  return (
    <Field
      label={rotulo}
      tooltip={dica}
      error={erroFinal}
      warning={aviso}
      required={minimo > 0}
      className={className}
      htmlFor={id}
      msgId={msgId}
    >
      <div
        className={cx('kl-attachment-zone', sobre && 'is-sobre', erroFinal && 'is-invalid', disabled && 'is-disabled')}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setSobre(true);
        }}
        onDragLeave={() => setSobre(false)}
        onDrop={aoSoltar}
      >
        <Icon icon="cloud-upload" />
        <span>
          <strong>{t.anexo.escolher}</strong> {multiple ? t.anexo.arrasteVarios : t.anexo.arrasteUm}
        </span>
        {maxTamanho > 0 && <small>{interpolate(t.anexo.ateTamanho, { tamanho: formatBytes(maxTamanho) })}</small>}
        <input
          ref={input}
          id={id}
          type="file"
          className="kl-sr"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={erroFinal || aviso || dica ? msgId : undefined}
          aria-invalid={erroFinal ? true : undefined}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            adicionar(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {valor.length > 0 && (
        <ul className="kl-attachment-list">
          {valor.map((a, i) => (
            <li key={chaveDe(a)} className="kl-attachment-item">
              <button type="button" className="kl-attachment-open" onClick={() => setVisualizando(i)} title={interpolate(t.anexo.visualizar, { nome: a.name })}>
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
              {!disabled && <RowAction icon="x" label={interpolate(t.anexo.removerNome, { nome: a.name })} severity="danger" onClick={() => remover(a)} />}
            </li>
          ))}
        </ul>
      )}

      <FileDialog
        open={visualizando !== null}
        onClose={() => setVisualizando(null)}
        files={valor}
        index={visualizando ?? 0}
        onIndexChange={setVisualizando}
      />
    </Field>
  );
});
