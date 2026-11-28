import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Status.css';

export interface StatusProps {
  label: string;
  severity?: Severity;
  icon?: IconProp;
  className?: string;
}

/** Status badge (Active, Pending, Cancelled…). */
export function Status({ label: rotulo, severity: severidade = 'neutral', icon: icone, className }: StatusProps) {
  return (
    <span className={cx('kl-status', className)} data-sev={severidade}>
      <Icon icon={icone} />
      <span>{rotulo}</span>
    </span>
  );
}
