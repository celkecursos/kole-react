import { BR_STATES, PERSON_TYPES } from '../../utils/constants';
import { SelectField, MultiSelectField, type MultiSelectFieldProps, type SelectFieldProps } from '../SelectField/SelectField';

type SemOpcoes<P> = Omit<P, 'options'>;

export interface StateFieldProps extends SemOpcoes<SelectFieldProps<string>> {
  /** `initials` = "PR" · `full` = "PR — Paraná" (default). */
  display?: 'abbr' | 'full';
}

const opcoesUf = (exibicao: StateFieldProps['display']) =>
  BR_STATES.map((e) => ({ value: e.uf, label: exibicao === 'abbr' ? e.uf : `${e.uf} — ${e.description}` }));

/** State (UF) from `BR_STATES`; the value is the abbreviation. */
export function StateField({ display: exibicao = 'full', withSearch: comBusca = true, placeholder = 'UF', ...p }: StateFieldProps) {
  return <SelectField<string> options={opcoesUf(exibicao)} withSearch={comBusca} placeholder={placeholder} {...p} />;
}

export interface MultiStateFieldProps extends SemOpcoes<MultiSelectFieldProps<string>> {
  display?: 'abbr' | 'full';
}

/** Several states; the value is the list of abbreviations. */
export function MultiStateField({ display: exibicao = 'full', withSearch: comBusca = true, placeholder = 'UFs', ...p }: MultiStateFieldProps) {
  return <MultiSelectField<string> options={opcoesUf(exibicao)} withSearch={comBusca} placeholder={placeholder} {...p} />;
}

export type PersonTypeFieldProps = SemOpcoes<SelectFieldProps<'F' | 'J'>>;

/** Individual (`F`) or legal entity (`J`). */
export function PersonTypeField({ placeholder, ...p }: PersonTypeFieldProps) {
  // without a placeholder, SelectField uses the active language's "Select"
  return <SelectField<'F' | 'J'> options={[...PERSON_TYPES]} placeholder={placeholder} {...p} />;
}
