/** Status severity (badge, alert, toast). */
export type Severity = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

/** Select/choice option. */
export interface Option<V = string> {
  value: V;
  label: string;
  disabled?: boolean;
}
