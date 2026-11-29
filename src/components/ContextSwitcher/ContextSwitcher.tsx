import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { initials } from '../../utils/text';
import { DropdownMenu, type DropdownMenuItem } from '../DropdownMenu/DropdownMenu';
import './ContextSwitcher.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface ContextOption {
  id: string;
  name: string;
  /** Small line (e.g. "Pessoal", the CNPJ, the branch's city). */
  description?: string;
  /** Icon in the square; without it, the name's initials. */
  icon?: IconProp;
  /** Square color: `primary`, `success`, `warning`, `danger`, `info`, `chart-1` to `chart-6` or any CSS color. */
  color?: string;
}

export interface ContextSwitcherProps {
  options: ContextOption[];
  /** `id` of the current option. */
  value: string;
  onChange: (id: string) => void;
  /** Menu title and accessible name. Default "Trocar de espaço". */
  label?: string;
  /** Items after the options (e.g. "Gerenciar espaços"), separated by a divider. */
  actions?: DropdownMenuItem[];
  onActionSelect?: (id: string) => void;
  /** Just the square, without the name (narrow top bar). Default: hides on its own below 40rem. */
  compact?: boolean;
  className?: string;
}

const TOKENS = new Set(['primary', 'success', 'warning', 'danger', 'info']);
function boardColor(color?: string) {
  if (!color) return undefined;
  if (TOKENS.has(color)) return `var(--${color === 'primary' ? 'primary' : `${color}-solid`})`;
  if (/^chart-\d$/.test(color)) return `var(--${color})`;
  return color;
}

function Board({ option }: { option: ContextOption }) {
  return (
    <span className="kl-context-board" style={{ background: boardColor(option.color) }} aria-hidden="true">
      {option.icon ? <Icon icon={option.icon} /> : initials(option.name)}
    </span>
  );
}

/**
 * Switches the context of the whole system: Personal × Company, the group's company,
 * the branch, the school. Sits at the top (`AppShell`'s `context` prop) or wherever the
 * app wants.
 */
export function ContextSwitcher({ options, value, onChange, label: labelProp, actions, onActionSelect, compact, className }: ContextSwitcherProps) {
  const t = useMessages();
  const label = labelProp ?? t.contextSwitcher.switch;
  const current = options.find((o) => o.id === value) ?? options[0];
  const ids = new Set(options.map((o) => o.id));
  const items: DropdownMenuItem[] = [
    { type: 'title', label },
    ...options.map((o) => ({ id: o.id, label: o.name, extra: o.description, icon: o.icon, active: o.id === current?.id })),
    ...(actions?.length ? [{ type: 'divider' as const }, ...actions] : []),
  ];
  if (!current) return null;

  return (
    <DropdownMenu
      className={cx('kl-context', compact && 'kl-context--compact', className)}
      items={items}
      menuWidth="15rem"
      onSelect={(id) => (ids.has(id) ? id !== current.id && onChange(id) : onActionSelect?.(id))}
      trigger={(props, open) => (
        <button
          type="button"
          {...props}
          className={cx('kl-context-trigger', open && 'is-open')}
          aria-label={interpolate(t.contextSwitcher.current, { label, name: `${current.name}${current.description ? `, ${current.description}` : ''}` })}
        >
          <Board option={current} />
          <span className="kl-context-texts">
            <span className="kl-context-name">{current.name}</span>
            {current.description && <span className="kl-context-desc">{current.description}</span>}
          </span>
          <Icon icon="chevron-down" className="kl-context-arrow" />
        </button>
      )}
    />
  );
}
