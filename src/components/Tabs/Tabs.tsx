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
  /** Número de pendências (chip âmbar na aba). */
  pendingCount?: number;
  /** Selo livre depois do rótulo (ex.: `<Badge>`). */
  badge?: ReactNode;
  /** Abas vizinhas com o mesmo grupo viram uma aba com menu suspenso. */
  group?: string;
  children?: ReactNode;
}

/** Painel de uma aba. Só funciona dentro de `<Tabs>`. */
export function Tab(_props: TabProps): null {
  return null;
}

/**
 * `underline` (padrão) · `classic` = aba com borda colada no painel ·
 * `pills` = ativa sólida · `soft` = ativa em fundo claro · `outline` =
 * todas com borda, ativa sólida · `segmented` = trilho cinza com a ativa
 * destacada · `steps` = círculos numerados · `card` = ativa e painel na
 * mesma cor · `blocks` = caixas com ícone em cima e seta para o painel.
 */
export type TabsVariant = 'underline' | 'classic' | 'pills' | 'soft' | 'outline' | 'segmented' | 'steps' | 'card' | 'blocks';

/** `fill` = abas crescem conforme o rótulo · `justified` = todas da mesma largura. */
export type TabsAlign = 'start' | 'center' | 'end' | 'fill' | 'justified';

export interface TabsProps {
  /** Aba ativa (controlado). Sem ele, começa na primeira. */
  active?: string;
  onChange?: (valor: string) => void;
  /** Nome acessível da lista de abas. */
  label?: string;
  variant?: TabsVariant;
  /** Padrão: `fill` no sublinhado, `start` nas demais. */
  align?: TabsAlign;
  /** `responsive` = empilha as abas abaixo de 36rem. */
  orientation?: 'horizontal' | 'vertical' | 'responsive';
  /** Ícone acima do rótulo. */
  iconOnTop?: boolean;
  /** `box` = painel com borda e respiro. */
  panel?: 'custom' | 'box';
  /** `base` = abas abaixo do painel (rodapé). */
  barPosition?: 'top' | 'base';
  /** Título à esquerda, na mesma linha das abas. */
  header?: ReactNode;
  /** Modo página: cabeçalho com Voltar + título acima das abas. */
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

  // abas vizinhas do mesmo grupo viram uma entrada só (aba com menu)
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
