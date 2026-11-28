import { cx } from '../../utils/cx';
import './LicensePlate.css';

export interface LicensePlateProps {
  /** Plate number (e.g. `QBX-7H42`) — always shown in uppercase. */
  number: string;
  /** State on the top strip (default: PR). */
  uf?: string;
  className?: string;
}

/** Vehicle license plate art (BRASIL/state strip + number), read only. */
export function LicensePlate({ number: numero, uf = 'PR', className }: LicensePlateProps) {
  const n = (numero ?? '').toUpperCase();
  const u = (uf ?? '').toUpperCase();
  return (
    <span className={cx('kl-plate', className)} role="img" aria-label={`Placa ${n}${u ? `, ${u}` : ''}`}>
      <span className="kl-plate-band" aria-hidden="true">
        <span>BRASIL</span>
        {u && <span className="kl-plate-uf">{u}</span>}
      </span>
      <span className="kl-plate-number" aria-hidden="true">
        {n}
      </span>
    </span>
  );
}
