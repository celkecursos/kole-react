import { useId, useState, type CSSProperties, type MouseEvent } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './Rating.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface RatingProps {
  /** Current rating (0 = no rating). */
  value: number;
  /**
   * Changes the rating. If it returns a Promise (e.g. saving on the server), the component stays busy until
   * it finishes.
   */
  onChange?: (valor: number) => void | Promise<unknown>;
  /** Number of stars. */
  max?: number;
  /** `1` = whole stars · `0.5` = half stars. */
  step?: 1 | 0.5;
  /** Only shows the rating (accepts fractions, e.g. 3.7). */
  readOnly?: boolean;
  /** Name for screen readers (e.g. "Avaliação do produto"). */
  label: string;
  icon?: 'star' | 'heart';
  size?: 'small' | 'medium' | 'large';
  /** Text for each whole rating (index 0 = 1 star), shown alongside. */
  messages?: string[];
  /** Called on hover (with the rating under the pointer, or `null` on leave). */
  onHover?: (valor: number | null) => void;
  /** Button to clear the rating. */
  clearable?: boolean;
  /** Text while `onChange` hasn't finished. */
  busyText?: string;
  className?: string;
}


/** Star (or heart) rating: editable, with half stars, or read only. */
export function Rating({
  value: valor,
  onChange: aoMudar,
  max = 5,
  step: passo = 1,
  readOnly: somenteLeitura = false,
  label: rotulo,
  icon: icone = 'star',
  size: tamanho = 'medium',
  messages: mensagens,
  onHover: aoPassar,
  clearable: limpavel = false,
  busyText: textoOcupadoProp,
  className,
}: RatingProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const textoOcupado = textoOcupadoProp ?? t.avaliacao.salvando;
  const fmt = (v: number) => numberFormat(idioma, { maximumFractionDigits: 1 }).format(v);
  const nome = useId();
  const [sob, setSob] = useState<number | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const exibido = sob ?? valor;
  const bloqueado = somenteLeitura || ocupado;

  const escolher = async (v: number) => {
    if (bloqueado) return;
    const r = aoMudar?.(v);
    if (r instanceof Promise) {
      setOcupado(true);
      try {
        await r;
      } finally {
        setOcupado(false);
      }
    }
  };

  // rating under the pointer: with half stars, the left half counts as x.5
  const notaNoPonteiro = (e: MouseEvent<HTMLSpanElement>, i: number) => {
    if (passo === 1) return i + 1;
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? i + 0.5 : i + 1;
  };
  const passar = (v: number | null) => {
    if (bloqueado) return;
    setSob(v);
    aoPassar?.(v);
  };

  const estrelas = Array.from({ length: max }, (_, i) => {
    const preenchido = Math.max(0, Math.min(1, exibido - i)) * 100;
    return (
      <span
        key={i}
        className="kl-rating-star"
        style={{ '--aval-pct': `${preenchido}%` } as CSSProperties}
        onMouseMove={bloqueado ? undefined : (e) => passar(notaNoPonteiro(e, i))}
        onClick={bloqueado ? undefined : (e) => escolher(notaNoPonteiro(e, i))}
        aria-hidden="true"
      >
        <Icon icon={icone} className="kl-rating-background" />
        <span className="kl-rating-full">
          <Icon icon={icone} />
        </span>
      </span>
    );
  });

  const mensagem = mensagens && exibido > 0 ? mensagens[Math.ceil(exibido) - 1] : undefined;
  const classes = cx('kl-rating', `kl-rating--${tamanho}`, icone === 'heart' && 'kl-rating--heart', ocupado && 'is-ocupado', className);

  if (somenteLeitura)
    return (
      <span className={classes} role="img" aria-label={`${rotulo}: ${interpolate(t.avaliacao.de, { valor: fmt(valor), max })}`}>
        <span className="kl-rating-stars">{estrelas}</span>
      </span>
    );

  // hidden radios: arrows, Tab and screen readers work without extra code
  const opcoes: number[] = [];
  for (let v = passo; v <= max; v += passo) opcoes.push(v);

  return (
    <span className={classes}>
      <span className="kl-rating-stars" role="radiogroup" aria-label={rotulo} aria-busy={ocupado || undefined} onMouseLeave={() => passar(null)}>
        {estrelas}
        <span className="kl-sr">
          {opcoes.map((v) => (
            <label key={v}>
              <input
                type="radio"
                name={nome}
                value={v}
                checked={valor === v}
                disabled={ocupado}
                onChange={() => escolher(v)}
                onFocus={() => setSob(null)}
              />
              {interpolate(t.avaliacao.de, { valor: fmt(v), max })}
            </label>
          ))}
        </span>
      </span>
      {ocupado ? (
        <span className="kl-rating-msg" role="status">
          {textoOcupado}
        </span>
      ) : (
        mensagem && <span className="kl-rating-msg">{mensagem}</span>
      )}
      {limpavel && valor > 0 && !ocupado && (
        <button type="button" className="kl-rating-clear" onClick={() => escolher(0)}>
          Limpar
        </button>
      )}
    </span>
  );
}
