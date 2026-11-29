import { Children, isValidElement, useId, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { DropdownMenu } from '../DropdownMenu/DropdownMenu';
import '../PageHeader/PageHeader.css';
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
  onChange?: (value: string) => void;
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

type TabEntry = { tab: ReactElement<TabProps>; i: number } | { group: string; tabs: Array<ReactElement<TabProps>> };

export function Tabs({
  active,
  onChange,
  label,
  variant: variant = 'underline',
  align,
  orientation: orientation = 'horizontal',
  iconOnTop: iconAbove = false,
  panel: panel = 'custom',
  barPosition: barPosition = 'top',
  header: headerNode,
  title,
  brand: identity,
  onBack,
  actions,
  children,
  className,
}: TabsProps) {
  const t = useMessages();
  const language = useLanguage();
  const base = useId().replace(/:/g, '');
  const bar = useRef<HTMLDivElement>(null);
  const tabs = Children.toArray(children).filter(
    (c): c is ReactElement<TabProps> => isValidElement(c) && c.type === Tab,
  );
  const [internal, setInternal] = useState(tabs[0]?.props.value);
  const current = active ?? internal;
  const page = !!title;
  const vertical = orientation === 'vertical';
  const alignment = align ?? (variant === 'underline' ? 'fill' : 'start');

  const select = (v: string) => {
    setInternal(v);
    onChange?.(v);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const list = Array.from(bar.current?.querySelectorAll<HTMLButtonElement>('.kl-tabs-tab') ?? []);
    const n = list.length;
    const i = list.indexOf(e.currentTarget);
    let j = -1;
    if (e.key === (vertical ? 'ArrowDown' : 'ArrowRight')) j = (i + 1) % n;
    else if (e.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) j = (i - 1 + n) % n;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = n - 1;
    if (j < 0) return;
    e.preventDefault();
    list[j]?.focus();
  };

  // neighboring tabs of the same group become a single entry (tab with a menu)
  const entries: TabEntry[] = [];
  tabs.forEach((tab, i) => {
    const g = tab.props.group;
    const last = entries[entries.length - 1];
    if (g && last && 'group' in last && last.group === g) last.tabs.push(tab);
    else if (g) entries.push({ group: g, tabs: [tab] });
    else entries.push({ tab, i });
  });

  const hasPanel = (p: TabProps) => p.children !== undefined && p.children !== null && p.children !== false;

  const tabContent = (p: TabProps, i: number) => (
    <>
      {variant === 'steps' && <span className="kl-tabs-num">{i + 1}</span>}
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
          <span className="kl-sr"> {pluralize(language, p.pendingCount, t.tabs.pendingCount)}</span>
        </span>
      )}
    </>
  );

  const tabList = (
    <div
      className="kl-tabs-bar"
      role="tablist"
      aria-label={label ?? title}
      aria-orientation={vertical ? 'vertical' : undefined}
      ref={bar}
    >
      {entries.map((en) => {
        if ('group' in en) {
          const on = en.tabs.some((a) => a.props.value === current);
          const chosen = en.tabs.find((a) => a.props.value === current);
          return (
            <DropdownMenu
              key={`grupo-${en.group}`}
              label={en.group}
              items={en.tabs.map((a) => ({
                id: a.props.value,
                label: a.props.label,
                icon: a.props.icon,
                disabled: a.props.disabled,
                active: a.props.value === current,
              }))}
              onSelect={select}
              className="kl-tabs-group"
              trigger={(props, open) => (
                <button
                  {...props}
                  type="button"
                  className={cx('kl-tabs-tab', on && 'is-on', open && 'is-open')}
                  onKeyDown={(e) => {
                    props.onKeyDown(e);
                    if (!e.defaultPrevented) onKeyDown(e);
                  }}
                >
                  <span className="kl-tabs-label">{chosen ? `${en.group}: ${chosen.props.label}` : en.group}</span>
                  <Icon icon="chevron-down" className="kl-tabs-arrow" />
                </button>
              )}
            />
          );
        }
        const p = en.tab.props;
        const on = p.value === current;
        return (
          <button
            key={p.value}
            type="button"
            role="tab"
            id={`${base}-tab-${p.value}`}
            aria-controls={hasPanel(p) ? `${base}-painel-${p.value}` : undefined}
            aria-selected={on}
            aria-disabled={p.disabled || undefined}
            tabIndex={on ? 0 : -1}
            className={cx('kl-tabs-tab', on && 'is-on', p.disabled && 'is-off')}
            onClick={() => !p.disabled && select(p.value)}
            onKeyDown={onKeyDown}
          >
            {tabContent(p, en.i)}
          </button>
        );
      })}
    </div>
  );

  const panels = tabs.filter((a) => hasPanel(a.props));

  return (
    <div
      className={cx(
        'kl-tabs',
        `kl-tabs--${variant}`,
        `kl-tabs--align-${alignment}`,
        orientation !== 'horizontal' && `kl-tabs--${orientation}`,
        iconAbove && 'kl-tabs--icon-above',
        panel === 'box' && 'kl-tabs--panel-box',
        barPosition === 'base' && 'kl-tabs--bar-base',
        page && 'kl-tabs--page',
        className,
      )}
    >
      {page ? (
        <div className="kl-tabs-band">
          {/* same card as PageHeader (listing pages), so every page opens with the same header */}
          <header className="kl-header">
            <div className="kl-header-top">
              {onBack && (
                <button type="button" className="kl-back" aria-label={t.common.back} title={t.common.back} onClick={onBack}>
                  <Icon icon="arrow-left" />
                </button>
              )}
              <div className="kl-header-titles">
                <div className="kl-tabs-titles">
                  <h1 className="kl-header-title">{title}</h1>
                  {identity && <span className="kl-tabs-ident">{identity}</span>}
                </div>
              </div>
              {actions && <div className="kl-header-actions">{actions}</div>}
            </div>
          </header>
          {tabList}
        </div>
      ) : headerNode ? (
        <div className="kl-tabs-top">
          <div className="kl-tabs-header">{headerNode}</div>
          {tabList}
        </div>
      ) : (
        tabList
      )}
      {panels.length > 0 && (
        <div className="kl-tabs-panels">
          {panels.map((a) => (
            <div
              key={a.props.value}
              role="tabpanel"
              id={`${base}-painel-${a.props.value}`}
              aria-labelledby={a.props.group ? undefined : `${base}-tab-${a.props.value}`}
              aria-label={a.props.group ? a.props.label : undefined}
              className="kl-tabs-panel"
              hidden={a.props.value !== current}
            >
              {a.props.children}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
