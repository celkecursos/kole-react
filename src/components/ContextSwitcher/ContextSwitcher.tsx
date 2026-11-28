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
  /** Linha miúda (ex.: "Pessoal", o CNPJ, a cidade da filial). */
  description?: string;
  /** Ícone no quadrado; sem ele, as iniciais do nome. */
  icon?: IconProp;
  /** Cor do quadrado: `primary`, `success`, `warning`, `danger`, `info`, `chart-1` a `chart-6` ou qualquer cor CSS. */
  color?: string;
}

export interface ContextSwitcherProps {
  options: ContextOption[];
  /** `id` da opção atual. */
  value: string;
  onChange: (id: string) => void;
  /** Título do menu e nome acessível. Padrão "Trocar de espaço". */
  label?: string;
  /** Itens depois das opções (ex.: "Gerenciar espaços"), separados por um divisor. */
  actions?: DropdownMenuItem[];
  onActionSelect?: (id: string) => void;
  /** Só o quadrado, sem o nome (topo estreito). Padrão: some sozinho abaixo de 40rem. */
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
 * Troca o contexto do sistema inteiro: Pessoal × Empresa, a empresa do grupo,
 * a filial, a escola. Fica no topo (prop `context` da `AppShell`) ou onde o
 * app quiser.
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
