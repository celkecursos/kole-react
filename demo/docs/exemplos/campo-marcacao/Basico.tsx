import { useState } from 'react';
import { CheckboxField } from '../../../../src';

export default function Example() {
  const [terms, setTerms] = useState(false);
  const [warnings, setWarnings] = useState(true);
  const [active, setActive] = useState(true);

  return (
    <div className="demo-pilha-p">
      <CheckboxField label="Li e aceito os termos de uso" required value={terms} onChange={setTerms} />
      <CheckboxField label="Receber avisos por e-mail" tooltip="Pedidos, pagamentos e entregas." value={warnings} onChange={setWarnings} />
      {/* switch: on/off with immediate effect */}
      <CheckboxField label="Produto ativo no catálogo" appearance="switch" value={active} onChange={setActive} />
      <CheckboxField label="Desabilitado" value disabled />
    </div>
  );
}
