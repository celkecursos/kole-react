import type { JSX, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { IconProp } from '../../utils/Icon';
import { Button, PadroesBotaoCtx, type ButtonProps, type ButtonDefaults } from '../Button/Button';
import './ButtonGroup.css';

export interface ButtonGroupProps extends ButtonDefaults {
  children: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  /** Nome do grupo para leitor de tela (ex.: "Controles do player"). */
  label?: string;
  className?: string;
}

/**
 * Botões colados num bloco só. `severity`, `appearance`, `format` e
 * `size` viram o padrão dos botões de dentro (cada um pode sobrescrever).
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
  /** Obrigatória quando a opção é só ícone. */
  tooltip?: string;
  disabled?: boolean;
}

interface BaseAlternancia<V> extends Omit<ButtonGroupProps, 'children'> {
  options: ToggleOption<V>[];
  /** Aparência das opções desmarcadas (as marcadas ficam sólidas). Padrão: `outline`. */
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
 * Grupo de botões de seleção: única (como rádio) ou múltipla (como caixas de
 * marcação). Cada opção é um botão de alternância (`aria-pressed`).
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
  /** Nome da barra para leitor de tela. */
  label?: string;
  /** `start` (padrão) · `between` = espalha os grupos de ponta a ponta. */
  distribution?: 'start' | 'between';
  className?: string;
}

/** Barra de ferramentas: vários grupos (e campos) lado a lado. */
export function ButtonToolbar({ children, label: rotulo, distribution: distribuicao = 'start', className }: ButtonToolbarProps) {
  return (
    <div role="toolbar" aria-label={rotulo} className={cx('kl-toolbar-btn', distribuicao === 'between' && 'kl-toolbar-btn--between', className)}>
      {children}
    </div>
  );
}
