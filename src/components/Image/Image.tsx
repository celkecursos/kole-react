import type { CSSProperties, ImgHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Image.css';

/** `square` · `rounded` = cantos do card · `circle` = pílula/círculo. */
export type ImageCorners = 'square' | 'rounded' | 'circle';
/** `left`/`right` = flutua com o texto em volta · `center` = bloco centralizado. */
export type ImageAlign = 'left' | 'center' | 'right';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'width'> {
  src: string;
  /** Texto alternativo. Use `''` só para imagem decorativa. */
  alt: string;
  /** Encolhe para caber no container (largura máx. 100%). Padrão: true. */
  responsive?: boolean;
  corners?: ImageCorners;
  /** Moldura de miniatura: borda fina e respiro em volta. */
  thumbnail?: boolean;
  align?: ImageAlign;
  /** Recorta na proporção dada (ex.: `'1 / 1'`, `'16 / 9'`) sem distorcer. */
  ratio?: string;
  /** Largura (ex.: `'12rem'`, `'50%'`). */
  width?: string;
}

/** Imagem responsiva com cantos, miniatura, recorte e alinhamento. */
export function Image({
  responsive: responsiva = true,
  corners: cantos = 'square',
  thumbnail: miniatura = false,
  align: alinhamento,
  ratio: proporcao,
  width: largura,
  loading = 'lazy',
  className,
  style,
  ...resto
}: ImageProps) {
  return (
    <img
      loading={loading}
      className={cx(
        'kl-img',
        responsiva && 'kl-img--responsive',
        cantos !== 'square' && `kl-img--${cantos}`,
        miniatura && 'kl-img--thumbnail',
        alinhamento && `kl-img--${alinhamento}`,
        proporcao && 'kl-img--crop',
        className,
      )}
      style={{ aspectRatio: proporcao, width: largura, ...style }}
      {...resto}
    />
  );
}

export interface FigureProps {
  src: string;
  alt: string;
  /** Legenda abaixo da imagem. */
  legend?: ReactNode;
  legendAlign?: 'start' | 'center' | 'end';
  corners?: ImageCorners;
  thumbnail?: boolean;
  ratio?: string;
  /** Posição da figura inteira (imagem + legenda). */
  align?: ImageAlign;
  /** Largura da figura (ex.: `'14rem'`). */
  width?: string;
  className?: string;
  style?: CSSProperties;
}

/** Imagem com legenda (`<figure>` + `<figcaption>`). */
export function Figure({
  src,
  alt,
  legend: legenda,
  legendAlign: alinhamentoLegenda = 'start',
  corners: cantos = 'rounded',
  thumbnail: miniatura,
  ratio: proporcao,
  align: alinhamento,
  width: largura,
  className,
  style,
}: FigureProps) {
  return (
    <figure className={cx('kl-figure', alinhamento && `kl-figure--${alinhamento}`, className)} style={{ width: largura, ...style }}>
      <Image src={src} alt={alt} corners={cantos} thumbnail={miniatura} ratio={proporcao} width="100%" />
      {legenda && <figcaption className={cx('kl-figure-legend', alinhamentoLegenda !== 'start' && `kl-figure-legend--${alinhamentoLegenda}`)}>{legenda}</figcaption>}
    </figure>
  );
}
