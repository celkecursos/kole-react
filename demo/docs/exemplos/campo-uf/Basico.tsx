import { useState } from 'react';
import { CityField, PersonTypeField, StateField, MultiStateField, type City } from '../../../../src';

const MUNICIPIOS: Record<string, string[]> = {
  PR: ['Curitiba', 'Londrina', 'Maringá', 'Cascavel', 'Ponta Grossa'],
  SC: ['Florianópolis', 'Joinville', 'Blumenau', 'Chapecó'],
};

// no app: a API de municípios do IBGE ou a do próprio sistema
const buscarPorUf = (uf: string) =>
  Promise.resolve<City[]>((MUNICIPIOS[uf] ?? []).map((nome, i) => ({ id: `${uf}-${i}`, name: nome })));

export default function Exemplo() {
  const [uf, setUf] = useState<string | null>('PR');
  const [cidade, setCidade] = useState<City | string | null>(null);
  const [ufs, setUfs] = useState<string[]>(['PR', 'SC']);
  const [pessoa, setPessoa] = useState<'F' | 'J' | null>('F');

  return (
    <div className="demo-grade-2">
      <StateField
        label="UF"
        value={uf}
        onChange={(v) => {
          setUf(v);
          setCidade(null);
        }}
      />
      <CityField label="Cidade" uf={uf ?? ''} searchByState={buscarPorUf} value={cidade} onChange={setCidade} />
      <MultiStateField label="UFs de atuação" display="abbr" value={ufs} onChange={setUfs} clearButton />
      <PersonTypeField label="Tipo de pessoa" value={pessoa} onChange={setPessoa} />
    </div>
  );
}
