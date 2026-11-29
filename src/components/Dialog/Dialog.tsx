import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Overlay } from './Overlay';
import './Dialog.css';
import { useMessages } from '../../i18n/context';

export type DialogSize = 'small' | 'medium' | 'large' | 'xlarge' | 'full';

/** Entrance effect of the centered dialog. */
export type DialogAnimation =
  | 'default'
  | 'scale'
  | 'slide-right'
  | 'slide-up'
  | 'newspaper'
  | 'fall'
  | 'rotate-horizontal'
  | 'rotate-vertical'
  | 'super-scale'
  | 'licensePlate'
  | 'flip-up'
  | 'rotate-left';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: IconProp;
  size?: DialogSize;
  /** Full screen only below this width (`sm` 36rem · `md` 48rem · `lg` 64rem · `xl` 75rem · `xxl` 87.5rem). */
  fullScreenBelow?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  /**
   * `central` (default) · `aside` = panel docked to the right, full height (drawer). In lateral, `full` falls
   * back to `large`.
   */
  appearance?: 'central' | 'side';
  /** Where the central dialog sits: `center` (default) or `top`. */
  position?: 'center' | 'top';
  /**
   * Long content: `body` (default) scrolls only the middle, with fixed header and footer · `page` lets the
   * dialog grow and scrolls the whole overlay.
   */
  scroll?: 'body' | 'page';
  animation?: DialogAnimation;
  /** `dark` = header in the brand color. */
  tone?: 'light' | 'dark';
  /** Esc / outside click close it (default: yes). */
  dismissible?: boolean;
  /** Footer buttons. */
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  icon,
  size: size = 'medium',
  fullScreenBelow,
  appearance: appearance = 'central',
  position: position = 'center',
  scroll: scroll = 'body',
  animation: animation = 'default',
  tone: tone = 'light',
  dismissible: dismissible = true,
  footer,
  children,
  className,
}: DialogProps) {
  const t = useMessages();
  const titleId = useId();
  if (!open) return null;
  const side = appearance === 'side';
  return (
    <Overlay
      onDismiss={onClose}
      dismissible={dismissible}
      labelId={titleId}
      maskClass={cx(
        side && 'kl-overlay--side',
        !side && position === 'top' && 'kl-overlay--top',
        !side && scroll === 'page' && 'kl-overlay--scroll',
        fullScreenBelow && `kl-overlay--full-${fullScreenBelow}`,
      )}
      className={cx(
        'kl-dialog',
        `kl-dialog--${side && size === 'full' ? 'large' : size}`,
        side && 'kl-dialog--side',
        !side && scroll === 'page' && 'kl-dialog--scroll-page',
        !side && animation !== 'default' && `kl-dialog--anim-${animation}`,
        fullScreenBelow && `kl-dialog--full-${fullScreenBelow}`,
        tone === 'dark' && 'kl-dialog--dark',
        className,
      )}
    >
      <div className="kl-dialog-head">
        {icon && (
          <span className="kl-dialog-icon">
            <Icon icon={icon} />
          </span>
        )}
        <div className="kl-dialog-titles">
          <span className="kl-dialog-title" id={titleId}>
            {title}
          </span>
          {subtitle && <span className="kl-dialog-sub">{subtitle}</span>}
        </div>
        <button type="button" className="kl-dialog-close" aria-label={t.common.close} title={t.common.close} onClick={onClose}>
          <Icon icon="x" />
        </button>
      </div>
      <div className="kl-dialog-body">{children}</div>
      {footer && <div className="kl-dialog-footer">{footer}</div>}
    </Overlay>
  );
}
