import { useState, type CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import './Avatar.css';

export interface AvatarProps {
  photo?: string;
  /** Nome completo — gera as iniciais quando não há foto. */
  name?: string;
  initials?: string;
  tone?: 'light' | 'dark';
  format?: 'circle' | 'square';
  /** Tamanho CSS (ex.: `2rem`). */
  size?: string;
  className?: string;
}

function iniciaisDe(nome = '') {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

export function Avatar({ photo: foto, name: nome, initials: iniciais, tone: tom = 'light', format: formato = 'circle', size: tamanho, className }: AvatarProps) {
  const [falhou, setFalhou] = useState(false);
  const estilo = tamanho ? ({ '--av-size': tamanho } as CSSProperties) : undefined;
  return (
    <span className={cx('kl-avatar', `kl-avatar--${formato}`, `kl-avatar--${tom}`, className)} style={estilo} title={nome}>
      {foto && !falhou ? (
        <img src={foto} alt="" loading="lazy" onError={() => setFalhou(true)} />
      ) : (
        <span className="kl-avatar-initials" aria-hidden="true">
          {iniciais ?? iniciaisDe(nome)}
        </span>
      )}
    </span>
  );
}
