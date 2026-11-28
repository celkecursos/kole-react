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
export function List({ children, variant: variante = 'default', numbered: numerada = false, horizontal = false, label: rotulo, className }: ListProps) {
  const Tag = numerada ? 'ol' : 'ul';
  return (
    <Tag
      aria-label={rotulo}
      className={cx(
        'kl-list',
        variante === 'no-border' && 'kl-list--no-border',
        numerada && 'kl-list--numbered',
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
  onCheck?: (marcado: boolean) => void;
  /** Name of the radio group. */
  name?: string;
  className?: string;
}

/** `List` item. Static, link (`href`), button (`onClick`) or selection (`checkbox`). */
export function ListItem({
  children,
  title: titulo,
  icon: icone,
  start: inicio,
  end: fim,
  active: ativo = false,
  disabled: desabilitado = false,
  color: cor,
  solid: solido = false,
  href,
  onClick,
  checkbox: marcacao,
  checked: marcado,
  onCheck: aoMarcar,
  name: nome,
  className,
}: ListItemProps) {
  const esquerda = inicio ?? (icone ? <Icon icon={icone} className="kl-list-icon" /> : null);
  const conteudo = (
    <>
      {marcacao && (
        <input
          type={marcacao === 'radio' ? 'radio' : 'checkbox'}
          className="kl-list-brand"
          name={nome}
          checked={marcado ?? false}
          disabled={desabilitado}
          onChange={(e) => aoMarcar?.(e.target.checked)}
        />
      )}
      {esquerda && <span className="kl-list-start">{esquerda}</span>}
      <span className="kl-list-middle">
        {titulo && <span className="kl-list-title">{titulo}</span>}
        {children && <span className={titulo ? 'kl-list-desc' : 'kl-list-text'}>{children}</span>}
      </span>
      {fim && <span className="kl-list-end">{fim}</span>}
    </>
  );

  let corpo: ReactNode;
  if (marcacao) corpo = <label className="kl-list-body kl-list-body--action">{conteudo}</label>;
  else if (href && !desabilitado)
    corpo = (
      <a className="kl-list-body kl-list-body--action" href={href} aria-current={ativo ? 'page' : undefined} onClick={onClick}>
        {conteudo}
      </a>
    );
  else if (onClick || href)
    corpo = (
      <button type="button" className="kl-list-body kl-list-body--action" disabled={desabilitado} aria-pressed={onClick ? ativo : undefined} onClick={onClick}>
        {conteudo}
      </button>
    );
  else corpo = <div className="kl-list-body">{conteudo}</div>;

  return (
    <li
      className={cx(
        'kl-list-item',
        cor && `kl-list-item--${cor}`,
        cor && solido && 'kl-list-item--solid',
        ativo && 'is-ativo',
        desabilitado && 'is-desabilitado',
        className,
      )}
      aria-current={ativo && !href && !onClick ? 'true' : undefined}
      aria-disabled={desabilitado && !onClick && !href && !marcacao ? true : undefined}
    >
      {corpo}
    </li>
  );
}
