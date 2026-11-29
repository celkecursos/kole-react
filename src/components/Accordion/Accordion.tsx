import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Collapsible } from '../Collapsible/Collapsible';
import './Accordion.css';

export type AccordionColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';
/**
 * `default` = bordered box · `no-border` = flush with the container ·
 * `solid` = open header in the color · `soft` = open header in a light
 * tint · `outline` = border in the color.
 */
export type AccordionVariant = 'default' | 'no-border' | 'solid' | 'soft' | 'outline';

interface Ctx {
  open: string[];
  toggle: (value: string) => void;
  icon: 'arrow' | 'more' | 'none';
}
const AccordionCtx = createContext<Ctx | null>(null);

export interface AccordionProps {
  children: ReactNode;
  /** Several items open at the same time. */
  multiple?: boolean;
  /** Open items (controlled). */
  open?: string[];
  /** Items open at the start (uncontrolled). */
  defaultOpenItems?: string[];
  onChange?: (open: string[]) => void;
  variant?: AccordionVariant;
  color?: AccordionColor;
  /** Separate items, with space between them. */
  separated?: boolean;
  /** `arrow` (default) · `more` = + / − · `none`. */
  icon?: 'arrow' | 'more' | 'none';
  /** Side of the icon. */
  iconPosition?: 'end' | 'start';
  className?: string;
}

/** List of sections that open and close (accordion). */
export function Accordion({
  children,
  multiple: multi = false,
  open: controlled,
  defaultOpenItems: defaultOpen = [],
  onChange,
  variant: variant = 'default',
  color,
  separated: separated = false,
  icon: icon = 'arrow',
  iconPosition: iconPosition = 'end',
  className,
}: AccordionProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;

  const toggle = (value: string) => {
    const isOpen = open.includes(value);
    const updated = isOpen ? open.filter((v) => v !== value) : multi ? [...open, value] : [value];
    setInner(updated);
    onChange?.(updated);
  };

  return (
    <AccordionCtx.Provider value={{ open, toggle, icon }}>
      <div
        className={cx(
          'kl-accordion',
          `kl-accordion--${variant}`,
          color && color !== 'primary' && `kl-accordion--${color}`,
          separated && 'kl-accordion--separated',
          iconPosition === 'start' && 'kl-accordion--icon-start',
          className,
        )}
      >
        {children}
      </div>
    </AccordionCtx.Provider>
  );
}

export interface AccordionItemProps {
  value: string;
  title: ReactNode;
  /** Icon before the title. */
  icon?: IconProp;
  /** Color of this item only (overrides the accordion's). */
  color?: AccordionColor;
  disabled?: boolean;
  children: ReactNode;
}

/** Section of an `Accordion`. */
export function AccordionItem({ value, title, icon, color, disabled: disabled = false, children }: AccordionItemProps) {
  const ctx = useContext(AccordionCtx);
  const id = useId();
  if (!ctx) throw new Error('ItemAcordeao precisa estar dentro de <Acordeao>.');
  const open = ctx.open.includes(value);

  return (
    <div className={cx('kl-accordion-item', color && `kl-accordion--${color}`, open && 'is-open', disabled && 'is-disabled')}>
      <h3 className="kl-accordion-head">
        <button
          type="button"
          id={`${id}-cab`}
          className="kl-accordion-button"
          aria-expanded={open}
          aria-controls={`${id}-painel`}
          disabled={disabled}
          onClick={() => ctx.toggle(value)}
        >
          {icon && <Icon icon={icon} className="kl-accordion-icon-title" />}
          <span className="kl-accordion-title">{title}</span>
          {ctx.icon !== 'none' && (
            <span className={cx('kl-accordion-indicator', ctx.icon === 'arrow' && 'kl-accordion-indicator--arrow')} aria-hidden="true">
              <Icon icon={ctx.icon === 'more' ? (open ? 'minus' : 'plus') : 'chevron-down'} />
            </span>
          )}
        </button>
      </h3>
      <Collapsible open={open}>
        <div id={`${id}-painel`} role="region" aria-labelledby={`${id}-cab`} className="kl-accordion-body">
          {children}
        </div>
      </Collapsible>
    </div>
  );
}
