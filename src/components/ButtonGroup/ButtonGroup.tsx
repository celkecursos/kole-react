import type { JSX, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { IconProp } from '../../utils/Icon';
import { Button, ButtonDefaultsCtx, type ButtonProps, type ButtonDefaults } from '../Button/Button';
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
export function ButtonGroup({ children, orientation: orientation = 'horizontal', label, className, ...defaults }: ButtonGroupProps) {
  return (
    <ButtonDefaultsCtx.Provider value={defaults}>
      <div role="group" aria-label={label} className={cx('kl-btn-group', orientation === 'vertical' && 'kl-btn-group--vertical', className)}>
        {children}
      </div>
    </ButtonDefaultsCtx.Provider>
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

interface ToggleBase<V> extends Omit<ButtonGroupProps, 'children'> {
  options: ToggleOption<V>[];
  /** Appearance of unselected options (selected ones are solid). Default: `outline`. */
  appearance?: ButtonProps['appearance'];
}

export interface SingleToggleGroupProps<V> extends ToggleBase<V> {
  multiple?: false;
  value?: V | null;
  onChange?: (value: V) => void;
}

export interface MultiToggleGroupProps<V> extends ToggleBase<V> {
  multiple: true;
  value?: V[];
  onChange?: (value: V[]) => void;
}

export type ToggleGroupProps<V> = SingleToggleGroupProps<V> | MultiToggleGroupProps<V>;

/**
 * Group of selection buttons: single (like radio) or multiple (like
 * checkboxes). Each option is a toggle button (`aria-pressed`).
 */
export function ToggleGroup<V = string>(props: MultiToggleGroupProps<V>): JSX.Element;
export function ToggleGroup<V = string>(props: SingleToggleGroupProps<V>): JSX.Element;
export function ToggleGroup<V = string>(props: ToggleGroupProps<V>): JSX.Element {
  const { options, appearance: appearance = 'outline', ...group } = props;
  const checked: V[] = props.multiple ? (props.value ?? []) : props.value == null ? [] : [props.value];
  const isChecked = (v: V) => checked.some((m) => Object.is(m, v));

  const toggle = (v: V) => {
    if (props.multiple) props.onChange?.(isChecked(v) ? checked.filter((m) => !Object.is(m, v)) : [...checked, v]);
    else props.onChange?.(v);
  };

  const { multiple: _m, value: _v, onChange: _a, ...rest } = group as ToggleGroupProps<V>;
  return (
    <ButtonGroup {...rest}>
      {options.map((o, i) => (
        <Button
          key={i}
          label={o.label}
          icon={o.icon}
          tooltip={o.tooltip}
          aria-label={o.label ? undefined : o.tooltip}
          disabled={o.disabled}
          appearance={isChecked(o.value) ? 'solid' : appearance}
          pressed={isChecked(o.value)}
          onClick={() => toggle(o.value)}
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
export function ButtonToolbar({ children, label, distribution: distribution = 'start', className }: ButtonToolbarProps) {
  return (
    <div role="toolbar" aria-label={label} className={cx('kl-toolbar-btn', distribution === 'between' && 'kl-toolbar-btn--between', className)}>
      {children}
    </div>
  );
}
