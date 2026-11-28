import { Icon } from '../../utils/Icon';
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Attachment } from '../../utils/attachments';
import { cx } from '../../utils/cx';
import { Avatar } from '../Avatar/Avatar';
import { FileDialog } from './FileDialog';
import './File.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export type PhotoInput = string | Attachment | readonly (string | Attachment)[] | null | undefined;

export interface PhotoProps {
  /** The photo or the collection: URL, `Attachment` or a list mixing both. */
  photos?: PhotoInput;
  /** Whose photo it is: becomes the `alt` and the initials of the avatar without a photo. */
  name: string;
  size?: 'sm' | 'md' | 'lg';
  /** Escape hatches from the scale (e.g. `13rem`). */
  height?: string;
  width?: string;
  /** Click opens the full-screen gallery. Don't use it inside another clickable target. */
  zoomable?: boolean;
  /** Which photo of the collection (default: 0). */
  index?: number;
  onIndexChange?: (indice: number) => void;
  onZoom?: (indice: number) => void;
  /** Replaces the default avatar when there's no photo (e.g. "Foto indisponível"). */
  noPhoto?: ReactNode;
  /** Content over the image (badge, watermark). */
  overlay?: ReactNode;
  className?: string;
}

const AVATAR = { sm: '3rem', md: '4.5rem', lg: '6rem' };

const normalizarFotos = (f: PhotoInput): Attachment[] =>
  (f == null ? [] : Array.isArray(f) ? f : [f])
    .map((x) => (typeof x === 'string' ? { nome: '', tamanho: 0, tipo: 'image/*', url: x } : x))
    .filter((x): x is Attachment => !!x?.url?.trim());

/**
 * Photo frame at reading size: blurred background of the photo itself,
 * shadow and ring. Between `Avatar` (thumbnail) and `FileDialog` (full screen).
 */
export function Photo({
  photos: fotos,
  name: nome,
  size: tamanho = 'md',
  height: altura,
  width: largura,
  zoomable: ampliavel = false,
  index: indiceExterno,
  onIndexChange: aoMudarIndice,
  onZoom: aoAmpliar,
  noPhoto: semFoto,
  overlay: sobreposto,
  className,
}: PhotoProps) {
  const t = useMessages();
  const lista = normalizarFotos(fotos);
  const [indiceInterno, setIndiceInterno] = useState(0);
  const [aberto, setAberto] = useState(false);
  const indice = Math.max(0, Math.min(indiceExterno ?? indiceInterno, lista.length - 1));
  const mudar = (i: number) => {
    setIndiceInterno(i);
    aoMudarIndice?.(i);
  };
  const atual = lista[indice];
  const estilo: CSSProperties = { height: altura, width: largura };

  if (!atual) {
    return (
      <div className={cx('kl-photo', `kl-photo--${tamanho}`, className)} style={estilo}>
        {semFoto ?? <Avatar name={nome} tone="dark" format="square" size={AVATAR[tamanho]} />}
        {sobreposto && <div className="kl-photo-overlapping">{sobreposto}</div>}
      </div>
    );
  }

  const exibida = atual.thumbnail ?? atual.url!;
  return (
    <div className={cx('kl-photo', `kl-photo--${tamanho}`, className)} style={estilo}>
      {/* background: the smallest available version, since it gets blurred */}
      <div className="kl-photo-background" style={{ backgroundImage: `url("${exibida}")` }} aria-hidden="true" />
      <img className="kl-photo-img" src={exibida} alt={nome ? interpolate(t.anexo.fotoDe, { nome }) : t.anexo.foto} />
      {ampliavel && (
        <button
          type="button"
          className="kl-photo-zoom"
          aria-label={nome ? interpolate(t.anexo.ampliarFotoDe, { nome }) : t.anexo.ampliarFoto}
          onClick={() => {
            aoAmpliar?.(indice);
            setAberto(true);
          }}
        >
          <span className="kl-photo-magnifier" aria-hidden="true">
            <Icon icon="zoom-in" />
          </span>
        </button>
      )}
      {sobreposto && <div className="kl-photo-overlapping">{sobreposto}</div>}
      {ampliavel && (
        <FileDialog
          open={aberto}
          onClose={() => setAberto(false)}
          files={lista.map((a, i) => ({ ...a, name: a.name || (lista.length > 1 ? interpolate(t.anexo.fotoN, { n: i + 1 }) : t.anexo.foto) }))}
          index={indice}
          onIndexChange={mudar}
        />
      )}
    </div>
  );
}
