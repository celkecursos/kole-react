/** Fonte única de severidades; cada componente usa um recorte dela. */
export const SEVERITIES = ['primary', 'success', 'warning', 'danger', 'info', 'neutral'] as const;

export type FullSeverity = (typeof SEVERITIES)[number];

const CORES: Record<FullSeverity, string> = {
  primary: 'var(--primary)',
  success: 'var(--success-solid)',
  warning: 'var(--warning-solid)',
  danger: 'var(--danger-solid)',
  info: 'var(--info-solid)',
  neutral: 'var(--t3)',
};

/** Cor SÓLIDA da severidade (`var(--token)`) — para filete, tile ou marcador fora de um selo. */
export function severityColor(sev: FullSeverity): string {
  return CORES[sev];
}

/** O texto é um dos nomes de severidade? */
export function isSeverity(valor: string): valor is FullSeverity {
  return (SEVERITIES as readonly string[]).includes(valor);
}
