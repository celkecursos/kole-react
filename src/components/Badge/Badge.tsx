import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Badge.css';

/** Same colors as `Alert`: severities + `primary` (blue) and `featured` (orange). */
export type BadgeColor = Severity | 'primary' | 'accent';

export interface BadgeProps {
  color?: BadgeColor;
  /**
   * `solid` (default) · `soft` = light background · `outline` = border only · `gradient` · `inverse` =
   * surface background with colored text (to use inside a solid button of the same color).
   */
  appearance?: 'solid' | 'soft' | 'outline' | 'gradient' | 'inverse';
  /** `pill` = fully rounded corners. */
  format?: 'default' | 'pill';
  /** `inherit` = follows the size of the surrounding text (headings). */
  size?: 'small' | 'medium' | 'inherit';
  icon?: IconProp;
  /** Badge text (or use `children`). */
  label?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Short label: count, "new" tag, category. */
export function Badge({ color: cor = 'primary', appearance: aparencia = 'solid', format: formato = 'default', size: tamanho = 'small', icon: icone, label: rotulo, children, className }: BadgeProps) {
  return (
    <span
      className={cx('kl-badge', `kl-badge--${aparencia}`, formato === 'pill' && 'kl-badge--pill', `kl-badge--${tamanho}`, className)}
      data-color={cor}
    >
      <Icon icon={icone} />
      {rotulo}
      {children}
    </span>
  );
}

export interface WithBadgeProps {
  /** Element that receives the badge (avatar, button, icon). */
  children: ReactNode;
  /** Count or text in the corner; with `dot`, it's ignored. */
  content?: ReactNode;
  /** Above this it becomes "N+" (numbers only; default: 99). */
  max?: number;
  /** Just a dot (e.g. "online", "unread"). */
  dot?: boolean;
  color?: BadgeColor;
  /** Badge corner (default: top right). */
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
  /** Text for screen readers (e.g. "99 unread messages"). */
  description?: string;
  className?: string;
}

/** Positions a badge (or dot) in the corner of another element. */
export function WithBadge({ children, content: conteudo, max = 99, dot: ponto = false, color: cor = 'danger', position: posicao = 'top-right', description: descricao, className }: WithBadgeProps) {
  const vazio = conteudo === undefined || conteudo === null || conteudo === false || conteudo === '';
  const texto = typeof conteudo === 'number' && conteudo > max ? `${max}+` : conteudo;
  return (
    <span className={cx('kl-with-badge', className)}>
      {children}
      {(ponto || !vazio) && (
        <span className={cx('kl-with-badge-brand', `is-${posicao}`, ponto ? 'kl-with-badge-dot' : 'kl-badge kl-badge--solid kl-badge--pill kl-badge--small')} data-color={cor}>
          {!ponto && texto}
          {descricao && <span className="kl-sr">{descricao}</span>}
        </span>
      )}
    </span>
  );
}
