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
export function Status({ label, severity: severity = 'neutral', icon, className }: StatusProps) {
  return (
    <span className={cx('kl-status', className)} data-sev={severity}>
      <Icon icon={icon} />
      <span>{label}</span>
    </span>
  );
}
