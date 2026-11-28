import { cx } from '../../utils/cx';
import './LicensePlate.css';

export interface LicensePlateProps {
  /** Número da placa (ex.: `QBX-7H42`) — sempre exibido em maiúsculas. */
  number: string;
  /** UF da faixa superior (padrão: PR). */
  uf?: string;
  className?: string;
}

/** Arte da placa de veículo (faixa BRASIL/UF + número), só leitura. */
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
