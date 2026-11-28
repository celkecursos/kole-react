import type { Option } from './types';

/** Unidade federativa: sigla + nome. */
export interface BrState {
  uf: string;
  description: string;
}

/** Os 26 estados + o Distrito Federal, em ordem alfabética da sigla. */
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

/** Só as siglas, derivadas de `BR_STATES`. */
export const BR_STATE_CODES: readonly string[] = BR_STATES.map((e) => e.uf);

/** Opções prontas para select: valor = sigla, rótulo = "PR — Paraná". */
export const BR_STATE_OPTIONS: readonly Option[] = BR_STATES.map((e) => ({ value: e.uf, label: `${e.uf} — ${e.description}` }));

/** Tipo de pessoa no formato rótulo/valor. `F`/`J` é a convenção comum dos backends. */
export const PERSON_TYPES: readonly Option<'F' | 'J'>[] = [
  { label: 'Física', value: 'F' },
  { label: 'Jurídica', value: 'J' },
];
