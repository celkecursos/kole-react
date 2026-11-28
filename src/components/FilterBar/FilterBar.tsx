import { Icon } from '../../utils/Icon';
import type { FormEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import './FilterBar.css';
import { useMessages } from '../../i18n/context';

export interface AppliedFilter {
  field: string;
  label: string;
  onRemove?: () => void;
}

export interface FilterBarProps {
  /** Campos de filtro — de preferência com `variant="inline"`. */
  children: ReactNode;
  onSearch: () => void;
  onClear?: () => void;
  /** Chips dos filtros já aplicados. */
  applied?: AppliedFilter[];
  /** Há mudanças ainda não consultadas (ponto âmbar + aviso). */
  changed?: boolean;
  searching?: boolean;
  /** `bar` = linha única em card · `section` = moldura com legenda "Filtros". */
  appearance?: 'bar' | 'section';
  className?: string;
}

/** Barra de filtros de listagem: campos + Consultar + Limpar + chips. */
export function FilterBar({
  children,
  onSearch: aoConsultar,
  onClear: aoLimpar,
  applied: aplicados = [],
  changed: alterado,
  searching: consultando,
  appearance: aparencia = 'bar',
  className,
}: FilterBarProps) {
  const t = useMessages();
  const aoSubmeter = (e: FormEvent) => {
    e.preventDefault();
    aoConsultar();
  };
  return (
    <div className={cx('kl-filters', className)}>
      <form onSubmit={aoSubmeter} noValidate>
        <fieldset className={cx('kl-filter-field', aparencia === 'section' && 'kl-filter-field--section')}>
          {aparencia === 'section' && (
            <legend className="kl-filter-field-legend">
              <Icon icon="funnel" />
              Filtros
            </legend>
          )}
          <div className={cx('kl-filter-bar', aparencia === 'section' && 'kl-filter-bar--section')}>
            <div className="kl-filter-bar-fields">{children}</div>
            <div className="kl-filter-bar-actions">
              <span className="kl-filter-bar-search">
                <Button
                  type="submit"
                  label={t.filtros.consultar}
                  icon="search"
                  loading={consultando}
                  aria-label={alterado ? t.filtros.consultarAlterado : t.filtros.consultar}
                />
                {alterado && <span className="kl-filter-bar-dot" aria-hidden="true" />}
              </span>
              {aoLimpar && (
                <Button icon="funnel-x" severity="secondary" aria-label={t.filtros.limpar} tooltip={t.filtros.limpar} onClick={aoLimpar} />
              )}
            </div>
          </div>
        </fieldset>
      </form>
      {alterado && (
        <div className="kl-filter-bar-warnings">
          <Alert severity="warning" message={t.filtros.alterados} />
        </div>
      )}
      {aplicados.length > 0 && (
        <div className="kl-filter-bar-chips" role="list" aria-label={t.filtros.aplicados}>
          {aplicados.map((f) => (
            <span role="listitem" key={f.field}>
              <Chip field={f.field} label={f.label} onRemove={f.onRemove} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
