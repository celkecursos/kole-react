/** Severidade de situação (selo, alerta, toast). */
export type Severity = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

/** Opção de select/escolha. */
export interface Option<V = string> {
  value: V;
  label: string;
  disabled?: boolean;
}
