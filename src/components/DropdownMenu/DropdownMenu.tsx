import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { useCliqueFora } from '../../utils/useClickOutside';
import { Button, type ButtonProps, type ButtonDefaults, type ButtonSeverity } from '../Button/Button';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import './DropdownMenu.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface DropdownMenuItem {
  /** Returned in `onSelect` (without an id, the label goes). */
  id?: string;
  /** `item` (default) · `title` = section header · `divider` · `text` = non-clickable line. */
  type?: 'item' | 'title' | 'divider' | 'text';
  label?: string;
  icon?: IconProp;
  /** Small text on the right (shortcut, count). */
  extra?: string;
  /** Becomes a link (`<a href>`) instead of a button. */
  href?: string;
  active?: boolean;
  disabled?: boolean;
  destructive?: boolean;
}

export type MenuDirection = 'bottom' | 'top' | 'right' | 'left';
export type MenuAlign = 'start' | 'center' | 'end';
/**
 * When the menu closes on its own: `always` (picking an item or clicking outside) ·
 * `inside` (only when picking an item) · `outside` (only when clicking outside) · `manual`
 * (only via its own button or Esc).
 */
export type MenuCloseOn = 'always' | 'inside' | 'outside' | 'manual';

/** Props a custom trigger (`trigger`) must spread on its button. */
export interface MenuTriggerProps {
  ref: RefObject<HTMLButtonElement | null>;
  'aria-haspopup': 'menu' | 'dialog';
  'aria-expanded': boolean;
  'aria-controls'?: string;
  disabled?: boolean;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

export interface DropdownMenuProps extends ButtonDefaults {
  label?: string;
  icon?: IconProp;
  /** Tooltip bubble — use it on icon-only triggers. */
  tooltip?: string;
  'aria-label'?: string;
  items?: DropdownMenuItem[];
  onSelect?: (id: string) => void;
  /** Free content in the panel (text, form). The function receives `close`. */
  children?: ReactNode | ((fechar: () => void) => ReactNode);
  /** Split button: main action + an arrow that opens the menu. */
  split?: boolean;
  onMainClick?: () => void;
  /** Where the panel opens; flips to the opposite side if it doesn't fit. */
  direction?: MenuDirection;
  align?: MenuAlign;
  /** Alignment from 64rem up (the previous one applies below that). */
  largeScreenAlign?: MenuAlign;
  closeOn?: MenuCloseOn;
  /** `[along, away]` in px (e.g. `[10, 20]`). */
  offset?: [number, number];
  /** In the split button, `parent` anchors the panel to the whole group instead of just the arrow. */
  reference?: 'trigger' | 'parent';
  /** Dark panel. */
  dark?: boolean;
  /** Color of the focused/active item (colored panel). */
  color?: ButtonSeverity;
  shadow?: ButtonProps['shadow'];
  /** Hides the trigger's arrow. */
  noArrow?: boolean;
  /** Minimum width of the panel (e.g. `'16rem'`). */
  menuWidth?: string;
  disabled?: boolean;
  /** Custom trigger in place of `Button` (e.g. a tab). Spread the props on the `<button>`. */
  trigger?: (props: MenuTriggerProps, aberto: boolean) => ReactNode;
  className?: string;
}

interface Pos {
  top: number;
  left: number;
  direction: MenuDirection;
}

const SETA: Record<MenuDirection, string> = {
  bottom: 'chevron-down',
  top: 'chevron-up',
  right: 'chevron-right',
  left: 'chevron-left',
};
const MARGEM = 8;
const SELETOR_ITEM = '[role="menuitem"]:not([aria-disabled="true"])';
const SELETOR_FOCAVEL = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function posicionar(r: DOMRect, w: number, h: number, direcao: MenuDirection, alinh: MenuAlign, [ao, afasta]: [number, number]): Pos {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 4 + afasta;
  let dir = direcao;
  // flips to the opposite side when it doesn't fit and fits on the other side
  if (dir === 'bottom' && r.bottom + gap + h > vh && r.top - gap - h >= 0) dir = 'top';
  else if (dir === 'top' && r.top - gap - h < 0 && r.bottom + gap + h <= vh) dir = 'bottom';
  else if (dir === 'right' && r.right + gap + w > vw && r.left - gap - w >= 0) dir = 'left';
  else if (dir === 'left' && r.left - gap - w < 0 && r.right + gap + w <= vw) dir = 'right';

  let top: number;
  let left: number;
  if (dir === 'bottom' || dir === 'top') {
    top = dir === 'bottom' ? r.bottom + gap : r.top - gap - h;
    left = alinh === 'start' ? r.left : alinh === 'end' ? r.right - w : r.left + r.width / 2 - w / 2;
    left += ao;
  } else {
    left = dir === 'right' ? r.right + gap : r.left - gap - w;
    top = alinh === 'end' ? r.bottom - h : alinh === 'center' ? r.top + r.height / 2 - h / 2 : r.top;
    top += ao;
  }
  // never leaves the window
  left = Math.max(MARGEM, Math.min(left, vw - w - MARGEM));
  top = Math.max(MARGEM, Math.min(top, vh - h - MARGEM));
  return { top, left, direction: dir };
}

/**
 * Dropdown menu: a button that opens a list of actions, or a free-form
 * panel (text, form). Split, in 4 directions, alignable, with
 * configurable closing and arrow navigation.
 */
export function DropdownMenu({
  label: rotulo,
  icon: icone,
  tooltip: dica,
  'aria-label': ariaLabel,
  items: itens,
  onSelect: aoEscolher,
  children,
  split: dividido = false,
  onMainClick: aoClicarPrincipal,
  direction: direcao = 'bottom',
  align: alinhamento = 'start',
  largeScreenAlign: alinhamentoTelaGrande,
  closeOn: fechamento = 'always',
  offset: deslocamento = [0, 0],
  reference: referencia = 'trigger',
  dark: escuro = false,
  color: cor,
  shadow: sombra,
  noArrow: semSeta = false,
  menuWidth: larguraMenu,
  disabled: desabilitado,
  trigger: gatilhoProprio,
  className,
  severity: severidade,
  appearance: aparencia,
  format: formato,
  size: tamanho,
}: DropdownMenuProps) {
  const t = useMessages();
  const id = useId();
  const raiz = useRef<HTMLSpanElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const [aberto, setAberto] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  // focus on open: first or last item (up arrow on the trigger)
  const focoInicial = useRef<'primeiro' | 'ultimo'>('primeiro');
  const ehMenu = !!itens?.length;
  const [ao, afasta] = deslocamento;

  const fechar = useCallback((devolverFoco = true) => {
    setAberto(false);
    if (devolverFoco) gatilho.current?.focus();
  }, []);

  const medir = useCallback(() => {
    const ancora = referencia === 'parent' ? raiz.current : gatilho.current;
    const el = painel.current;
    if (!ancora || !el) return;
    const grande = alinhamentoTelaGrande && window.matchMedia('(min-width: 64rem)').matches;
    setPos(posicionar(ancora.getBoundingClientRect(), el.offsetWidth, el.offsetHeight, direcao, grande ? alinhamentoTelaGrande : alinhamento, [ao, afasta]));
  }, [referencia, direcao, alinhamento, alinhamentoTelaGrande, ao, afasta]);

  useLayoutEffect(() => {
    if (!aberto) {
      setPos(null);
      return;
    }
    medir();
    window.addEventListener('scroll', medir, true);
    window.addEventListener('resize', medir);
    return () => {
      window.removeEventListener('scroll', medir, true);
      window.removeEventListener('resize', medir);
    };
  }, [aberto, medir]);

  // once positioned, moves focus into the panel
  const posicionado = !!pos;
  useEffect(() => {
    if (!posicionado || !painel.current) return;
    const lista = painel.current.querySelectorAll<HTMLElement>(ehMenu ? SELETOR_ITEM : SELETOR_FOCAVEL);
    const alvo = focoInicial.current === 'ultimo' ? lista[lista.length - 1] : lista[0];
    (alvo ?? painel.current).focus({ preventScroll: true });
  }, [posicionado, ehMenu]);

  useCliqueFora([raiz, painel], aberto && (fechamento === 'always' || fechamento === 'outside'), () => fechar(false));

  // Esc closes even with focus outside the panel (e.g. manual closing)
  useEffect(() => {
    if (!aberto) return;
    const esc = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && fechar();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [aberto, fechar]);

  const alternar = () => {
    focoInicial.current = 'primeiro';
    setAberto((a) => !a);
  };

  const teclaGatilho = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    focoInicial.current = e.key === 'ArrowUp' ? 'ultimo' : 'primeiro';
    setAberto(true);
  };

  const teclaPainel = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      fechar();
      return;
    }
    const el = painel.current;
    if (!el) return;
    if (e.key === 'Tab') {
      // leaving the panel with Tab closes it and returns focus to the page's normal order
      const focaveis = Array.from(el.querySelectorAll<HTMLElement>(ehMenu ? SELETOR_ITEM : SELETOR_FOCAVEL));
      const atual = document.activeElement;
      if (ehMenu || !focaveis.length || (e.shiftKey ? atual === focaveis[0] : atual === focaveis[focaveis.length - 1])) {
        if (e.shiftKey) e.preventDefault();
        fechar();
      }
      return;
    }
    if (!ehMenu) return;
    const lista = Array.from(el.querySelectorAll<HTMLElement>(SELETOR_ITEM));
    if (!lista.length) return;
    const i = lista.indexOf(document.activeElement as HTMLElement);
    let prox: number | null = null;
    if (e.key === 'ArrowDown') prox = (i + 1) % lista.length;
    else if (e.key === 'ArrowUp') prox = (i - 1 + lista.length) % lista.length;
    else if (e.key === 'Home') prox = 0;
    else if (e.key === 'End') prox = lista.length - 1;
    if (prox === null) return;
    e.preventDefault();
    lista[prox].focus();
  };

  const escolher = (item: DropdownMenuItem) => {
    if (item.disabled) return;
    aoEscolher?.(item.id ?? item.label ?? '');
    if (fechamento === 'always' || fechamento === 'inside') fechar();
  };

  const seta = !semSeta && <Icon icon={SETA[direcao]} className="kl-dropdown-arrow" />;
  const propsGatilho: MenuTriggerProps = {
    ref: gatilho,
    'aria-haspopup': ehMenu ? 'menu' : 'dialog',
    'aria-expanded': aberto,
    'aria-controls': aberto ? id : undefined,
    disabled: desabilitado,
    onClick: alternar,
    onKeyDown: teclaGatilho,
  };
  const padroes = { severity: severidade, appearance: aparencia, format: formato, size: tamanho, shadow: sombra };

  let botao: ReactNode;
  if (gatilhoProprio) {
    botao = gatilhoProprio(propsGatilho, aberto);
  } else if (dividido) {
    const botaoSeta = (
      <Button
        {...propsGatilho}
        className={cx('kl-dropdown-divider', aberto && 'is-aberto')}
        icon={SETA[direcao]}
        aria-label={ariaLabel ?? (rotulo ? interpolate(t.menu.maisOpcoesDe, { nome: rotulo }) : t.menu.maisOpcoes)}
      />
    );
    botao = (
      <ButtonGroup severity={severidade} appearance={aparencia} format={formato} size={tamanho} label={rotulo}>
        {direcao === 'left' && botaoSeta}
        <Button label={rotulo} icon={icone} shadow={sombra} disabled={desabilitado} onClick={aoClicarPrincipal} />
        {direcao !== 'left' && botaoSeta}
      </ButtonGroup>
    );
  } else {
    botao = (
      <Button {...propsGatilho} {...padroes} icon={icone} tooltip={dica} aria-label={ariaLabel ?? (!rotulo ? dica : undefined)} className={cx(aberto && 'is-aberto')}>
        {rotulo || seta ? (
          <>
            {direcao === 'left' && seta}
            {rotulo}
            {direcao !== 'left' && seta}
          </>
        ) : undefined}
      </Button>
    );
  }

  return (
    <span ref={raiz} className={cx('kl-dropdown', className)}>
      {botao}
      {aberto &&
        portal(
          <div
            ref={painel}
            id={id}
            role={ehMenu ? 'menu' : 'dialog'}
            aria-label={rotulo ?? ariaLabel ?? dica}
            tabIndex={-1}
            className={cx(
              'kl-dropdown-panel',
              escuro && 'kl-dropdown-panel--dark',
              cor && 'kl-dropdown-panel--colored',
              cor && cor !== 'primary' && `kl-dropdown-panel--${cor}`,
              pos && `kl-dropdown-panel--${pos.direction}`,
            )}
            style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, minWidth: larguraMenu, visibility: pos ? undefined : 'hidden' }}
            onKeyDown={teclaPainel}
          >
            {itens?.map((item, i) => {
              const tipo = item.type ?? 'item';
              if (tipo === 'divider') return <div key={i} role="separator" className="kl-dropdown-ln" />;
              if (tipo === 'title')
                return (
                  <div key={i} role="presentation" className="kl-dropdown-title">
                    {item.label}
                  </div>
                );
              if (tipo === 'text')
                return (
                  <div key={i} role="presentation" className="kl-dropdown-text">
                    <Icon icon={item.icon} />
                    {item.label}
                  </div>
                );
              const conteudo = (
                <>
                  <Icon icon={item.icon} />
                  <span className="kl-dropdown-label">{item.label}</span>
                  {item.extra && <span className="kl-dropdown-extra">{item.extra}</span>}
                </>
              );
              const props = {
                role: 'menuitem',
                tabIndex: -1,
                className: cx('kl-dropdown-item', item.active && 'is-ativo', item.destructive && 'is-destrutivo'),
                'aria-current': item.active ? ('true' as const) : undefined,
                'aria-disabled': item.disabled || undefined,
                onClick: () => escolher(item),
              };
              return item.href && !item.disabled ? (
                <a key={item.id ?? i} href={item.href} {...props}>
                  {conteudo}
                </a>
              ) : (
                <button key={item.id ?? i} type="button" {...props}>
                  {conteudo}
                </button>
              );
            })}
            {typeof children === 'function' ? children(() => fechar()) : children}
          </div>,
        )}
    </span>
  );
}
