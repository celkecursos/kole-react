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
  /** Duration of this slide, in ms (overrides the carousel's `range`). */
  range?: number;
}

export interface CarouselProps {
  slides: CarouselSlide[];
  /** Carousel name for screen readers. */
  label: string;
  /** Advances on its own. Off for people who prefer reduced motion. */
  autoplay?: boolean;
  /** Duration of each slide, in ms. */
  range?: number;
  /** Previous/next arrows. */
  controls?: boolean;
  /** Dashes that take you to each slide. */
  indicators?: boolean;
  /** `slide` (default) or `fade`. */
  transition?: 'slide' | 'fade';
  /** Dark controls and captions, for light images. */
  dark?: boolean;
  /** Dragging sideways with touch/mouse changes the slide. */
  drag?: boolean;
  /** Aspect ratio of the area (e.g. `'16 / 9'`). */
  ratio?: string;
  className?: string;
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Image carousel with captions, arrows, indicators and autoplay. */
export function Carousel({
  slides,
  label,
  autoplay: autoplay = true,
  range: range = 5000,
  controls: controls = false,
  indicators: indicators = false,
  transition: transition = 'slide',
  dark: dark = false,
  drag: drag = true,
  ratio: ratio = '16 / 10',
  className,
}: CarouselProps) {
  const t = useMessages();
  const n = slides.length;
  const [current, setCurrent] = useState(0);
  const [userPaused, setUserPaused] = useState(() => prefersReducedMotion());
  const [hoverPaused, setHoverPaused] = useState(false);
  const dragStart = useRef<number | null>(null);

  const go = useCallback((i: number) => setCurrent(((i % n) + n) % n), [n]);
  // from the latest state: rapid clicks don't use a stale index
  const next = useCallback(() => setCurrent((a) => (a + 1) % n), [n]);
  const previous = () => setCurrent((a) => (a - 1 + n) % n);

  const running = autoplay && !userPaused && !hoverPaused && n > 1;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(next, slides[current]?.range ?? range);
    return () => window.clearTimeout(t);
  }, [running, next, current, slides, range]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') previous();
    else return;
    e.preventDefault();
  };

  const onPress = (e: PointerEvent) => {
    if (drag) dragStart.current = e.clientX;
  };
  const onDrop = (e: PointerEvent) => {
    const x0 = dragStart.current;
    dragStart.current = null;
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (dx < -40) next();
    else if (dx > 40) previous();
  };

  return (
    <section
      className={cx('kl-carousel', `kl-carousel--${transition}`, dark && 'kl-carousel--dark', !drag && 'kl-carousel--no-drag', className)}
      aria-roledescription="carrossel"
      aria-label={label}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setHoverPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setHoverPaused(false)}
      onKeyDown={onKeyDown}
    >
      <div
        className="kl-carousel-viewport"
        style={{ aspectRatio: ratio }}
        // announce only when the change comes from the user: with autoplay, silence
        aria-live={running ? 'off' : 'polite'}
        onPointerDown={onPress}
        onPointerUp={onDrop}
        onPointerCancel={() => (dragStart.current = null)}
      >
        <div className="kl-carousel-track" style={transition === 'slide' ? { transform: `translateX(${-current * 100}%)` } : undefined}>
          {slides.map((s, i) => (
            <div
              key={i}
              className={cx('kl-carousel-slide', i === current && 'is-current')}
              role="group"
              aria-roledescription="slide"
              aria-label={interpolate(t.carousel.position, { n: i + 1, total: n })}
              inert={i !== current}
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

      {controls && n > 1 && (
        <>
          <button type="button" className="kl-carousel-arrow kl-carousel-arrow--prev" aria-label={t.carousel.previous} onClick={previous}>
            <Icon icon="chevron-left" />
          </button>
          <button type="button" className="kl-carousel-arrow kl-carousel-arrow--next" aria-label={t.carousel.next} onClick={next}>
            <Icon icon="chevron-right" />
          </button>
        </>
      )}
      {indicators && n > 1 && (
        <div className="kl-carousel-indicators">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={cx('kl-carousel-indicator', i === current && 'is-current')}
              aria-label={interpolate(t.carousel.goTo, { n: i + 1 })}
              aria-current={i === current ? 'true' : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}
      {autoplay && n > 1 && (
        <button
          type="button"
          className="kl-carousel-pause"
          aria-label={userPaused ? t.carousel.resume : t.carousel.pause}
          onClick={() => setUserPaused((p) => !p)}
        >
          <Icon icon={userPaused ? 'play' : 'pause'} />
        </button>
      )}
    </section>
  );
}
