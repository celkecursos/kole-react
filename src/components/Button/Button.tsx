import { createContext, forwardRef, useContext, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Tooltip } from '../Tooltip/Tooltip';
import './Button.css';

export type ButtonSeverity = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'accent' | 'dark';
/**
 * `solid` · `outline` · `text` · `soft` = light tint of the color · `gradient`
 * · `ghost` = subtle outline that fills on hover.
 */
export type ButtonAppearance = 'solid' | 'outline' | 'text' | 'soft' | 'gradient' | 'ghost';

/** Defaults a group (`ButtonGroup`) passes down to the buttons inside. */
export interface ButtonDefaults {
  severity?: ButtonSeverity;
  appearance?: ButtonAppearance;
  format?: 'pill' | 'rectangle';
  size?: 'small' | 'medium' | 'large';
}
export const PadroesBotaoCtx = createContext<ButtonDefaults>({});

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label?: string;
  icon?: IconProp;
  iconPosition?: 'left' | 'right';
  severity?: ButtonSeverity;
  appearance?: ButtonAppearance;
  /** Shows a spinner and refuses the click (the button stays focusable). */
  loading?: boolean;
  /** Takes 100% of the width. */
  block?: boolean;
  /** `pill` (default) · `rectangle` = slightly rounded corners. */
  format?: 'pill' | 'rectangle';
  size?: 'small' | 'medium' | 'large';
  /** Fixed shadow, or `raised` (colored shadow that rises on hover). */
  shadow?: 'small' | 'medium' | 'large' | 'raised';
  /** Icon in a darker segment, attached to the edge ("labeled button"). */
  highlightedIcon?: boolean;
  /** Toggle button: on/off (becomes `aria-pressed`). */
  pressed?: boolean;
  /** Tooltip bubble — use it on icon-only buttons. */
  tooltip?: string;
  children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Botao(
  {
    label: rotulo,
    icon: icone,
    iconPosition: posicaoIcone = 'left',
    severity: severidadeProp,
    appearance: aparenciaProp,
    loading: carregando = false,
    block: bloco = false,
    format: formatoProp,
    size: tamanhoProp,
    shadow: sombra,
    highlightedIcon: iconeDestacado = false,
    pressed: pressionado,
    tooltip: dica,
    children,
    className,
    type = 'button',
    onClick,
    ...resto
  },
  ref,
) {
  const padroes = useContext(PadroesBotaoCtx);
  const severidade = severidadeProp ?? padroes.severity ?? 'primary';
  const aparencia = aparenciaProp ?? padroes.appearance ?? 'solid';
  const formato = formatoProp ?? padroes.format ?? 'pill';
  const tamanho = tamanhoProp ?? padroes.size ?? 'medium';
  const texto = children ?? rotulo;
  const soIcone = !texto && !!icone;

  const aoClicar = (e: MouseEvent<HTMLButtonElement>) => {
    if (carregando) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  const botao = (
    <button
      ref={ref}
      type={type}
      className={cx(
        'kl-btn',
        `kl-btn--${aparencia}`,
        severidade !== 'primary' && `kl-btn--${severidade}`,
        soIcone && 'kl-btn--icon',
        posicaoIcone === 'right' && 'kl-btn--icon-right',
        bloco && 'kl-btn--block',
        formato === 'rectangle' && 'kl-btn--rectangle',
        tamanho !== 'medium' && `kl-btn--${tamanho}`,
        sombra && `kl-btn--shadow-${sombra}`,
        iconeDestacado && !soIcone && 'kl-btn--icon-highlighted',
        pressionado && 'is-pressionado',
        className,
      )}
      aria-pressed={pressionado}
      aria-disabled={carregando || undefined}
      aria-busy={carregando || undefined}
      onClick={aoClicar}
      {...resto}
    >
      {iconeDestacado && !soIcone && (icone || carregando) ? (
        <span className="kl-btn-segment">{carregando ? <Icon icon="loader-circle" rotate /> : <Icon icon={icone} />}</span>
      ) : carregando ? (
        <Icon icon="loader-circle" rotate />
      ) : (
        <Icon icon={icone} />
      )}
      {texto && <span className="kl-btn-label">{texto}</span>}
    </button>
  );

  return dica ? <Tooltip text={dica}>{botao}</Tooltip> : botao;
});
