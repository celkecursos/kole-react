import { createContext, useContext, useEffect, useId, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { entityTitle, type Entity, type Mode } from '../../utils/entity';
import { Button } from '../Button/Button';
import { Breadcrumb, type BreadcrumbItem } from '../Breadcrumb/Breadcrumb';
import { RevealFieldsCtx } from '../Field/Field';
import { Dialog, type DialogSize } from '../Dialog/Dialog';
import '../PageHeader/PageHeader.css';
import './Form.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { pluralize } from '../../i18n/languages';

interface CtxForm {
  layout: 'page' | 'modal';
}

const FormCtx = createContext<CtxForm>({ layout: 'page' });

/** Side menu item: each one leads to a form of the same record. */
export interface FormMenuItem {
  id: string;
  label: string;
  icon?: IconProp;
  /** With `href` the item becomes a link (e.g. `#/pedidos/new/items`). */
  href?: string;
  /** Pending-items chip next to the label. */
  pendingCount?: number;
  disabled?: boolean;
}

export interface FormProps {
  /** `page` = full screen with an optional side menu · `modal` = inside a dialog. */
  layout?: 'page' | 'modal';
  /**
   * Header title. With `entity`, it can be omitted: it becomes "Cadastrar/Editar/Visualizar <entidade>"
   * according to `mode`.
   */
  title?: string;
  /** The record's entity (`'veículo'` or `{ name, new: 'Firmar contrato' }`). */
  entity?: string | Entity;
  /** The record's phase on screen (default: `new`). In `readOnly`, Save disappears. */
  mode?: Mode;
  /**
   * Page: breadcrumb below the title. `true` = automatic path from the menu; a list = automatic + these steps
   * at the end.
   */
  breadcrumb?: boolean | BreadcrumbItem[];
  /** Record identification (e.g. "Protocolo 2026/0012"). */
  brand?: string;
  icon?: IconProp;
  /** Modal: controls whether it's open. */
  open?: boolean;
  size?: DialogSize;
  onSave?: () => void;
  onCancel?: () => void;
  saving?: boolean;
  /** How many fields still need fixing — shown in the footer. */
  pendingCount?: number;
  /** Page: side menu with the registration's forms. */
  menu?: FormMenuItem[];
  /** Title of the menu card (default: "Formulários"). */
  menuTitle?: string;
  /** `id` of the menu item that corresponds to this form. */
  activeMenu?: string;
  /** Click on a menu item; on an item with `href`, call `preventDefault` to navigate on your own. */
  onMenuSelect?: (id: string, event: MouseEvent) => void;
  /** Extra buttons in the footer, before Cancel/Save. */
  actions?: ReactNode;
  /** Cancel + Save in the footer (default: yes). */
  defaultActions?: boolean;
  /**
   * Page: where the buttons go. `section` (default) = card right below the sections · `fixed` = bar pinned to
   * the bottom of the screen.
   */
  actionsPosition?: 'section' | 'fixed';
  saveLabel?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Record form. Group the fields in `<FormSection>`; the column grid,
 * the side menu and the footer with Save/Cancel come ready.
 */
export function Form({
  layout: layout = 'page',
  title: titleProp,
  entity,
  mode: mode = 'create',
  breadcrumb,
  brand: identity,
  icon,
  open: open = true,
  size: size = 'large',
  onSave,
  onCancel,
  saving: saving = false,
  pendingCount: pending,
  menu,
  menuTitle: menuTitleProp,
  activeMenu,
  onMenuSelect,
  actions,
  defaultActions: defaultActions = true,
  actionsPosition: actionsPosition = 'section',
  saveLabel: saveLabelProp,
  children,
  className,
}: FormProps) {
  const t = useMessages();
  const language = useLanguage();
  const menuTitle = menuTitleProp ?? t.form.forms;
  const saveLabel = saveLabelProp ?? t.common.save;
  const formId = `kl-form-${useId().replace(/:/g, '')}`;
  const title = titleProp ?? (entity ? entityTitle(entity, mode) : '');
  const read = mode === 'view';
  // each submit reveals the issues of every field; reopening resets
  const [attempts, setAttempts] = useState(0);
  useEffect(() => {
    if (open) setAttempts(0);
  }, [open]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAttempts((n) => n + 1);
    if (!saving) onSave?.();
  };

  const footerNode = (
    <div className="kl-form-footer">
      {pending !== undefined && (
        <span className={cx('kl-form-pending', pending ? 'is-warning' : 'is-success')} role="status">
          <Icon icon={pending ? 'circle-alert' : 'circle-check'} />
          {pending ? pluralize(language, pending, t.form.pendingCount) : t.form.ready}
        </span>
      )}
      <span className="kl-form-footer-spacer" />
      {actions}
      {defaultActions && (
        <>
          <Button label={read ? t.common.close : t.common.cancel} severity="secondary" disabled={saving} onClick={onCancel} />
          {!read && <Button type="submit" form={formId} label={saveLabel} icon="save" loading={saving} />}
        </>
      )}
    </div>
  );

  const body = (
    <form id={formId} className="kl-form-sections" onSubmit={onSubmit} noValidate>
      <RevealFieldsCtx.Provider value={attempts}>
        {read ? (
          <fieldset className="kl-form-read" disabled>
            {children}
          </fieldset>
        ) : (
          children
        )}
      </RevealFieldsCtx.Provider>
    </form>
  );

  const ctx: CtxForm = { layout };

  if (layout === 'modal') {
    return (
      <FormCtx.Provider value={ctx}>
        <Dialog
          open={open}
          onClose={() => onCancel?.()}
          title={title}
          subtitle={identity}
          icon={icon}
          size={size}
          dismissible={!saving}
          footer={defaultActions || actions ? footerNode : undefined}
          className={className}
        >
          {body}
        </Dialog>
      </FormCtx.Provider>
    );
  }

  if (!open) return null;
  const withMenu = !!menu?.length;
  const hasActions = defaultActions || !!actions;

  return (
    <FormCtx.Provider value={ctx}>
      <div className={cx('kl-form-page', className)}>
        {/* same card as PageHeader (listing pages), so every page opens with the same header */}
        <div className="kl-form-head">
          <header className="kl-header">
            <div className="kl-header-top">
              {onCancel && (
                <button type="button" className="kl-back" aria-label={t.common.back} title={t.common.back} onClick={onCancel}>
                  <Icon icon="arrow-left" />
                </button>
              )}
              {icon && (
                <span className="kl-header-tile">
                  <Icon icon={icon} />
                </span>
              )}
              <div className="kl-header-titles">
                <div className="kl-form-titles">
                  <h1 className="kl-header-title">{title}</h1>
                  {identity && <span className="kl-form-ident">{identity}</span>}
                </div>
                {breadcrumb && <Breadcrumb extras={Array.isArray(breadcrumb) ? breadcrumb : undefined} className="kl-header-breadcrumb" />}
              </div>
            </div>
          </header>
        </div>

        <div className={cx('kl-form-body', !withMenu && 'no-menu')}>
          {withMenu && (
            <aside className="kl-form-menu">
              <div className="kl-form-menu-head">
                <h3 className="kl-form-menu-title">{menuTitle}</h3>
              </div>
              <nav className="kl-form-menu-nav" aria-label={menuTitle}>
                {menu.map((item) => {
                  const on = item.id === activeMenu;
                  const content = (
                    <>
                      <Icon icon={item.icon} />
                      <span className="kl-form-menu-label">{item.label}</span>
                      {!!item.pendingCount && <span className="kl-form-pending-chip">{item.pendingCount}</span>}
                    </>
                  );
                  const props = {
                    className: cx('kl-form-menu-item', on && 'is-on'),
                    'aria-current': on ? ('page' as const) : undefined,
                    onClick: (e: MouseEvent) => onMenuSelect?.(item.id, e),
                  };
                  return item.href && !item.disabled ? (
                    <a key={item.id} href={item.href} {...props}>
                      {content}
                    </a>
                  ) : (
                    <button key={item.id} type="button" disabled={item.disabled} {...props}>
                      {content}
                    </button>
                  );
                })}
              </nav>
            </aside>
          )}
          <div className="kl-form-col">
            {body}
            {hasActions && actionsPosition === 'section' && <div className="kl-form-section kl-form-actions">{footerNode}</div>}
          </div>
        </div>

        {hasActions && actionsPosition === 'fixed' && (
          <footer className="kl-form-foot">
            <div className="kl-form-foot-col">{footerNode}</div>
          </footer>
        )}
      </div>
    </FormCtx.Provider>
  );
}

export interface FormSectionProps {
  legend: string;
  icon?: IconProp;
  /** Buttons in the section header. */
  actions?: ReactNode;
  /** Grid columns (default: 4 on a page, 3 in a modal). */
  columns?: number;
  children: ReactNode;
  className?: string;
}

/**
 * Form section: card with a title and a grid of fields.
 * Widths: `className="kl-col-2"`, `kl-col-3` or `kl-col-full` on the field.
 */
export function FormSection({ legend: legendNode, icon, actions, columns, children, className }: FormSectionProps) {
  const { layout } = useContext(FormCtx);
  const id = `kl-section-${useId().replace(/:/g, '')}`;

  const style = columns ? ({ '--kl-colunas': columns } as CSSProperties) : undefined;
  const grid = (
    <div className={cx('kl-form-section-grid', !!columns && 'has-columns')} style={style}>
      {children}
    </div>
  );

  if (layout === 'modal') {
    return (
      <fieldset id={id} className={cx('kl-form-section kl-form-section--modal', !!actions && 'has-actions', className)}>
        <legend className="kl-form-section-legend-up">
          <Icon icon={icon} />
          {legendNode}
        </legend>
        {actions && <div className="kl-form-section-actions kl-form-section-actions--border">{actions}</div>}
        {grid}
      </fieldset>
    );
  }

  return (
    <section id={id} className={cx('kl-form-section kl-form-section--page', className)} aria-labelledby={`${id}-t`}>
      <div className="kl-form-section-legend">
        <Icon icon={icon} />
        <span className="kl-form-section-legend-text" id={`${id}-t`}>
          {legendNode}
        </span>
        {actions && <span className="kl-form-section-actions">{actions}</span>}
      </div>
      {grid}
    </section>
  );
}
