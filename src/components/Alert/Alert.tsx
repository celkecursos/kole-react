import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Alert.css';
import { useMessages } from '../../i18n/context';

/** Alert colors: the severities + `primary` (action blue) and `featured` (brand orange). */
export type AlertColor = Severity | 'primary' | 'accent';

export type AlertAppearance = 'soft' | 'solid' | 'outline' | 'accent' | 'band' | 'card';

const ICONS: Record<AlertColor, string> = {
  primary: 'info',
  accent: 'circle-alert',
  success: 'circle-check',
  info: 'info',
  warning: 'triangle-alert',
  danger: 'circle-x',
  neutral: 'info',
};

export interface AlertProps {
  severity?: AlertColor;
  /**
   * `soft` (default) = light background · `solid` = full background · `outline` = border only · `featured` =
   * neutral background with a colored side stripe · `band` = title in a solid strip above the text · `card` =
   * centered block with a large icon (page notices, confirmations).
   */
  appearance?: AlertAppearance;
  /** `pill` = fully rounded corners. */
  format?: 'default' | 'pill';
  shadow?: 'small' | 'medium' | 'large';
  /** Bold line above the message. */
  title?: ReactNode;
  message?: ReactNode;
  children?: ReactNode;
  /** The severity icon by default; another icon, or `false` for none. */
  icon?: IconProp | false;
  /** Image/avatar in place of the icon. */
  media?: ReactNode;
  /** Buttons or links. */
  actions?: ReactNode;
  /** `side` = to the right of the message (default) · `below` = below the text. */
  actionsPosition?: 'side' | 'below';
  /** Shows the "×" and disappears on click (no external control). */
  dismissible?: boolean;
  /** Shows the "×" and notifies the app (which decides whether the alert leaves the screen). */
  onClose?: () => void;
  /** `circle` = "×" in a solid circle in the alert's color. */
  closeButton?: 'simple' | 'circle';
  className?: string;
}

export function Alert({
  severity: severity = 'info',
  appearance: appearance = 'soft',
  format: format = 'default',
  shadow,
  title,
  message,
  children,
  icon,
  media,
  actions,
  actionsPosition,
  dismissible: dismissible = false,
  onClose,
  closeButton: closeButton = 'simple',
  className,
}: AlertProps) {
  const t = useMessages();
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  const card = appearance === 'card';
  const band = appearance === 'band';
  const withClose = dismissible || !!onClose;
  const finalIcon = icon === false ? null : (icon ?? ICONS[severity]);
  const belowActions = (actionsPosition ?? (card || title ? 'below' : 'side')) === 'below';

  const close = () => {
    onClose?.();
    if (dismissible) setClosed(true);
  };
  const xButton = withClose && (
    <button type="button" className={cx('kl-alert-close', closeButton === 'circle' && 'kl-alert-close--circle')} aria-label={t.alert.close} onClick={close}>
      <Icon icon="x" />
    </button>
  );

  const text = (message || children) && (
    <span className="kl-alert-text">
      {message}
      {children}
    </span>
  );
  const actionsBlock = actions && <span className={cx('kl-alert-actions', belowActions && 'kl-alert-actions--below')}>{actions}</span>;

  const classes = cx(
    'kl-alert',
    `kl-alert--${appearance}`,
    format === 'pill' && 'kl-alert--pill',
    shadow && `kl-alert--shadow-${shadow}`,
    !!title && 'has-title',
    withClose && 'has-close',
    className,
  );
  const role = severity === 'danger' ? 'alert' : 'status';

  if (band) {
    return (
      <div className={classes} data-color={severity} role={role}>
        <div className="kl-alert-band">
          {finalIcon && <Icon icon={finalIcon} className="kl-alert-icon" />}
          <span className="kl-alert-title">{title}</span>
          {xButton}
        </div>
        <div className="kl-alert-body">
          {text}
          {actionsBlock}
        </div>
      </div>
    );
  }

  return (
    <div className={classes} data-color={severity} role={role}>
      <span className="kl-alert-msg">
        {media ? <span className="kl-alert-media">{media}</span> : finalIcon && <Icon icon={finalIcon} className="kl-alert-icon" />}
        <span className="kl-alert-content">
          {title && <span className="kl-alert-title">{title}</span>}
          {text}
          {belowActions && actionsBlock}
        </span>
      </span>
      {!belowActions && actionsBlock}
      {xButton}
    </div>
  );
}
