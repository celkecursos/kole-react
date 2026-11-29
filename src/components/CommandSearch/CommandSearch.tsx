import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { normalize } from '../../utils/text';
import { Icon, type IconProp } from '../../utils/Icon';
import { useClickOutside } from '../../utils/useClickOutside';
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
  onNavigate?: (route: string) => void;
  /** Enter with no active menu item. */
  onSearch?: (term: string) => void;
  onTermChange?: (term: string) => void;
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
  busy,
  menuItems,
  onNavigate,
  onSearch,
  onTermChange,
  shortcut: shortcut = true,
  children,
  className,
}: CommandSearchProps) {
  const txt = useMessages();
  const language = useLanguage();
  const placeholder = placeholderProp ?? txt.search.placeholder;
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useClickOutside([root], open, () => setOpen(false));

  useEffect(() => {
    if (!shortcut) return;
    const h = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        field.current?.focus();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [shortcut]);

  const t = normalize(term.trim());
  const matching = t && menuItems ? menuItems.filter((i) => normalize(`${i.label} ${i.breadcrumb ?? ''}`).includes(t)) : [];
  const menu = matching.slice(0, MAX_MENU);
  const overflow = matching.length - menu.length;

  // navigable options: menu items + app options (data-busca-opcao)
  const options = (): HTMLElement[] =>
    root.current ? [...root.current.querySelectorAll<HTMLElement>('.kl-cmd-palette-item, [data-search-option]')] : [];

  useEffect(() => {
    options().forEach((el, i) => el.classList.toggle('is-active', i === active));
  });

  const change = (v: string) => {
    setTerm(v);
    setActive(-1);
    setOpen(true);
    onTermChange?.(v);
  };

  const navigate = (route: string, e?: MouseEvent, reload?: boolean) => {
    if (onNavigate && !reload) {
      e?.preventDefault();
      onNavigate(route);
    }
    setTerm('');
    setOpen(false);
    field.current?.blur();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const list = options();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!list.length) return;
      setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (a + step + list.length) % list.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0 && list[active]) list[active].click();
      else onSearch?.(term.trim());
    } else if (e.key === 'Escape') {
      if (term) change('');
      else {
        setOpen(false);
        field.current?.blur();
      }
    }
  };

  const hasMenu = !!menuItems;
  const showPanel = open && (hasMenu || !!children);

  return (
    <div ref={root} className={cx('kl-search', className)}>
      <div className="kl-cmd-palette" role="search">
        <Icon icon={busy ? 'loader-circle' : 'search'} rotate={busy} className="kl-cmd-palette-icon" />
        <input
          ref={field}
          type="search"
          className="kl-cmd-palette-input"
          role="combobox"
          autoComplete="off"
          aria-expanded={showPanel}
          aria-autocomplete="list"
          aria-label={placeholder}
          placeholder={placeholder}
          value={term}
          onFocus={() => setOpen(true)}
          onChange={(e) => change(e.target.value)}
          onKeyDown={onKeyDown}
        />
        {shortcut && (
          <kbd className="kl-cmd-palette-kbd" aria-hidden="true">
            Ctrl K
          </kbd>
        )}
      </div>
      <span className="kl-sr" role="status" aria-live="polite">
        {t && hasMenu ? pluralize(language, matching.length, txt.search.found) : ''}
      </span>

      {showPanel && (
        <div className="kl-cmd-palette-panel">
          {hasMenu && (
            <div className={cx('kl-cmd-palette-menu', !menu.length && 'kl-cmd-palette-menu-no-items')}>
              {t ? (
                menu.length ? (
                  <>
                    <div className="kl-cmd-palette-title">{txt.search.menu}</div>
                    {menu.map((r) => (
                      <a key={r.route} className="kl-cmd-palette-item" href={r.route} onClick={(e) => navigate(r.route, e, r.reload)}>
                        <Icon icon={r.icon ?? 'chevron-right'} />
                        <span>{r.label}</span>
                        {r.breadcrumb && <span className="kl-cmd-palette-breadcrumb">{r.breadcrumb}</span>}
                      </a>
                    ))}
                    {overflow > 0 && <p className="kl-cmd-palette-hint">{pluralize(language, overflow, txt.search.overflow)}</p>}
                  </>
                ) : (
                  <p className="kl-cmd-palette-hint">{txt.search.nothing}</p>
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
