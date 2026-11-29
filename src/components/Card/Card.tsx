import { useEffect, useId, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Card.css';
import { useMessages } from '../../i18n/context';

/** Same colors as `Alert`/`Badge`. */
export type CardColor = Severity | 'primary' | 'accent';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick' | 'title'> {
  /** Cover that bleeds to the edge (image, map…). */
  media?: ReactNode;
  /**
   * Where the media goes: `top` (default) · `base` · `left`/`right` (horizontal card) · `background` (text
   * over the image, with a dark overlay).
   */
  mediaPosition?: 'top' | 'base' | 'left' | 'right' | 'background';
  /** Header title (with a line below). */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Content to the right of the title (buttons, badge). */
  tools?: ReactNode;
  /** Button in the header to collapse/expand the body. */
  collapsible?: boolean;
  /** Starts collapsed (with `collapsible`). */
  defaultCollapsed?: boolean;
  /** Close button in the header: the card leaves the screen. */
  dismissible?: boolean;
  onClose?: () => void;
  /** Button that opens the card full screen (Esc goes back). */
  fullScreen?: boolean;
  /** Floating actions in the top right corner (appear on hover). */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Background in the color (light/dark text depending on contrast). */
  color?: CardColor;
  /** Border in the color, normal background. */
  border?: CardColor;
  align?: 'left' | 'center' | 'right';
  /** Body with no inner padding (lists, tables, full image). */
  noBodyPadding?: boolean;
  /**
   * Read panel that COVERS the card on hover or focus (e.g. a few lines of `<Details>`). A quick enrichment,
   * it doesn't replace the record sheet.
   */
  details?: ReactNode;
  /** Makes the whole card clickable (role=button + Enter/Space). */
  onClick?: () => void;
  children?: ReactNode;
}

export function Card({
  media,
  mediaPosition: mediaPosition = 'top',
  title,
  subtitle,
  tools,
  collapsible: collapsible = false,
  defaultCollapsed: initialCollapsed = false,
  dismissible: dismissible = false,
  onClose,
  fullScreen: fullScreen = false,
  actions,
  footer,
  color,
  border,
  align,
  noBodyPadding: bodyInPadding = false,
  details,
  onClick,
  children,
  className,
  ...rest
}: CardProps) {
  const t = useMessages();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [closed, setClosed] = useState(false);
  const [full, setFull] = useState(false);
  const bodyId = useId();

  // full screen: Esc goes back and the page behind doesn't scroll
  useEffect(() => {
    if (!full) return;
    const h = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setFull(false);
    document.addEventListener('keydown', h);
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', h);
      document.body.style.overflow = before;
    };
  }, [full]);

  if (closed) return null;

  const interactive = !!onClick;
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  };

  const withTools = collapsible || dismissible || fullScreen || !!tools;
  const header = (title || subtitle || withTools) && (
    <div className="kl-card-head">
      <div className="kl-card-titles">
        {title && <div className="kl-card-title">{title}</div>}
        {subtitle && <div className="kl-card-subtitle">{subtitle}</div>}
      </div>
      {withTools && (
        <div className="kl-card-tools" onClick={(e) => e.stopPropagation()}>
          {tools}
          {collapsible && (
            <button type="button" className="kl-card-tool" aria-expanded={!collapsed} aria-controls={bodyId} aria-label={collapsed ? t.common.expand : t.common.collapse} title={collapsed ? t.common.expand : t.common.collapse} onClick={() => setCollapsed((x) => !x)}>
              <Icon icon={collapsed ? 'chevron-down' : 'chevron-up'} />
            </button>
          )}
          {fullScreen && (
            <button type="button" className="kl-card-tool" aria-pressed={full} aria-label={full ? t.card.exitFullScreen : t.card.fullScreen} title={full ? t.card.exitFullScreen : t.card.fullScreen} onClick={() => setFull((x) => !x)}>
              <Icon icon={full ? 'minimize' : 'maximize'} />
            </button>
          )}
          {dismissible && (
            <button
              type="button"
              className="kl-card-tool"
              aria-label={t.common.close}
              title={t.common.close}
              onClick={() => {
                onClose?.();
                setClosed(true);
              }}
            >
              <Icon icon="x" />
            </button>
          )}
        </div>
      )}
    </div>
  );

  const background = mediaPosition === 'background';
  const horizontal = mediaPosition === 'left' || mediaPosition === 'right';
  const content = (
    <>
      {header}
      <div id={bodyId} className={cx('kl-card-body', bodyInPadding && 'kl-card-body--no-spacing')} hidden={collapsed}>
        {children}
      </div>
      {footer && !collapsed && <div className="kl-card-footer">{footer}</div>}
    </>
  );

  return (
    <div
      className={cx(
        'kl-card',
        interactive && 'kl-card--interactive',
        !!media && `kl-card--media-${mediaPosition}`,
        color && 'kl-card--color',
        border && 'kl-card--border',
        align && align !== 'left' && `kl-card--${align}`,
        full && 'kl-card--full',
        className,
      )}
      data-color={color ?? border}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={interactive ? onKeyDown : undefined}
      {...rest}
    >
      {actions && (
        <div className="kl-card-actions" onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}
      {media && mediaPosition !== 'base' && mediaPosition !== 'right' && <div className="kl-card-media">{media}</div>}
      {horizontal || background ? <div className="kl-card-content">{content}</div> : content}
      {media && (mediaPosition === 'base' || mediaPosition === 'right') && <div className="kl-card-media">{media}</div>}
      {details && (
        <div className="kl-card-details" tabIndex={0} role="group" aria-label={t.common.details}>
          {details}
        </div>
      )}
    </div>
  );
}

/** Cards joined side by side, with the same height (becomes a column on narrow screens). */
export function CardGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('kl-group-cards', className)}>{children}</div>;
}
