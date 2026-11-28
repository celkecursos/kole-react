import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './Carousel.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface CarouselSlide {
  image: string;
  alt: string;
  title?: ReactNode;
  description?: ReactNode;
  /** Tempo deste slide, em ms (sobrepõe o `range` do carrossel). */
  range?: number;
}

export interface CarouselProps {
  slides: CarouselSlide[];
  /** Nome do carrossel para leitor de tela. */
  label: string;
  /** Avança sozinho. Desligado para quem prefere menos movimento. */
  autoplay?: boolean;
  /** Tempo de cada slide, em ms. */
  range?: number;
  /** Setas de anterior/próximo. */
  controls?: boolean;
  /** Tracinhos que levam a cada slide. */
  indicators?: boolean;
  /** `slide` (padrão) ou `fade`. */
  transition?: 'slide' | 'fade';
  /** Controles e legendas escuros, para imagens claras. */
  dark?: boolean;
  /** Arrastar para os lados no toque/mouse troca o slide. */
  drag?: boolean;
  /** Proporção da área (ex.: `'16 / 9'`). */
  ratio?: string;
  className?: string;
}

const prefereMenosMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Carrossel de imagens com legendas, setas, indicadores e avanço automático. */
export function Carousel({
  slides,
  label: rotulo,
  autoplay: automatico = true,
  range: intervalo = 5000,
  controls: controles = false,
  indicators: indicadores = false,
  transition: transicao = 'slide',
  dark: escuro = false,
  drag: arrastar = true,
  ratio: proporcao = '16 / 10',
  className,
}: CarouselProps) {
  const t = useMessages();
  const n = slides.length;
  const [atual, setAtual] = useState(0);
  const [pausadoUsuario, setPausadoUsuario] = useState(() => prefereMenosMovimento());
  const [pausadoHover, setPausadoHover] = useState(false);
  const inicioArraste = useRef<number | null>(null);

  const ir = useCallback((i: number) => setAtual(((i % n) + n) % n), [n]);
  // a partir do estado mais recente: cliques seguidos não usam um índice velho
  const proximo = useCallback(() => setAtual((a) => (a + 1) % n), [n]);
  const anterior = () => setAtual((a) => (a - 1 + n) % n);

  const rodando = automatico && !pausadoUsuario && !pausadoHover && n > 1;
  useEffect(() => {
    if (!rodando) return;
    const t = window.setTimeout(proximo, slides[atual]?.range ?? intervalo);
    return () => window.clearTimeout(t);
  }, [rodando, proximo, atual, slides, intervalo]);

  const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') proximo();
    else if (e.key === 'ArrowLeft') anterior();
    else return;
    e.preventDefault();
  };

  const aoPressionar = (e: PointerEvent) => {
    if (arrastar) inicioArraste.current = e.clientX;
  };
  const aoSoltar = (e: PointerEvent) => {
    const x0 = inicioArraste.current;
    inicioArraste.current = null;
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (dx < -40) proximo();
    else if (dx > 40) anterior();
  };

  return (
    <section
      className={cx('kl-carousel', `kl-carousel--${transicao}`, escuro && 'kl-carousel--dark', !arrastar && 'kl-carousel--no-drag', className)}
      aria-roledescription="carrossel"
      aria-label={rotulo}
      onMouseEnter={() => setPausadoHover(true)}
      onMouseLeave={() => setPausadoHover(false)}
      onFocus={() => setPausadoHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setPausadoHover(false)}
      onKeyDown={aoTeclar}
    >
      <div
        className="kl-carousel-viewport"
        style={{ aspectRatio: proporcao }}
        // anúncio só quando a troca vem do usuário: com avanço automático, silêncio
        aria-live={rodando ? 'off' : 'polite'}
        onPointerDown={aoPressionar}
        onPointerUp={aoSoltar}
        onPointerCancel={() => (inicioArraste.current = null)}
      >
        <div className="kl-carousel-track" style={transicao === 'slide' ? { transform: `translateX(${-atual * 100}%)` } : undefined}>
          {slides.map((s, i) => (
            <div
              key={i}
              className={cx('kl-carousel-slide', i === atual && 'is-atual')}
              role="group"
              aria-roledescription="slide"
              aria-label={interpolate(t.carrossel.posicao, { n: i + 1, total: n })}
              inert={i !== atual}
            >
              <img src={s.image} alt={s.alt} draggable={false} />
              {(s.title || s.description) && (
                <div className="kl-carousel-legend">
                  {s.title && <strong>{s.title}</strong>}
                  {s.description && <span>{s.description}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {controles && n > 1 && (
        <>
          <button type="button" className="kl-carousel-arrow kl-carousel-arrow--prev" aria-label={t.carrossel.anterior} onClick={anterior}>
            <Icon icon="chevron-left" />
          </button>
          <button type="button" className="kl-carousel-arrow kl-carousel-arrow--next" aria-label={t.carrossel.proximo} onClick={proximo}>
            <Icon icon="chevron-right" />
          </button>
        </>
      )}
      {indicadores && n > 1 && (
        <div className="kl-carousel-indicators">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={cx('kl-carousel-indicator', i === atual && 'is-atual')}
              aria-label={interpolate(t.carrossel.irPara, { n: i + 1 })}
              aria-current={i === atual ? 'true' : undefined}
              onClick={() => ir(i)}
            />
          ))}
        </div>
      )}
      {automatico && n > 1 && (
        <button
          type="button"
          className="kl-carousel-pause"
          aria-label={pausadoUsuario ? t.carrossel.retomar : t.carrossel.pausar}
          onClick={() => setPausadoUsuario((p) => !p)}
        >
          <Icon icon={pausadoUsuario ? 'play' : 'pause'} />
        </button>
      )}
    </section>
  );
}
