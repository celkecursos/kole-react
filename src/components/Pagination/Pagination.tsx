import { Icon } from '../../utils/Icon';
import { cx } from '../../utils/cx';
import './Pagination.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface PaginationProps {
  total: number;
  /** Página atual, começando em 1. */
  page: number;
  size: number;
  optionsSize?: number[];
  onPageChange: (pagina: number) => void;
  onSizeChange?: (tamanho: number) => void;
  /** Sem borda própria (dentro do card da tabela). */
  embedded?: boolean;
  className?: string;
}

type Item = number | '…';

function listaPaginas(atual: number, total: number): Item[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (atual <= 4) return [1, 2, 3, 4, 5, '…', total];
  if (atual >= total - 3) return [1, '…', total - 4, total - 3, total - 2, total - 1, total];
  return [1, '…', atual - 1, atual, atual + 1, '…', total];
}

export function Pagination({
  total,
  page: pagina,
  size: tamanho,
  optionsSize: tamanhoOpcoes = [10, 20, 50, 100],
  onPageChange: aoMudarPagina,
  onSizeChange: aoMudarTamanho,
  embedded: embutida,
  className,
}: PaginationProps) {
  const t = useMessages();
  // "Exibindo " e " de 33" em volta da faixa em negrito
  const exibindo = interpolate(t.paginacao.exibindo, { total }).split('{faixa}');
  const totalPaginas = Math.max(1, Math.ceil(total / tamanho));
  const atual = Math.min(Math.max(1, pagina), totalPaginas);
  const ini = total ? (atual - 1) * tamanho + 1 : 0;
  const fim = Math.min(atual * tamanho, total);
  const ir = (p: number) => p >= 1 && p <= totalPaginas && p !== atual && aoMudarPagina(p);

  return (
    <nav className={cx('kl-pagination', embutida && 'kl-pagination--embedded', className)} aria-label={t.paginacao.rotulo}>
      <span className="kl-pagination-showing">
        {exibindo[0]}
        <strong>{total ? `${ini}–${fim}` : '0'}</strong>
        {exibindo[1]}
      </span>
      <div className="kl-pagination-right">
        {aoMudarTamanho && tamanhoOpcoes.length > 0 && (
          <label className="kl-pagination-per">
            {t.paginacao.porPagina}
            <select className="kl-pagination-select" value={tamanho} onChange={(e) => aoMudarTamanho(Number(e.target.value))}>
              {tamanhoOpcoes.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="kl-pagination-pages">
          <button type="button" className="kl-pagination-btn" aria-label={t.paginacao.anterior} disabled={atual === 1} onClick={() => ir(atual - 1)}>
            <Icon icon="chevron-left" />
          </button>
          {listaPaginas(atual, totalPaginas).map((p, i) =>
            p === '…' ? (
              <span key={`g${i}`} className="kl-pagination-btn kl-pagination-gap" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={cx('kl-pagination-btn', p === atual && 'is-on')}
                aria-current={p === atual ? 'page' : undefined}
                onClick={() => ir(p)}
              >
                {p}
              </button>
            ),
          )}
          <button
            type="button"
            className="kl-pagination-btn"
            aria-label={t.paginacao.proxima}
            disabled={atual === totalPaginas}
            onClick={() => ir(atual + 1)}
          >
            <Icon icon="chevron-right" />
          </button>
        </div>
      </div>
    </nav>
  );
}
