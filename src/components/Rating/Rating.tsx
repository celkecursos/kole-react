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
  onChange?: (value: number) => void | Promise<unknown>;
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
  onHover?: (value: number | null) => void;
  /** Button to clear the rating. */
  clearable?: boolean;
  /** Text while `onChange` hasn't finished. */
  busyText?: string;
  className?: string;
}


/** Star (or heart) rating: editable, with half stars, or read only. */
export function Rating({
  value,
  onChange,
  max = 5,
  step: step = 1,
  readOnly: readOnly = false,
  label: labelText,
  icon: icon = 'star',
  size: size = 'medium',
  messages,
  onHover,
  clearable: clearable = false,
  busyText: busyTextProp,
  className,
}: RatingProps) {
  const t = useMessages();
  const language = useLanguage();
  const busyText = busyTextProp ?? t.rating.saving;
  const fmt = (v: number) => numberFormat(language, { maximumFractionDigits: 1 }).format(v);
  const name = useId();
  const [hoverValue, setHovered] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = hoverValue ?? value;
  const blocked = readOnly || busy;

  const select = async (v: number) => {
    if (blocked) return;
    const r = onChange?.(v);
    if (r instanceof Promise) {
      setBusy(true);
      try {
        await r;
      } finally {
        setBusy(false);
      }
    }
  };

  // rating under the pointer: with half stars, the left half counts as x.5
  const ratingAtPointer = (e: MouseEvent<HTMLSpanElement>, i: number) => {
    if (step === 1) return i + 1;
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? i + 0.5 : i + 1;
  };
  const hover = (v: number | null) => {
    if (blocked) return;
    setHovered(v);
    onHover?.(v);
  };

  const stars = Array.from({ length: max }, (_, i) => {
    const filled = Math.max(0, Math.min(1, shown - i)) * 100;
    return (
      <span
        key={i}
        className="kl-rating-star"
        style={{ '--aval-pct': `${filled}%` } as CSSProperties}
        onMouseMove={blocked ? undefined : (e) => hover(ratingAtPointer(e, i))}
        onClick={blocked ? undefined : (e) => select(ratingAtPointer(e, i))}
        aria-hidden="true"
      >
        <Icon icon={icon} className="kl-rating-background" />
        <span className="kl-rating-full">
          <Icon icon={icon} />
        </span>
      </span>
    );
  });

  const message = messages && shown > 0 ? messages[Math.ceil(shown) - 1] : undefined;
  const classes = cx('kl-rating', `kl-rating--${size}`, icon === 'heart' && 'kl-rating--heart', busy && 'is-busy', className);

  if (readOnly)
    return (
      <span className={classes} role="img" aria-label={`${labelText}: ${interpolate(t.rating.outOf, { value: fmt(value), max })}`}>
        <span className="kl-rating-stars">{stars}</span>
      </span>
    );

  // hidden radios: arrows, Tab and screen readers work without extra code
  const options: number[] = [];
  for (let v = step; v <= max; v += step) options.push(v);

  return (
    <span className={classes}>
      <span className="kl-rating-stars" role="radiogroup" aria-label={labelText} aria-busy={busy || undefined} onMouseLeave={() => hover(null)}>
        {stars}
        <span className="kl-sr">
          {options.map((v) => (
            <label key={v}>
              <input
                type="radio"
                name={name}
                value={v}
                checked={value === v}
                disabled={busy}
                onChange={() => select(v)}
                onFocus={() => setHovered(null)}
              />
              {interpolate(t.rating.outOf, { value: fmt(v), max })}
            </label>
          ))}
        </span>
      </span>
      {busy ? (
        <span className="kl-rating-msg" role="status">
          {busyText}
        </span>
      ) : (
        message && <span className="kl-rating-msg">{message}</span>
      )}
      {clearable && value > 0 && !busy && (
        <button type="button" className="kl-rating-clear" onClick={() => select(0)}>
          Limpar
        </button>
      )}
    </span>
  );
}
