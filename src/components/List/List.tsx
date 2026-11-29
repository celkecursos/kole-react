import type { MouseEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import './List.css';

export type ListItemColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';

export interface ListProps {
  children: ReactNode;
  /** `default` = box with border · `no-border` = flush with the container (inside a card). */
  variant?: 'default' | 'no-border';
  /** Numbers the items (1, 2, 3…). */
  numbered?: boolean;
  /** Items side by side; with a breakpoint, only from it on (`sm` 36rem · `md` 48rem · `lg` 64rem · `xl` 75rem). */
  horizontal?: boolean | 'sm' | 'md' | 'lg' | 'xl';
  /** List name for screen readers. */
  label?: string;
  className?: string;
}

/** Group of stacked items (list group): simple list, links, selection… */
export function List({ children, variant: variant = 'default', numbered: numbered = false, horizontal = false, label, className }: ListProps) {
  const Tag = numbered ? 'ol' : 'ul';
  return (
    <Tag
      aria-label={label}
      className={cx(
        'kl-list',
        variant === 'no-border' && 'kl-list--no-border',
        numbered && 'kl-list--numbered',
        horizontal === true && 'kl-list--horizontal',
        typeof horizontal === 'string' && `kl-list--horizontal-${horizontal}`,
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export interface ListItemProps {
  /** Main content (or the description, when there's a `title`). */
  children?: ReactNode;
  /** Bold line above the content. */
  title?: ReactNode;
  /** Icon on the left (shortcut for `start`). */
  icon?: IconProp;
  /** Content on the left: avatar, icon in a box… */
  start?: ReactNode;
  /** Content on the right: badge, count, date… */
  end?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  /** Item tone: light background of the color, or solid with `solid`. */
  color?: ListItemColor;
  solid?: boolean;
  /** Becomes a link. */
  href?: string;
  /** Becomes a button. */
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  /** Becomes a selection item: checkbox or radio. */
  checkbox?: 'box' | 'radio';
  checked?: boolean;
  onCheck?: (checked: boolean) => void;
  /** Name of the radio group. */
  name?: string;
  className?: string;
}

/** `List` item. Static, link (`href`), button (`onClick`) or selection (`checkbox`). */
export function ListItem({
  children,
  title,
  icon,
  start,
  end,
  active: active = false,
  disabled: disabled = false,
  color,
  solid: solid = false,
  href,
  onClick,
  checkbox,
  checked,
  onCheck,
  name,
  className,
}: ListItemProps) {
  const left = start ?? (icon ? <Icon icon={icon} className="kl-list-icon" /> : null);
  const content = (
    <>
      {checkbox && (
        <input
          type={checkbox === 'radio' ? 'radio' : 'checkbox'}
          className="kl-list-brand"
          name={name}
          checked={checked ?? false}
          disabled={disabled}
          onChange={(e) => onCheck?.(e.target.checked)}
        />
      )}
      {left && <span className="kl-list-start">{left}</span>}
      <span className="kl-list-middle">
        {title && <span className="kl-list-title">{title}</span>}
        {children && <span className={title ? 'kl-list-desc' : 'kl-list-text'}>{children}</span>}
      </span>
      {end && <span className="kl-list-end">{end}</span>}
    </>
  );

  let body: ReactNode;
  if (checkbox) body = <label className="kl-list-body kl-list-body--action">{content}</label>;
  else if (href && !disabled)
    body = (
      <a className="kl-list-body kl-list-body--action" href={href} aria-current={active ? 'page' : undefined} onClick={onClick}>
        {content}
      </a>
    );
  else if (onClick || href)
    body = (
      <button type="button" className="kl-list-body kl-list-body--action" disabled={disabled} aria-pressed={onClick ? active : undefined} onClick={onClick}>
        {content}
      </button>
    );
  else body = <div className="kl-list-body">{content}</div>;

  return (
    <li
      className={cx(
        'kl-list-item',
        color && `kl-list-item--${color}`,
        color && solid && 'kl-list-item--solid',
        active && 'is-active',
        disabled && 'is-disabled',
        className,
      )}
      aria-current={active && !href && !onClick ? 'true' : undefined}
      aria-disabled={disabled && !onClick && !href && !checkbox ? true : undefined}
    >
      {body}
    </li>
  );
}
