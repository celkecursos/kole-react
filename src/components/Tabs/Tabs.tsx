import { Children, isValidElement, useId, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';
import './Tabs.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { pluralize } from '../../i18n/languages';

export interface TabProps {
  value: string;
  label: string;
  icon?: IconProp;
  disabled?: boolean;
  /** Number of pending items (amber chip on the tab). */
  pendingCount?: number;
  /** Free badge after the label (e.g. `<Badge>`). */
  badge?: ReactNode;
  /** Neighboring tabs in the same group become one tab with a dropdown menu. */
  group?: string;
  children?: ReactNode;
}

/** Panel of a tab. Only works inside `<Tabs>`. */
export function Tab(_props: TabProps): null {
  return null;
}

/**
 * `underline` (default) · `classic` = bordered tab attached to the panel ·
 * `pills` = solid active tab · `soft` = active tab on a light background · `outline` =
 * all bordered, solid active tab · `segmented` = gray track with the active tab
 * highlighted · `steps` = numbered circles · `card` = active tab and panel in the
 * same color · `blocks` = boxes with an icon on top and an arrow to the panel.
 */
export type TabsVariant = 'underline' | 'classic' | 'pills' | 'soft' | 'outline' | 'segmented' | 'steps' | 'card' | 'blocks';

/** `fill` = tabs grow with their label · `justified` = all the same width. */
export type TabsAlign = 'start' | 'center' | 'end' | 'fill' | 'justified';

export interface TabsProps {
  /** Active tab (controlled). Without it, starts on the first. */
  active?: string;
  onChange?: (valor: string) => void;
  /** Accessible name of the tab list. */
  label?: string;
  variant?: TabsVariant;
  /** Default: `fill` for underline, `start` for the others. */
  align?: TabsAlign;
  /** `responsive` = stacks the tabs below 36rem. */
  orientation?: 'horizontal' | 'vertical' | 'responsive';
  /** Icon above the label. */
  iconOnTop?: boolean;
  /** `box` = panel with border and padding. */
  panel?: 'custom' | 'box';
  /** `base` = tabs below the panel (footer). */
  barPosition?: 'top' | 'base';
  /** Title on the left, on the same line as the tabs. */
  header?: ReactNode;
  /** Page mode: header with Back + title above the tabs. */
  title?: string;
  brand?: string;
  onBack?: () => void;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

type Entrada = { aba: ReactElement<TabProps>; i: number } | { group: string; tabs: Array<ReactElement<TabProps>> };

export function Tabs({
  active: ativa,
  onChange: aoMudar,
  label: rotulo,
  variant: variante = 'underline',
  align: alinhamento,
  orientation: orientacao = 'horizontal',
  iconOnTop: iconeAcima = false,
  panel: painel = 'custom',
  barPosition: posicaoBarra = 'top',
  header: cabecalho,
  title: titulo,
  brand: identidade,
  onBack: aoVoltar,
  actions: acoes,
  children,
  className,
}: TabsProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const base = useId().replace(/:/g, '');
  const barra = useRef<HTMLDivElement>(null);
  const abas = Children.toArray(children).filter(
    (c): c is ReactElement<TabProps> => isValidElement(c) && c.type === Tab,
  );
  const [interna, setInterna] = useState(abas[0]?.props.value);
  const atual = ativa ?? interna;
  const pagina = !!titulo;
  const vertical = orientacao === 'vertical';
  const alinha = alinhamento ?? (variante === 'underline' ? 'fill' : 'start');

  const selecionar = (v: string) => {
    setInterna(v);
    aoMudar?.(v);
  };

  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>) => {
    const lista = Array.from(barra.current?.querySelectorAll<HTMLButtonElement>('.kl-tabs-tab') ?? []);
    const n = lista.length;
    const i = lista.indexOf(e.currentTarget);
    let j = -1;
    if (e.key === (vertical ? 'ArrowDown' : 'ArrowRight')) j = (i + 1) % n;
    else if (e.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) j = (i - 1 + n) % n;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = n - 1;
    if (j < 0) return;
    e.preventDefault();
    lista[j]?.focus();
  };

  // neighboring tabs of the same group become a single entry (tab with a menu)
  const entradas: Entrada[] = [];
  abas.forEach((aba, i) => {
    const g = aba.props.group;
    const ultima = entradas[entradas.length - 1];
    if (g && ultima && 'group' in ultima && ultima.group === g) ultima.tabs.push(aba);
    else if (g) entradas.push({ group: g, tabs: [aba] });
    else entradas.push({ aba, i });
  });

  const temPainel = (p: TabProps) => p.children !== undefined && p.children !== null && p.children !== false;

  const conteudoTab = (p: TabProps, i: number) => (
    <>
      {variante === 'steps' && <span className="kl-tabs-num">{i + 1}</span>}
      {p.icon && (
        <span className="kl-tabs-icon">
          <Icon icon={p.icon} />
        </span>
      )}
      <span className="kl-tabs-label">{p.label}</span>
      {p.badge}
      {!!p.pendingCount && (
        <span className="kl-tabs-pending">
          {p.pendingCount}
          <span className="kl-sr"> {pluralize(idioma, p.pendingCount, t.abas.pendencias)}</span>
        </span>
      )}
    </>
  );

  const lista = (
    <div
      className="kl-tabs-bar"
      role="tablist"
      aria-label={rotulo ?? titulo}
      aria-orientation={vertical ? 'vertical' : undefined}
      ref={barra}
    >
      {entradas.map((en) => {
        if ('group' in en) {
          const on = en.tabs.some((a) => a.props.value === atual);
          const escolhida = en.tabs.find((a) => a.props.value === atual);
          return (
            <DropdownMenu
              key={`grupo-${en.group}`}
              label={en.group}
              items={en.tabs.map((a) => ({
                id: a.props.value,
                label: a.props.label,
                icon: a.props.icon,
                disabled: a.props.disabled,
                active: a.props.value === atual,
              }))}
              onSelect={selecionar}
              className="kl-tabs-group"
              trigger={(props, aberto) => (
                <button
                  {...props}
                  type="button"
                  className={cx('kl-tabs-tab', on && 'is-on', aberto && 'is-aberto')}
                  onKeyDown={(e) => {
                    props.onKeyDown(e);
                    if (!e.defaultPrevented) aoTeclar(e);
                  }}
                >
                  <span className="kl-tabs-label">{escolhida ? `${en.group}: ${escolhida.props.label}` : en.group}</span>
                  <Icon icon="chevron-down" className="kl-tabs-arrow" />
                </button>
              )}
            />
          );
        }
        const p = en.aba.props;
        const on = p.value === atual;
        return (
          <button
            key={p.value}
            type="button"
            role="tab"
            id={`${base}-tab-${p.value}`}
            aria-controls={temPainel(p) ? `${base}-painel-${p.value}` : undefined}
            aria-selected={on}
            aria-disabled={p.disabled || undefined}
            tabIndex={on ? 0 : -1}
            className={cx('kl-tabs-tab', on && 'is-on', p.disabled && 'is-off')}
            onClick={() => !p.disabled && selecionar(p.value)}
            onKeyDown={aoTeclar}
          >
            {conteudoTab(p, en.i)}
          </button>
        );
      })}
    </div>
  );

  const paineis = abas.filter((a) => temPainel(a.props));

  return (
    <div
      className={cx(
        'kl-tabs',
        `kl-tabs--${variante}`,
        `kl-tabs--align-${alinha}`,
        orientacao !== 'horizontal' && `kl-tabs--${orientacao}`,
        iconeAcima && 'kl-tabs--icon-above',
        painel === 'box' && 'kl-tabs--panel-box',
        posicaoBarra === 'base' && 'kl-tabs--bar-base',
        pagina && 'kl-tabs--page',
        className,
      )}
    >
      {pagina ? (
        <div className="kl-tabs-band">
          <header className="kl-tabs-head">
            {aoVoltar && (
              <button type="button" className="kl-back" aria-label={t.comum.voltar} title={t.comum.voltar} onClick={aoVoltar}>
                <Icon icon="arrow-left" />
              </button>
            )}
            <div className="kl-tabs-titles">
              <h2 className="kl-tabs-title">{titulo}</h2>
              {identidade && <span className="kl-tabs-ident">{identidade}</span>}
            </div>
            {acoes && <div className="kl-tabs-actions">{acoes}</div>}
          </header>
          {lista}
        </div>
      ) : cabecalho ? (
        <div className="kl-tabs-top">
          <div className="kl-tabs-header">{cabecalho}</div>
          {lista}
        </div>
      ) : (
        lista
      )}
      {paineis.length > 0 && (
        <div className="kl-tabs-panels">
          {paineis.map((a) => (
            <div
              key={a.props.value}
              role="tabpanel"
              id={`${base}-painel-${a.props.value}`}
              aria-labelledby={a.props.group ? undefined : `${base}-tab-${a.props.value}`}
              aria-label={a.props.group ? a.props.label : undefined}
              className="kl-tabs-panel"
              hidden={a.props.value !== atual}
            >
              {a.props.children}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
