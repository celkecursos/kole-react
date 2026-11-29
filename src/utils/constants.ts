import type { Option } from './types';

/** Unidade federativa: sigla + nome. */
export interface BrState {
  uf: string;
  description: string;
}

/** The 26 states + the Federal District, in alphabetical order of the abbreviation. */
export const BR_STATES: readonly BrState[] = [
  { uf: 'AC', description: 'Acre' },
  { uf: 'AL', description: 'Alagoas' },
  { uf: 'AM', description: 'Amazonas' },
  { uf: 'AP', description: 'Amapá' },
  { uf: 'BA', description: 'Bahia' },
  { uf: 'CE', description: 'Ceará' },
  { uf: 'DF', description: 'Distrito Federal' },
  { uf: 'ES', description: 'Espírito Santo' },
  { uf: 'GO', description: 'Goiás' },
  { uf: 'MA', description: 'Maranhão' },
  { uf: 'MG', description: 'Minas Gerais' },
  { uf: 'MS', description: 'Mato Grosso do Sul' },
  { uf: 'MT', description: 'Mato Grosso' },
  { uf: 'PA', description: 'Pará' },
  { uf: 'PB', description: 'Paraíba' },
  { uf: 'PE', description: 'Pernambuco' },
  { uf: 'PI', description: 'Piauí' },
  { uf: 'PR', description: 'Paraná' },
  { uf: 'RJ', description: 'Rio de Janeiro' },
  { uf: 'RN', description: 'Rio Grande do Norte' },
  { uf: 'RO', description: 'Rondônia' },
  { uf: 'RR', description: 'Roraima' },
  { uf: 'RS', description: 'Rio Grande do Sul' },
  { uf: 'SC', description: 'Santa Catarina' },
  { uf: 'SE', description: 'Sergipe' },
  { uf: 'SP', description: 'São Paulo' },
  { uf: 'TO', description: 'Tocantins' },
];

/** Just the abbreviations, derived from `BR_STATES`. */
export const BR_STATE_CODES: readonly string[] = BR_STATES.map((e) => e.uf);

/** Ready-made select options: value = abbreviation, label = "PR — Paraná". */
export const BR_STATE_OPTIONS: readonly Option[] = BR_STATES.map((e) => ({ value: e.uf, label: `${e.uf} — ${e.description}` }));

/** Person type as label/value. `F`/`J` is the common backend convention. */
export const PERSON_TYPES: readonly Option<'F' | 'J'>[] = [
  { label: 'Física', value: 'F' },
  { label: 'Jurídica', value: 'J' },
];
