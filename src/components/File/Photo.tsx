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
  onIndexChange?: (index: number) => void;
  onZoom?: (index: number) => void;
  /** Replaces the default avatar when there's no photo (e.g. "Foto indisponível"). */
  noPhoto?: ReactNode;
  /** Content over the image (badge, watermark). */
  overlay?: ReactNode;
  className?: string;
}

const AVATAR = { sm: '3rem', md: '4.5rem', lg: '6rem' };

const normalizePhotos = (f: PhotoInput): Attachment[] =>
  (f == null ? [] : Array.isArray(f) ? f : [f])
    .map((x) => (typeof x === 'string' ? { name: '', size: 0, type: 'image/*', url: x } : x))
    .filter((x): x is Attachment => !!x?.url?.trim());

/**
 * Photo frame at reading size: blurred background of the photo itself,
 * shadow and ring. Between `Avatar` (thumbnail) and `FileDialog` (full screen).
 */
export function Photo({
  photos,
  name,
  size: size = 'md',
  height,
  width,
  zoomable: zoomable = false,
  index: externalIndex,
  onIndexChange,
  onZoom,
  noPhoto: withoutPhoto,
  overlay: overlapping,
  className,
}: PhotoProps) {
  const t = useMessages();
  const list = normalizePhotos(photos);
  const [innerIndex, setInnerIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const index = Math.max(0, Math.min(externalIndex ?? innerIndex, list.length - 1));
  const change = (i: number) => {
    setInnerIndex(i);
    onIndexChange?.(i);
  };
  const current = list[index];
  const style: CSSProperties = { height, width };

  if (!current) {
    return (
      <div className={cx('kl-photo', `kl-photo--${size}`, className)} style={style}>
        {withoutPhoto ?? <Avatar name={name} tone="dark" format="square" size={AVATAR[size]} />}
        {overlapping && <div className="kl-photo-overlapping">{overlapping}</div>}
      </div>
    );
  }

  const shown = current.thumbnail ?? current.url!;
  return (
    <div className={cx('kl-photo', `kl-photo--${size}`, className)} style={style}>
      {/* background: the smallest available version, since it gets blurred */}
      <div className="kl-photo-background" style={{ backgroundImage: `url("${shown}")` }} aria-hidden="true" />
      <img className="kl-photo-img" src={shown} alt={name ? interpolate(t.attachment.photoOf, { name }) : t.attachment.photo} />
      {zoomable && (
        <button
          type="button"
          className="kl-photo-zoom"
          aria-label={name ? interpolate(t.attachment.enlargePhotoOf, { name }) : t.attachment.enlargePhoto}
          onClick={() => {
            onZoom?.(index);
            setOpen(true);
          }}
        >
          <span className="kl-photo-magnifier" aria-hidden="true">
            <Icon icon="zoom-in" />
          </span>
        </button>
      )}
      {overlapping && <div className="kl-photo-overlapping">{overlapping}</div>}
      {zoomable && (
        <FileDialog
          open={open}
          onClose={() => setOpen(false)}
          files={list.map((a, i) => ({ ...a, name: a.name || (list.length > 1 ? interpolate(t.attachment.photoN, { n: i + 1 }) : t.attachment.photo) }))}
          index={index}
          onIndexChange={change}
        />
      )}
    </div>
  );
}
