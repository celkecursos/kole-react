import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { normalize } from '../../utils/text';
import { Icon, type IconProp } from '../../utils/Icon';
import { useCliqueFora } from '../../utils/useClickOutside';
import './CommandSearch.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { pluralize } from '../../i18n/languages';

export interface SearchItem {
  label: string;
  route: string;
  icon?: IconProp;
  /** Path in the menu (e.g. "Cadastros › Pessoas"). */
  breadcrumb?: string;
  /** Page outside SPA navigation (e.g. a Blade screen in an Inertia app): opens with a full reload, without `onNavigate`. */
  reload?: boolean;
}

export interface CommandSearchProps {
  placeholder?: string;
  /** Shows a spinner in place of the magnifier. */
  busy?: boolean;
  /** Menu items filtered by the term (the panel's "Menu" section). */
  menuItems?: SearchItem[];
  onNavigate?: (rota: string) => void;
  /** Enter with no active menu item. */
  onSearch?: (termo: string) => void;
  onTermChange?: (termo: string) => void;
  /** Ctrl+K / ⌘K focuses the search (default: yes). */
  shortcut?: boolean;
  /** App results in the panel; mark navigable options with `date-busca-opcao`. */
  children?: ReactNode;
  className?: string;
}

const MAX_MENU = 8;

/** Global topbar search: filters the menu and hosts the app's results. */
export function CommandSearch({
  placeholder: placeholderProp,
  busy: ocupado,
  menuItems: itensMenu,
  onNavigate: aoNavegar,
  onSearch: aoBuscar,
  onTermChange: aoMudarTermo,
  shortcut: atalho = true,
  children,
  className,
}: CommandSearchProps) {
  const txt = useMessages();
  const idioma = useLanguage();
  const placeholder = placeholderProp ?? txt.busca.placeholder;
  const raiz = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [termo, setTermo] = useState('');
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);

  useCliqueFora([raiz], aberto, () => setAberto(false));

  useEffect(() => {
    if (!atalho) return;
    const h = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        campo.current?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [atalho]);

  const t = normalize(termo.trim());
  const casam = t && itensMenu ? itensMenu.filter((i) => normalize(`${i.label} ${i.breadcrumb ?? ''}`).includes(t)) : [];
  const menu = casam.slice(0, MAX_MENU);
  const excedente = casam.length - menu.length;

  // navigable options: menu items + app options (data-busca-opcao)
  const opcoes = (): HTMLElement[] =>
    raiz.current ? [...raiz.current.querySelectorAll<HTMLElement>('.kl-cmd-palette-item, [data-search-option]')] : [];

  useEffect(() => {
    opcoes().forEach((el, i) => el.classList.toggle('is-ativa', i === ativo));
  });

  const mudar = (v: string) => {
    setTermo(v);
    setAtivo(-1);
    setAberto(true);
    aoMudarTermo?.(v);
  };

  const navegar = (rota: string, e?: MouseEvent, recarregar?: boolean) => {
    if (aoNavegar && !recarregar) {
      e?.preventDefault();
      aoNavegar(rota);
    }
    setTermo('');
    setAberto(false);
    campo.current?.blur();
  };

  const aoTeclar = (e: KeyboardEvent<HTMLInputElement>) => {
    const lista = opcoes();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!lista.length) return;
      setAberto(true);
      const passo = e.key === 'ArrowDown' ? 1 : -1;
      setAtivo((a) => (a + passo + lista.length) % lista.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (ativo >= 0 && lista[ativo]) lista[ativo].click();
      else aoBuscar?.(termo.trim());
    } else if (e.key === 'Escape') {
      if (termo) mudar('');
      else {
        setAberto(false);
        campo.current?.blur();
      }
    }
  };

  const temMenu = !!itensMenu;
  const mostrarPainel = aberto && (temMenu || !!children);

  return (
    <div ref={raiz} className={cx('kl-search', className)}>
      <div className="kl-cmd-palette" role="search">
        <Icon icon={ocupado ? 'loader-circle' : 'search'} rotate={ocupado} className="kl-cmd-palette-icon" />
        <input
          ref={campo}
          type="search"
          className="kl-cmd-palette-input"
          role="combobox"
          autoComplete="off"
          aria-expanded={mostrarPainel}
          aria-autocomplete="list"
          aria-label={placeholder}
          placeholder={placeholder}
          value={termo}
          onFocus={() => setAberto(true)}
          onChange={(e) => mudar(e.target.value)}
          onKeyDown={aoTeclar}
        />
        {atalho && (
          <kbd className="kl-cmd-palette-kbd" aria-hidden="true">
            Ctrl K
          </kbd>
        )}
      </div>
      <span className="kl-sr" role="status" aria-live="polite">
        {t && temMenu ? pluralize(idioma, casam.length, txt.busca.encontrados) : ''}
      </span>

      {mostrarPainel && (
        <div className="kl-cmd-palette-panel">
          {temMenu && (
            <div className={cx('kl-cmd-palette-menu', !menu.length && 'kl-cmd-palette-menu-no-items')}>
              {t ? (
                menu.length ? (
                  <>
                    <div className="kl-cmd-palette-title">{txt.busca.menu}</div>
                    {menu.map((r) => (
                      <a key={r.route} className="kl-cmd-palette-item" href={r.route} onClick={(e) => navegar(r.route, e, r.reload)}>
                        <Icon icon={r.icon ?? 'chevron-right'} />
                        <span>{r.label}</span>
                        {r.breadcrumb && <span className="kl-cmd-palette-breadcrumb">{r.breadcrumb}</span>}
                      </a>
                    ))}
                    {excedente > 0 && <p className="kl-cmd-palette-hint">{pluralize(idioma, excedente, txt.busca.excedente)}</p>}
                  </>
                ) : (
                  <p className="kl-cmd-palette-hint">{txt.busca.nada}</p>
                )
              ) : (
                <p className="kl-cmd-palette-hint">
                  Digite para pesquisar — <kbd className="kl-cmd-palette-kbd">Esc</kbd> limpa.
                </p>
              )}
            </div>
          )}
          {children && <div className="kl-cmd-palette-content">{children}</div>}
        </div>
      )}
    </div>
  );
}
