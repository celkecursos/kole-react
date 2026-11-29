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
  responsive: responsive = true,
  corners: corners = 'square',
  thumbnail: thumbnail = false,
  align,
  ratio,
  width,
  loading = 'lazy',
  className,
  style,
  ...rest
}: ImageProps) {
  return (
    <img
      loading={loading}
      className={cx(
        'kl-img',
        responsive && 'kl-img--responsive',
        corners !== 'square' && `kl-img--${corners}`,
        thumbnail && 'kl-img--thumbnail',
        align && `kl-img--${align}`,
        ratio && 'kl-img--crop',
        className,
      )}
      style={{ aspectRatio: ratio, width, ...style }}
      {...rest}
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
  legend,
  legendAlign: legendAlign = 'start',
  corners: corners = 'rounded',
  thumbnail,
  ratio,
  align,
  width,
  className,
  style,
}: FigureProps) {
  return (
    <figure className={cx('kl-figure', align && `kl-figure--${align}`, className)} style={{ width, ...style }}>
      <Image src={src} alt={alt} corners={corners} thumbnail={thumbnail} ratio={ratio} width="100%" />
      {legend && <figcaption className={cx('kl-figure-legend', legendAlign !== 'start' && `kl-figure-legend--${legendAlign}`)}>{legend}</figcaption>}
    </figure>
  );
}
