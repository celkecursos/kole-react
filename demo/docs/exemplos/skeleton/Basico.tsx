import { Skeleton } from '../../../../src';

export default function Exemplo() {
  return (
    // the silhouette imitates the content that's arriving
    <div className="demo-linha" style={{ alignItems: 'center', gap: '0.875rem' }}>
      <Skeleton format="circle" width="3rem" height="3rem" />
      <div className="demo-pilha-p" style={{ flex: 1 }}>
        <Skeleton width="40%" height="1.125rem" />
        <Skeleton width="85%" />
        <Skeleton width="70%" />
      </div>
    </div>
  );
}
