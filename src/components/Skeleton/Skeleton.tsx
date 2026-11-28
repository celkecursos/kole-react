import type { CSSProperties } from 'react';
import { cx } from '../../utils/cx';
import './Skeleton.css';

export interface SkeletonProps {
  width?: string;
  height?: string;
  format?: 'rectangle' | 'circle';
  className?: string;
}

/** Silhueta de carregamento. */
export function Skeleton({ width: largura = '100%', height: altura = '1rem', format: formato = 'rectangle', className }: SkeletonProps) {
  const estilo: CSSProperties = { width: largura, height: altura };
  return <div className={cx('kl-skeleton', formato === 'circle' && 'kl-skeleton--circle', className)} style={estilo} aria-hidden="true" />;
}
