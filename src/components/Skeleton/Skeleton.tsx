import type { CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import './Skeleton.css';

export interface SkeletonProps {
  width?: string;
  height?: string;
  format?: 'rectangle' | 'circle';
  className?: string;
}

/** Loading silhouette. */
export function Skeleton({ width = '100%', height = '1rem', format = 'rectangle', className }: SkeletonProps) {
  const style: CSSProperties = { width, height };
  return <div className={cx('kl-skeleton', format === 'circle' && 'kl-skeleton--circle', className)} style={style} aria-hidden="true" />;
}
