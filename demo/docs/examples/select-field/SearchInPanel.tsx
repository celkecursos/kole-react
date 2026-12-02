import { useState } from 'react';
import { SelectField, type Option } from '../../../../src';

// a long list of codes + descriptions (in the app, e.g. the NBS service table)
const SERVICES: Option[] = [
  ['122011100', 'Serviços de educação infantil em creches'],
  ['122011200', 'Serviços de educação infantil em pré-escolas'],
  ['122011900', 'Serviços de educação infantil não classificados em subposições anteriores'],
  ['122020000', 'Serviços de educação técnica de nível médio'],
  ['122051100', 'Serviços de educação com enfoque cultural'],
  ['122051200', 'Serviços de educação desportiva e recreacional'],
  ['122051300', 'Serviços de educação em línguas estrangeiras e de sinais'],
  ['122051900', 'Outros serviços de educação, inclusive treinamento, não classificados em subposições anteriores'],
  ['123011000', 'Serviços de consultoria em gestão financeira'],
  ['123012000', 'Serviços de consultoria em gestão de recursos humanos'],
  ['124010000', 'Serviços de contabilidade e auditoria'],
  ['125010000', 'Serviços de publicidade e propaganda'],
].map(([code, name]) => ({ value: code, label: `${code} - ${name}` }));

export default function Example() {
  const [service, setService] = useState<string | null>(null);

  return (
    // withSearch="panel": the field stays closed; the search box opens at the top of the list
    // and the part that matches is underlined (accents and case don't matter)
    <SelectField
      label="Item da NBS correspondente ao serviço prestado"
      required
      withSearch="panel"
      options={SERVICES}
      value={service}
      onChange={setService}
    />
  );
}
