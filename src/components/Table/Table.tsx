import { Icon } from '../../utils/Icon';
import { useEffect, useRef, type Key, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { readField } from '../../utils/text';
import type { Severity } from '../../utils/types';
import { Button } from '../Button/Button';
import { Pagination, type PaginationProps } from '../Pagination/Pagination';
import { Skeleton } from '../Skeleton/Skeleton';
import { Status } from '../Status/Status';
import { EmptyState } from '../EmptyState/EmptyState';
import './Table.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface Column<T> {
  /** Chave do campo no registro (aceita caminho com ponto: `endereco.city`). */
  field: string;
  label: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  /** Texto forte (coluna principal). */
  featured?: boolean;
  uppercase?: boolean;
  width?: string;
  /** Formata o valor cru da célula. */
  format?: (valor: unknown, linha: T) => ReactNode;
  /** Renderiza a célula como selo de situação. */
  severity?: (linha: T) => Severity;
  /** Célula totalmente customizada. */
  render?: (linha: T) => ReactNode;
}

export interface Sort {
  field: string;
  direction: 'asc' | 'desc';
}

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  /** Chave de cada linha (padrão: `row.id` ou o índice). */
  getRowKey?: (linha: T, indice: number) => Key;
  /** Botões de ação por linha (use `<RowAction>`), na última coluna. */
  actions?: (linha: T) => ReactNode;
  appearance?: 'striped' | 'grid';
  label?: string;
  /** Primeira carga: silhuetas no lugar das linhas. */
  loading?: boolean;
  /** Recarga (paginar/ordenar): mantém a tabela esmaecida. */
  refreshing?: boolean;
  error?: string | boolean;
  onReload?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: string;
  emptyActions?: ReactNode;
  sort?: Sort | null;
  onSort?: (campo: string) => void;
  selection?: 'single' | 'multiple';
  selected?: Key[];
  onSelectionChange?: (chaves: Key[]) => void;
  onRowClick?: (linha: T) => void;
  /** Paginação controlada (servidor). */
  pagination?: Omit<PaginationProps, 'embedded' | 'className'>;
  className?: string;
}

/** Mantido por compatibilidade: é o `readField` dos utilitários. */
export const fieldValue = readField;

function CaixaSelecao({ checked: marcado, indeterminado, label: rotulo, onChange: aoMudar }: { checked: boolean; indeterminado?: boolean; label: string; onChange: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminado;
  }, [indeterminado]);
  return (
    <label className="kl-table-select" onClick={(e) => e.stopPropagation()}>
      <input ref={ref} type="checkbox" className="kl-table-select-in" checked={marcado} onChange={aoMudar} aria-label={rotulo} />
      <span className="kl-table-select-visual" aria-hidden="true" />
    </label>
  );
}

const LARGURAS = ['70%', '55%', '82%', '64%', '48%'];

