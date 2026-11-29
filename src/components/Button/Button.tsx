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
export const ButtonDefaultsCtx = createContext<ButtonDefaults>({});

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

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    label,
    icon,
    iconPosition: iconPosition = 'left',
    severity: severityProp,
    appearance: appearanceProp,
    loading: loading = false,
    block: block = false,
    format: formatProp,
    size: sizeProp,
    shadow,
    highlightedIcon: highlightedIcon = false,
    pressed,
    tooltip,
    children,
    className,
    type = 'button',
    onClick,
    ...rest
  },
  ref,
) {
  const defaults = useContext(ButtonDefaultsCtx);
  const severity = severityProp ?? defaults.severity ?? 'primary';
  const appearance = appearanceProp ?? defaults.appearance ?? 'solid';
  const format = formatProp ?? defaults.format ?? 'pill';
  const size = sizeProp ?? defaults.size ?? 'medium';
  const text = children ?? label;
  const iconOnly = !text && !!icon;

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  const buttonNode = (
    <button
      ref={ref}
      type={type}
      className={cx(
        'kl-btn',
        `kl-btn--${appearance}`,
        severity !== 'primary' && `kl-btn--${severity}`,
        iconOnly && 'kl-btn--icon',
        iconPosition === 'right' && 'kl-btn--icon-right',
        block && 'kl-btn--block',
        format === 'rectangle' && 'kl-btn--rectangle',
        size !== 'medium' && `kl-btn--${size}`,
        shadow && `kl-btn--shadow-${shadow}`,
        highlightedIcon && !iconOnly && 'kl-btn--icon-highlighted',
        pressed && 'is-pressed',
        className,
      )}
      aria-pressed={pressed}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {highlightedIcon && !iconOnly && (icon || loading) ? (
        <span className="kl-btn-segment">{loading ? <Icon icon="loader-circle" rotate /> : <Icon icon={icon} />}</span>
      ) : loading ? (
        <Icon icon="loader-circle" rotate />
      ) : (
        <Icon icon={icon} />
      )}
      {text && <span className="kl-btn-label">{text}</span>}
    </button>
  );

  return tooltip ? <Tooltip text={tooltip}>{buttonNode}</Tooltip> : buttonNode;
});
