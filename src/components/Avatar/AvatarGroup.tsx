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
  /** Quantos aparecem; o resto vira "+N" (padrão: 3). */
  max?: number;
  /** Tamanho CSS de cada avatar (padrão: `1.75rem`). */
  size?: string;
  /** Começo do nome acessível (padrão: "Responsáveis"), seguido dos nomes. */
  label?: string;
  className?: string;
}

/** Avatares sobrepostos com "+N" no fim (responsáveis, membros, participantes). */
export function AvatarGroup({ people: pessoas, max = 3, size: tamanho = '1.75rem', label: rotuloProp, className }: AvatarGroupProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const rotulo = rotuloProp ?? t.avatares.rotulo;
  if (!pessoas.length) return null;
  const visiveis = pessoas.slice(0, max);
  const resto = pessoas.slice(max);
  const nomes = joinList(pessoas.map((p) => p.name), idioma);
  return (
    <span
      className={cx('kl-avatar-group', className)}
      style={{ '--av-size': tamanho } as CSSProperties}
      role="img"
      aria-label={`${rotulo}: ${nomes}`}
      title={nomes}
    >
      {visiveis.map((p, i) => (
        <Avatar key={`${p.name}-${i}`} name={p.name} photo={p.photo} size={tamanho} />
      ))}
      {resto.length > 0 && (
        <span className="kl-avatar kl-avatar--circle kl-avatar--light kl-avatar-group-more" aria-hidden="true">
          <span className="kl-avatar-initials">+{resto.length}</span>
        </span>
      )}
    </span>
  );
}
