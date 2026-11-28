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
  alternar: (valor: string) => void;
  icon: 'arrow' | 'more' | 'none';
}
const AcordeaoCtx = createContext<Ctx | null>(null);

export interface AccordionProps {
  children: ReactNode;
  /** Several items open at the same time. */
  multiple?: boolean;
  /** Open items (controlled). */
  open?: string[];
  /** Items open at the start (uncontrolled). */
  defaultOpenItems?: string[];
  onChange?: (abertos: string[]) => void;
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
  multiple: multiplo = false,
  open: controlado,
  defaultOpenItems: padraoAbertos = [],
  onChange: aoMudar,
  variant: variante = 'default',
  color: cor,
  separated: separado = false,
  icon: icone = 'arrow',
  iconPosition: posicaoIcone = 'end',
  className,
}: AccordionProps) {
  const [interno, setInterno] = useState(padraoAbertos);
  const abertos = controlado ?? interno;

  const alternar = (valor: string) => {
    const aberto = abertos.includes(valor);
    const novos = aberto ? abertos.filter((v) => v !== valor) : multiplo ? [...abertos, valor] : [valor];
    setInterno(novos);
    aoMudar?.(novos);
  };

  return (
    <AcordeaoCtx.Provider value={{ open: abertos, alternar, icon: icone }}>
      <div
        className={cx(
          'kl-accordion',
          `kl-accordion--${variante}`,
          cor && cor !== 'primary' && `kl-accordion--${cor}`,
          separado && 'kl-accordion--separated',
          posicaoIcone === 'start' && 'kl-accordion--icon-start',
          className,
        )}
      >
        {children}
      </div>
    </AcordeaoCtx.Provider>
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
export function AccordionItem({ value: valor, title: titulo, icon: icone, color: cor, disabled: desabilitado = false, children }: AccordionItemProps) {
  const ctx = useContext(AcordeaoCtx);
  const id = useId();
  if (!ctx) throw new Error('ItemAcordeao precisa estar dentro de <Acordeao>.');
  const aberto = ctx.open.includes(valor);

  return (
    <div className={cx('kl-accordion-item', cor && `kl-accordion--${cor}`, aberto && 'is-aberto', desabilitado && 'is-desabilitado')}>
      <h3 className="kl-accordion-head">
        <button
          type="button"
          id={`${id}-cab`}
          className="kl-accordion-button"
          aria-expanded={aberto}
          aria-controls={`${id}-painel`}
          disabled={desabilitado}
          onClick={() => ctx.alternar(valor)}
        >
          {icone && <Icon icon={icone} className="kl-accordion-icon-title" />}
          <span className="kl-accordion-title">{titulo}</span>
          {ctx.icon !== 'none' && (
            <span className={cx('kl-accordion-indicator', ctx.icon === 'arrow' && 'kl-accordion-indicator--arrow')} aria-hidden="true">
              <Icon icon={ctx.icon === 'more' ? (aberto ? 'minus' : 'plus') : 'chevron-down'} />
            </span>
          )}
        </button>
      </h3>
      <Collapsible open={aberto}>
        <div id={`${id}-painel`} role="region" aria-labelledby={`${id}-cab`} className="kl-accordion-body">
          {children}
        </div>
      </Collapsible>
    </div>
  );
}
