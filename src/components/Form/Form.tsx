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

/** Item do menu lateral: cada um leva a um formulário do mesmo cadastro. */
export interface FormMenuItem {
  id: string;
  label: string;
  icon?: IconProp;
  /** Com `href` o item vira link (ex.: `#/pedidos/new/items`). */
  href?: string;
  /** Chip de pendências ao lado do rótulo. */
  pendingCount?: number;
  disabled?: boolean;
}

export interface FormProps {
  /** `page` = tela cheia com menu lateral opcional · `modal` = dentro de diálogo. */
  layout?: 'page' | 'modal';
  /**
   * Título do cabeçalho. Com `entity`, pode ser omitido: vira
   * "Cadastrar/Editar/Visualizar <entidade>" conforme o `mode`.
   */
  title?: string;
  /** Entidade do cadastro (`'veículo'` ou `{ name, new: 'Firmar contrato' }`). */
  entity?: string | Entity;
  /** Fase do registro na tela (padrão: `new`). Em `readOnly` some o Salvar. */
  mode?: Mode;
  /**
   * Página: trilha de navegação abaixo do título. `true` = caminho automático
   * do menu; lista = automático + estes passos no fim.
   */
  breadcrumb?: boolean | BreadcrumbItem[];
  /** Identificação do registro (ex.: "Protocolo 2026/0012"). */
  brand?: string;
  icon?: IconProp;
  /** Modal: controla a abertura. */
  open?: boolean;
  size?: DialogSize;
  onSave?: () => void;
  onCancel?: () => void;
  saving?: boolean;
  /** Quantos campos faltam corrigir — mostrado no rodapé. */
  pendingCount?: number;
  /** Página: menu lateral com os formulários do cadastro. */
  menu?: FormMenuItem[];
  /** Título do card do menu (padrão: "Formulários"). */
  menuTitle?: string;
  /** `id` do item do menu que corresponde a este formulário. */
  activeMenu?: string;
  /** Clique num item do menu; num item com `href`, chame `preventDefault` para navegar por conta própria. */
  onMenuSelect?: (id: string, evento: MouseEvent) => void;
  /** Botões extras no rodapé, antes de Cancelar/Salvar. */
  actions?: ReactNode;
  /** Cancelar + Salvar no rodapé (padrão: sim). */
  defaultActions?: boolean;
  /**
   * Página: onde ficam os botões. `section` (padrão) = card logo abaixo das
   * seções · `fixed` = barra presa ao pé da tela.
   */
  actionsPosition?: 'section' | 'fixed';
  saveLabel?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Formulário de cadastro. Agrupe os campos em `<FormSection>`; a grade de
 * colunas, o menu lateral e o rodapé com Salvar/Cancelar vêm prontos.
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
  // cada envio revela as pendências de todos os campos; reabrir zera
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
  /** Botões no cabeçalho da seção. */
  actions?: ReactNode;
  /** Colunas da grade (padrão: 4 na página, 3 no modal). */
  columns?: number;
  children: ReactNode;
  className?: string;
}

/**
 * Seção de formulário: card com título e grade de campos.
 * Larguras: `className="kl-col-2"`, `kl-col-3` ou `kl-col-full` no campo.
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
