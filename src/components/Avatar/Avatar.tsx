import { useState, type CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import './Avatar.css';

export interface AvatarProps {
  photo?: string;
  /** Full name — generates the initials when there's no photo. */
  name?: string;
  initials?: string;
  tone?: 'light' | 'dark';
  format?: 'circle' | 'square';
  /** CSS size (e.g. `2rem`). */
  size?: string;
  className?: string;
}

function initialsOf(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export function Avatar({ photo, name, initials, tone: tone = 'light', format: format = 'circle', size, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const style = size ? ({ '--av-size': size } as CSSProperties) : undefined;
  return (
    <span className={cx('kl-avatar', `kl-avatar--${format}`, `kl-avatar--${tone}`, className)} style={style} title={name}>
      {photo && !failed ? (
        <img src={photo} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="kl-avatar-initials" aria-hidden="true">
          {initials ?? initialsOf(name)}
        </span>
      )}
    </span>
  );
}