export function Table<T>({
  columns: colunas,
  rows: registros,
  getRowKey: chave = (l, i) => ((l as { id?: Key }).id ?? i) as Key,
  actions: acoes,
  appearance: aparencia = 'striped',
  label: rotuloProp,
  loading: carregando,
  refreshing: atualizando,
  error: erro,
  onReload: aoRecarregar,
  emptyTitle: vazioTituloProp,
  emptyDescription: vazioDescricao,
  emptyIcon: vazioIcone = 'inbox',
  emptyActions: vazioAcoes,
  sort: ordenacao,
  onSort: aoOrdenar,
  selection: selecao,
  selected: selecionados = [],
  onSelectionChange: aoMudarSelecao,
  onRowClick: aoClicarLinha,
  pagination: paginacao,
  className,
}: TableProps<T>) {
  const t = useMessages();
  const rotulo = rotuloProp ?? t.tabela.rotulo;
  const vazioTitulo = vazioTituloProp ?? t.estados.vazioTitulo;
  const chaves = registros.map(chave);
  const sel = new Set(selecionados);
  const todos = chaves.length > 0 && chaves.every((k) => sel.has(k));
  const alguns = !todos && chaves.some((k) => sel.has(k));

  const alternar = (k: Key) => {
    if (selecao === 'single') aoMudarSelecao?.(sel.has(k) ? [] : [k]);
    else aoMudarSelecao?.(sel.has(k) ? selecionados.filter((s) => s !== k) : [...selecionados, k]);
  };
  const alternarTodos = () => {
    if (todos) aoMudarSelecao?.(selecionados.filter((s) => !chaves.includes(s)));
    else aoMudarSelecao?.([...new Set([...selecionados, ...chaves])]);
  };

  const aoClicar = (linha: T, k: Key, e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a, input, label')) return;
    if (selecao) alternar(k);
    else aoClicarLinha?.(linha);
  };

  const alinh = (c: Column<T>) => (c.align === 'center' ? 'is-centro' : c.align === 'right' ? 'is-direita' : undefined);

  const iconeOrdem = (c: Column<T>) => {
    if (ordenacao?.field !== c.field) return <Icon icon="arrow-up-down" />;
    return <Icon icon={ordenacao.direction === 'asc' ? 'arrow-up-narrow-wide' : 'arrow-down-wide-narrow'} className="is-on" />;
  };

  let corpo: ReactNode;
  if (carregando) {
    corpo = (
      <div className="kl-table-loading" role="status" aria-busy="true" aria-label={t.estados.carregandoRegistros}>
        <div className="kl-table-loading-head" />
        {Array.from({ length: Math.min(paginacao?.size ?? 5, 8) }, (_, i) => (
          <div className="kl-table-loading-row" key={i}>
            <Skeleton width={LARGURAS[i % LARGURAS.length]} height="0.6875rem" />
          </div>
        ))}
      </div>
    );
  } else if (erro) {
    corpo = (
      <div className="kl-table-empty">
        <EmptyState
          icon="triangle-alert"
          title={t.estados.erroTitulo}
          description={typeof erro === 'string' ? erro : t.estados.erroDescricao}
        >
          {aoRecarregar && <Button label={t.comum.tentarDeNovo} icon="refresh-cw" severity="secondary" onClick={aoRecarregar} />}
        </EmptyState>
      </div>
    );
  } else if (!registros.length) {
    corpo = (
      <div className="kl-table-empty">
        <EmptyState icon={vazioIcone} title={vazioTitulo} description={vazioDescricao}>
          {vazioAcoes}
        </EmptyState>
      </div>
    );
  } else {
    corpo = (
      <div className={cx('kl-table-scroll', atualizando && 'is-atualizando')} tabIndex={0} role="region" aria-label={rotulo} aria-busy={atualizando || undefined}>
        <table className={cx('kl-table', aparencia === 'grid' && 'kl-table--grid')}>
          <thead>
            <tr>
              {selecao && (
                <th className="kl-table-col-select" scope="col">
                  {selecao === 'multiple' ? (
                    <CaixaSelecao checked={todos} indeterminado={alguns} label={t.tabela.selecionarTodos} onChange={alternarTodos} />
                  ) : (
                    <span className="kl-sr">{t.tabela.selecao}</span>
                  )}
                </th>
              )}
              {colunas.map((c) => (
                <th
                  key={c.field}
                  scope="col"
                  className={alinh(c)}
                  style={c.width ? { width: c.width } : undefined}
                  aria-sort={
                    ordenacao?.field === c.field ? (ordenacao.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  {c.sortable && aoOrdenar ? (
                    <button type="button" className="kl-table-sort" onClick={() => aoOrdenar(c.field)}>
                      {c.label}
                      {iconeOrdem(c)}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
              {acoes && (
                <th className="kl-table-col-actions" scope="col">
                  {t.tabela.acoes}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {registros.map((linha, i) => {
              const k = chaves[i];
              const marcado = !!selecao && sel.has(k);
              return (
                <tr
                  key={k}
                  className={cx((selecao || aoClicarLinha) && 'is-clicavel', marcado && 'is-sel')}
                  onClick={(e) => aoClicar(linha, k, e)}
                >
                  {selecao && (
                    <td className="kl-table-col-select">
                      <CaixaSelecao checked={marcado} label={interpolate(t.tabela.selecionarLinha, { n: i + 1 })} onChange={() => alternar(k)} />
                    </td>
                  )}
                  {colunas.map((c) => {
                    const v = fieldValue(linha, c.field);
                    let cel: ReactNode;
                    if (c.render) cel = c.render(linha);
                    else if (c.severity) cel = <Status label={String(c.format ? c.format(v, linha) : v ?? '')} severity={c.severity(linha)} />;
                    else if (c.format) cel = c.format(v, linha);
                    else cel = v === null || v === undefined || v === '' ? '—' : String(v);
                    return (
                      <td key={c.field} className={cx(alinh(c), c.featured && 'is-destaque', c.uppercase && 'is-maiuscula')}>
                        {cel}
                      </td>
                    );
                  })}
                  {acoes && (
                    <td className="kl-table-col-actions">
                      <div className="kl-table-actions">{acoes(linha)}</div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className={cx('kl-table-card', className)}>
      {corpo}
      {paginacao && !carregando && !erro && paginacao.total > 0 && <Pagination embedded {...paginacao} />}
    </div>
  );
}
