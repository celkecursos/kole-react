import { useId, useState, type CSSProperties, type MouseEvent } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './Rating.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface RatingProps {
  /** Nota atual (0 = sem nota). */
  value: number;
  /**
   * Muda a nota. Se devolver uma Promise (ex.: salvar no servidor), o
   * componente fica ocupado até ela terminar.
   */
  onChange?: (valor: number) => void | Promise<unknown>;
  /** Quantidade de estrelas. */
  max?: number;
  /** `1` = estrelas inteiras · `0.5` = meias estrelas. */
  step?: 1 | 0.5;
  /** Só mostra a nota (aceita fração, ex.: 3.7). */
  readOnly?: boolean;
  /** Nome para leitor de tela (ex.: "Avaliação do produto"). */
  label: string;
  icon?: 'star' | 'heart';
  size?: 'small' | 'medium' | 'large';
  /** Texto para cada nota inteira (índice 0 = 1 estrela), mostrado ao lado. */
  messages?: string[];
  /** Chamado ao passar o mouse (com a nota sob o ponteiro, ou `null` ao sair). */
  onHover?: (valor: number | null) => void;
  /** Botão para limpar a nota. */
  clearable?: boolean;
  /** Texto enquanto `onChange` não termina. */
  busyText?: string;
  className?: string;
}


/** Avaliação por estrelas (ou corações): editável, com meias estrelas, ou só leitura. */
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

  // nota sob o ponteiro: com meias estrelas, a metade esquerda vale x,5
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

  // rádios escondidos: setas, Tab e leitor de tela funcionam sem código extra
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
