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
  /** Nome do filtro para leitor de tela (ex.: "Categoria"). */
  label: string;
  /** `wrap` = várias linhas (padrão) · `scroll` = uma linha só, rolando para o lado. */
  layout?: 'wrap' | 'scroll';
  align?: 'start' | 'center';
  className?: string;
}

/** Filtro de uma escolha só em pílulas (categorias, regiões, UFs). A escolhida fica escura. */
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
