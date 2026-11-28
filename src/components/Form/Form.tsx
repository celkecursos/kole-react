import { createContext, useContext, useEffect, useId, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { entityTitle, type Entity, type Mode } from '../../utils/entity';
import { Button } from '../Button/Button';
import { Breadcrumb, type BreadcrumbItem } from '../Breadcrumb/Breadcrumb';
import { RevealFieldsCtx } from '../Field/Field';
import { Dialog, type DialogSize } from '../Dialog/Dialog';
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
  onMenuSelect?: (id: string, evento: MouseEvent) => void;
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
  layout: arranjo = 'page',
  title: tituloProp,
  entity: entidade,
  mode: modo = 'create',
  breadcrumb: trilha,
  brand: identidade,
  icon: icone,
  open: aberto = true,
  size: tamanho = 'large',
  onSave: aoSalvar,
  onCancel: aoCancelar,
  saving: salvando = false,
  pendingCount: pendencias,
  menu,
  menuTitle: menuTituloProp,
  activeMenu: menuAtivo,
  onMenuSelect: aoEscolherMenu,
  actions: acoes,
  defaultActions: acoesPadrao = true,
  actionsPosition: posicaoAcoes = 'section',
  saveLabel: rotuloSalvarProp,
  children,
  className,
}: FormProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const menuTitulo = menuTituloProp ?? t.form.formularios;
  const rotuloSalvar = rotuloSalvarProp ?? t.comum.salvar;
  const formId = `kl-form-${useId().replace(/:/g, '')}`;
  const titulo = tituloProp ?? (entidade ? entityTitle(entidade, modo) : '');
  const leitura = modo === 'view';
  // each submit reveals the issues of every field; reopening resets
  const [tentativas, setTentativas] = useState(0);
  useEffect(() => {
    if (aberto) setTentativas(0);
  }, [aberto]);

  const aoSubmeter = (e: FormEvent) => {
    e.preventDefault();
    setTentativas((n) => n + 1);
    if (!salvando) aoSalvar?.();
  };

  const rodape = (
    <div className="kl-form-footer">
      {pendencias !== undefined && (
        <span className={cx('kl-form-pending', pendencias ? 'is-warn' : 'is-ok')} role="status">
          <Icon icon={pendencias ? 'circle-alert' : 'circle-check'} />
          {pendencias ? pluralize(idioma, pendencias, t.form.pendencias) : t.form.pronto}
        </span>
      )}
      <span className="kl-form-footer-spacer" />
      {acoes}
      {acoesPadrao && (
        <>
          <Button label={leitura ? t.comum.fechar : t.comum.cancelar} severity="secondary" disabled={salvando} onClick={aoCancelar} />
          {!leitura && <Button type="submit" form={formId} label={rotuloSalvar} icon="save" loading={salvando} />}
        </>
      )}
    </div>
  );

  const corpo = (
    <form id={formId} className="kl-form-sections" onSubmit={aoSubmeter} noValidate>
      <RevealFieldsCtx.Provider value={tentativas}>
        {leitura ? (
          <fieldset className="kl-form-read" disabled>
            {children}
          </fieldset>
        ) : (
          children
        )}
      </RevealFieldsCtx.Provider>
    </form>
  );

  const ctx: CtxForm = { layout: arranjo };

  if (arranjo === 'modal') {
    return (
      <FormCtx.Provider value={ctx}>
        <Dialog
          open={aberto}
          onClose={() => aoCancelar?.()}
          title={titulo}
          subtitle={identidade}
          icon={icone}
          size={tamanho}
          dismissible={!salvando}
          footer={acoesPadrao || acoes ? rodape : undefined}
          className={className}
        >
          {corpo}
        </Dialog>
      </FormCtx.Provider>
    );
  }

  if (!aberto) return null;
  const comMenu = !!menu?.length;
  const temAcoes = acoesPadrao || !!acoes;

  return (
    <FormCtx.Provider value={ctx}>
      <div className={cx('kl-form-page', className)}>
        <header className="kl-form-head">
          {aoCancelar && (
            <button type="button" className="kl-back" aria-label={t.comum.voltar} title={t.comum.voltar} onClick={aoCancelar}>
              <Icon icon="arrow-left" />
            </button>
          )}
          {icone && (
            <span className="kl-form-head-icon">
              <Icon icon={icone} />
            </span>
          )}
          <div className="kl-form-titles-col">
            <div className="kl-form-titles">
              <h2 className="kl-form-title">{titulo}</h2>
              {identidade && <span className="kl-form-ident">{identidade}</span>}
            </div>
            {trilha && <Breadcrumb extras={Array.isArray(trilha) ? trilha : undefined} className="kl-form-breadcrumb" />}
          </div>
        </header>

        <div className={cx('kl-form-body', !comMenu && 'sem-menu')}>
          {comMenu && (
            <aside className="kl-form-menu">
              <div className="kl-form-menu-head">
                <h3 className="kl-form-menu-title">{menuTitulo}</h3>
              </div>
              <nav className="kl-form-menu-nav" aria-label={menuTitulo}>
                {menu.map((item) => {
                  const on = item.id === menuAtivo;
                  const conteudo = (
                    <>
                      <Icon icon={item.icon} />
                      <span className="kl-form-menu-label">{item.label}</span>
                      {!!item.pendingCount && <span className="kl-form-pending-chip">{item.pendingCount}</span>}
                    </>
                  );
                  const props = {
                    className: cx('kl-form-menu-item', on && 'is-on'),
                    'aria-current': on ? ('page' as const) : undefined,
                    onClick: (e: MouseEvent) => aoEscolherMenu?.(item.id, e),
                  };
                  return item.href && !item.disabled ? (
                    <a key={item.id} href={item.href} {...props}>
                      {conteudo}
                    </a>
                  ) : (
                    <button key={item.id} type="button" disabled={item.disabled} {...props}>
                      {conteudo}
                    </button>
                  );
                })}
              </nav>
            </aside>
          )}
          <div className="kl-form-col">
            {corpo}
            {temAcoes && posicaoAcoes === 'section' && <div className="kl-form-section kl-form-actions">{rodape}</div>}
          </div>
        </div>

        {temAcoes && posicaoAcoes === 'fixed' && (
          <footer className="kl-form-foot">
            <div className="kl-form-foot-col">{rodape}</div>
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
export function FormSection({ legend: legenda, icon: icone, actions: acoes, columns: colunas, children, className }: FormSectionProps) {
  const { layout: arranjo } = useContext(FormCtx);
  const id = `kl-section-${useId().replace(/:/g, '')}`;

  const estilo = colunas ? ({ '--kl-colunas': colunas } as CSSProperties) : undefined;
  const grade = (
    <div className={cx('kl-form-section-grid', !!colunas && 'tem-colunas')} style={estilo}>
      {children}
    </div>
  );

  if (arranjo === 'modal') {
    return (
      <fieldset id={id} className={cx('kl-form-section kl-form-section--modal', !!acoes && 'tem-acoes', className)}>
        <legend className="kl-form-section-legend-up">
          <Icon icon={icone} />
          {legenda}
        </legend>
        {acoes && <div className="kl-form-section-actions kl-form-section-actions--border">{acoes}</div>}
        {grade}
      </fieldset>
    );
  }

  return (
    <section id={id} className={cx('kl-form-section kl-form-section--page', className)} aria-labelledby={`${id}-t`}>
      <div className="kl-form-section-legend">
        <Icon icon={icone} />
        <span className="kl-form-section-legend-text" id={`${id}-t`}>
          {legenda}
        </span>
        {acoes && <span className="kl-form-section-actions">{acoes}</span>}
      </div>
      {grade}
    </section>
  );
}
