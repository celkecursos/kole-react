/** Single source of severities; each component uses a subset of it. */
export const SEVERITIES = ['primary', 'success', 'warning', 'danger', 'info', 'neutral'] as const;

export type FullSeverity = (typeof SEVERITIES)[number];

const COLORS: Record<FullSeverity, string> = {
  primary: 'var(--primary)',
  success: 'var(--success-solid)',
  warning: 'var(--warning-solid)',
  danger: 'var(--danger-solid)',
  info: 'var(--info-solid)',
  neutral: 'var(--t3)',
};

/** SOLID severity color (`var(--token)`) — for a rule, tile or marker outside a badge. */
export function severityColor(sev: FullSeverity): string {
  return COLORS[sev];
}

/** Is the text one of the severity names? */
export function isSeverity(value: string): value is FullSeverity {
  return (SEVERITIES as readonly string[]).includes(value);
}
