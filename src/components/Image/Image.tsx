import type { CSSProperties, ImgHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Image.css';

/** `square` · `rounded` = card corners · `circle` = pill/circle. */
export type ImageCorners = 'square' | 'rounded' | 'circle';
/** `left`/`right` = floats with the text around it · `center` = centered block. */
export type ImageAlign = 'left' | 'center' | 'right';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'width'> {
  src: string;
  /** Alternative text. Use `''` only for a decorative image. */
  alt: string;
  /** Shrinks to fit the container (max width 100%). Default: true. */
  responsive?: boolean;
  corners?: ImageCorners;
  /** Thumbnail frame: thin border and padding around it. */
  thumbnail?: boolean;
  align?: ImageAlign;
  /** Crops to the given ratio (e.g. `'1 / 1'`, `'16 / 9'`) without distortion. */
  ratio?: string;
  /** Width (e.g. `'12rem'`, `'50%'`). */
  width?: string;
}

/** Responsive image with corners, thumbnail, crop and alignment. */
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
  /** Caption below the image. */
  legend?: ReactNode;
  legendAlign?: 'start' | 'center' | 'end';
  corners?: ImageCorners;
  thumbnail?: boolean;
  ratio?: string;
  /** Position of the whole figure (image + caption). */
  align?: ImageAlign;
  /** Width of the figure (e.g. `'14rem'`). */
  width?: string;
  className?: string;
  style?: CSSProperties;
}

/** Image with a caption (`<figure>` + `<figcaption>`). */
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
