import { useState } from 'react';
import { CityField, PersonTypeField, StateField, MultiStateField, type City } from '../../../../src';

const CITIES: Record<string, string[]> = {
  PR: ['Curitiba', 'Londrina', 'Maringá', 'Cascavel', 'Ponta Grossa'],
  SC: ['Florianópolis', 'Joinville', 'Blumenau', 'Chapecó'],
};

// in the app: IBGE's city API or the system's own
const searchByState = (uf: string) =>
  Promise.resolve<City[]>((CITIES[uf] ?? []).map((name, i) => ({ id: `${uf}-${i}`, name })));

export default function Example() {
  const [uf, setUf] = useState<string | null>('PR');
  const [city, setCity] = useState<City | string | null>(null);
  const [states, setStates] = useState<string[]>(['PR', 'SC']);
  const [person, setPerson] = useState<'F' | 'J' | null>('F');

  return (
    <div className="demo-grade-2">
      <StateField
        label="UF"
        value={uf}
        onChange={(v) => {
          setUf(v);
          setCity(null);
        }}
      />
      <CityField label="Cidade" uf={uf ?? ''} searchByState={searchByState} value={city} onChange={setCity} />
      <MultiStateField label="UFs de atuação" display="abbr" value={states} onChange={setStates} clearButton />
      <PersonTypeField label="Tipo de pessoa" value={person} onChange={setPerson} />
    </div>
  );
}
