import type { CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import { joinList } from '../../utils/text';
import { Avatar } from './Avatar';
import './Avatar.css';
import { useLanguage, useMessages } from '../../i18n/context';

export interface AvatarPerson {
  name: string;
  photo?: string;
}

export interface AvatarGroupProps {
  people: AvatarPerson[];
  /** How many show up; the rest becomes "+N" (default: 3). */
  max?: number;
  /** CSS size of each avatar (default: `1.75rem`). */
  size?: string;
  /** Start of the accessible name (default: "Responsáveis"), followed by the names. */
  label?: string;
  className?: string;
}

/** Overlapping avatars with "+N" at the end (assignees, members, participants). */
export function AvatarGroup({ people, max = 3, size: size = '1.75rem', label: labelProp, className }: AvatarGroupProps) {
  const t = useMessages();
  const language = useLanguage();
  const label = labelProp ?? t.avatarGroup.label;
  if (!people.length) return null;
  const visible = people.slice(0, max);
  const rest = people.slice(max);
  const names = joinList(people.map((p) => p.name), language);
  return (
    <span
      className={cx('kl-avatar-group', className)}
      style={{ '--av-size': size } as CSSProperties}
      role="img"
      aria-label={`${label}: ${names}`}
      title={names}
    >
      {visible.map((p, i) => (
        <Avatar key={`${p.name}-${i}`} name={p.name} photo={p.photo} size={size} />
      ))}
      {rest.length > 0 && (
        <span className="kl-avatar kl-avatar--circle kl-avatar--light kl-avatar-group-more" aria-hidden="true">
          <span className="kl-avatar-initials">+{rest.length}</span>
        </span>
      )}
    </span>
  );
}
