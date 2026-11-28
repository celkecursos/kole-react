import { BR_STATES, PERSON_TYPES } from '../../utils/constants';
import { SelectField, MultiSelectField, type MultiSelectFieldProps, type SelectFieldProps } from '../SelectField/SelectField';

type SemOpcoes<P> = Omit<P, 'options'>;

export interface StateFieldProps extends SemOpcoes<SelectFieldProps<string>> {
  /** `initials` = "PR" · `full` = "PR — Paraná" (padrão). */
  display?: 'abbr' | 'full';
}

const opcoesUf = (exibicao: StateFieldProps['display']) =>
  BR_STATES.map((e) => ({ value: e.uf, label: exibicao === 'abbr' ? e.uf : `${e.uf} — ${e.description}` }));

/** UF (estado) a partir de `BR_STATES`; o valor é a sigla. */
export function StateField({ display: exibicao = 'full', withSearch: comBusca = true, placeholder = 'UF', ...p }: StateFieldProps) {
  return <SelectField<string> options={opcoesUf(exibicao)} withSearch={comBusca} placeholder={placeholder} {...p} />;
}

export interface MultiStateFieldProps extends SemOpcoes<MultiSelectFieldProps<string>> {
  display?: 'abbr' | 'full';
}

/** Várias UFs; o valor é a lista de siglas. */
export function MultiStateField({ display: exibicao = 'full', withSearch: comBusca = true, placeholder = 'UFs', ...p }: MultiStateFieldProps) {
  return <MultiSelectField<string> options={opcoesUf(exibicao)} withSearch={comBusca} placeholder={placeholder} {...p} />;
}

export type PersonTypeFieldProps = SemOpcoes<SelectFieldProps<'F' | 'J'>>;

/** Pessoa física (`F`) ou jurídica (`J`). */
export function PersonTypeField({ placeholder, ...p }: PersonTypeFieldProps) {
  // sem placeholder, o CampoSelect usa o "Selecione" do idioma ativo
  return <SelectField<'F' | 'J'> options={[...PERSON_TYPES]} placeholder={placeholder} {...p} />;
}
