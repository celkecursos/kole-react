import type { JSX, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { IconProp } from '../../utils/Icon';
import { Button, PadroesBotaoCtx, type ButtonProps, type ButtonDefaults } from '../Button/Button';
import './ButtonGroup.css';

export interface ButtonGroupProps extends ButtonDefaults {
  children: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  /** Group name for screen readers (e.g. "Controles do player"). */
  label?: string;
  className?: string;
}

/**
 * Buttons joined in a single block. `severity`, `appearance`, `format` and
 * `size` become the default of the buttons inside (each one can override).
 */
export function ButtonGroup({ children, orientation: orientacao = 'horizontal', label: rotulo, className, ...padroes }: ButtonGroupProps) {
  return (
    <PadroesBotaoCtx.Provider value={padroes}>
      <div role="group" aria-label={rotulo} className={cx('kl-btn-group', orientacao === 'vertical' && 'kl-btn-group--vertical', className)}>
        {children}
      </div>
    </PadroesBotaoCtx.Provider>
  );
}

export interface ToggleOption<V> {
  value: V;
  label?: string;
  icon?: IconProp;
  /** Required when the option is icon-only. */
  tooltip?: string;
  disabled?: boolean;
}

interface BaseAlternancia<V> extends Omit<ButtonGroupProps, 'children'> {
  options: ToggleOption<V>[];
  /** Appearance of unselected options (selected ones are solid). Default: `outline`. */
  appearance?: ButtonProps['appearance'];
}

export interface GrupoAlternanciaUnicoProps<V> extends BaseAlternancia<V> {
  multiple?: false;
  value?: V | null;
  onChange?: (valor: V) => void;
}

export interface GrupoAlternanciaMultiploProps<V> extends BaseAlternancia<V> {
  multiple: true;
  value?: V[];
  onChange?: (valor: V[]) => void;
}

export type ToggleGroupProps<V> = GrupoAlternanciaUnicoProps<V> | GrupoAlternanciaMultiploProps<V>;

/**
 * Group of selection buttons: single (like radio) or multiple (like
 * checkboxes). Each option is a toggle button (`aria-pressed`).
 */
export function ToggleGroup<V = string>(props: GrupoAlternanciaMultiploProps<V>): JSX.Element;
export function ToggleGroup<V = string>(props: GrupoAlternanciaUnicoProps<V>): JSX.Element;
export function ToggleGroup<V = string>(props: ToggleGroupProps<V>): JSX.Element {
  const { options: opcoes, appearance: aparencia = 'outline', ...grupo } = props;
  const marcados: V[] = props.multiple ? (props.value ?? []) : props.value == null ? [] : [props.value];
  const marcado = (v: V) => marcados.some((m) => Object.is(m, v));

  const alternar = (v: V) => {
    if (props.multiple) props.onChange?.(marcado(v) ? marcados.filter((m) => !Object.is(m, v)) : [...marcados, v]);
    else props.onChange?.(v);
  };

  const { multiple: _m, value: _v, onChange: _a, ...resto } = grupo as ToggleGroupProps<V>;
  return (
    <ButtonGroup {...resto}>
      {opcoes.map((o, i) => (
        <Button
          key={i}
          label={o.label}
          icon={o.icon}
          tooltip={o.tooltip}
          aria-label={o.label ? undefined : o.tooltip}
          disabled={o.disabled}
          appearance={marcado(o.value) ? 'solid' : aparencia}
          pressed={marcado(o.value)}
          onClick={() => alternar(o.value)}
        />
      ))}
    </ButtonGroup>
  );
}

export interface ButtonToolbarProps {
  children: ReactNode;
  /** Name of the bar for screen readers. */
  label?: string;
  /** `start` (default) · `between` = spreads the groups from end to end. */
  distribution?: 'start' | 'between';
  className?: string;
}

/** Toolbar: several groups (and fields) side by side. */
export function ButtonToolbar({ children, label: rotulo, distribution: distribuicao = 'start', className }: ButtonToolbarProps) {
  return (
    <div role="toolbar" aria-label={rotulo} className={cx('kl-toolbar-btn', distribuicao === 'between' && 'kl-toolbar-btn--between', className)}>
      {children}
    </div>
  );
}
