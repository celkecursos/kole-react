import { cx } from '../../utils/cx';
import './PillFilter.css';

export interface PillFilterOption<V extends string = string> {
  value: V;
  label: string;
}

export interface PillFilterProps<V extends string = string> {
  options: PillFilterOption<V>[];
  value: V;
  onChange: (valor: V) => void;
  /** Filter name for screen readers (e.g. "Categoria"). */
  label: string;
  /** `wrap` = several lines (default) · `scroll` = a single line, scrolling sideways. */
  layout?: 'wrap' | 'scroll';
  align?: 'start' | 'center';
  className?: string;
}

/** Single-choice filter as pills (categories, regions, states). The chosen one is dark. */
export function PillFilter<V extends string = string>({ options: opcoes, value: valor, onChange: aoMudar, label: rotulo, layout: disposicao = 'wrap', align: alinhamento = 'start', className }: PillFilterProps<V>) {
  return (
    <div className={cx('kl-pills', `kl-pills--${disposicao}`, `kl-pills--${alinhamento}`, className)} role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.value} type="button" className="kl-pill" aria-pressed={o.value === valor} onClick={() => aoMudar(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
