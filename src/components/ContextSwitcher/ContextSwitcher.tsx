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
function corDoQuadro(cor?: string) {
  if (!cor) return undefined;
  if (TOKENS.has(cor)) return `var(--${cor === 'primary' ? 'primary' : `${cor}-solid`})`;
  if (/^chart-\d$/.test(cor)) return `var(--${cor})`;
  return cor;
}

function Quadro({ opcao }: { opcao: ContextOption }) {
  return (
    <span className="kl-context-board" style={{ background: corDoQuadro(opcao.color) }} aria-hidden="true">
      {opcao.icon ? <Icon icon={opcao.icon} /> : initials(opcao.name)}
    </span>
  );
}

/**
 * Switches the context of the whole system: Personal × Company, the group's company,
 * the branch, the school. Sits at the top (`AppShell`'s `context` prop) or wherever the
 * app wants.
 */
export function ContextSwitcher({ options: opcoes, value: valor, onChange: aoMudar, label: rotuloProp, actions: acoes, onActionSelect: aoEscolherAcao, compact: compacto, className }: ContextSwitcherProps) {
  const t = useMessages();
  const rotulo = rotuloProp ?? t.contexto.trocar;
  const atual = opcoes.find((o) => o.id === valor) ?? opcoes[0];
  const ids = new Set(opcoes.map((o) => o.id));
  const itens: DropdownMenuItem[] = [
    { type: 'title', label: rotulo },
    ...opcoes.map((o) => ({ id: o.id, label: o.name, extra: o.description, icon: o.icon, active: o.id === atual?.id })),
    ...(acoes?.length ? [{ type: 'divider' as const }, ...acoes] : []),
  ];
  if (!atual) return null;

  return (
    <DropdownMenu
      className={cx('kl-context', compacto && 'kl-context--compact', className)}
      items={itens}
      menuWidth="15rem"
      onSelect={(id) => (ids.has(id) ? id !== atual.id && aoMudar(id) : aoEscolherAcao?.(id))}
      trigger={(props, aberto) => (
        <button
          type="button"
          {...props}
          className={cx('kl-context-trigger', aberto && 'is-aberto')}
          aria-label={interpolate(t.contexto.atual, { rotulo, nome: `${atual.name}${atual.description ? `, ${atual.description}` : ''}` })}
        >
          <Quadro opcao={atual} />
          <span className="kl-context-texts">
            <span className="kl-context-name">{atual.name}</span>
            {atual.description && <span className="kl-context-desc">{atual.description}</span>}
          </span>
          <Icon icon="chevron-down" className="kl-context-arrow" />
        </button>
      )}
    />
  );
}
