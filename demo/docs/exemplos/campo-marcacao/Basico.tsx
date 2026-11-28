import { useState } from 'react';
import { CheckboxField } from '../../../../src';

export default function Exemplo() {
  const [termos, setTermos] = useState(false);
  const [avisos, setAvisos] = useState(true);
  const [ativo, setAtivo] = useState(true);

  return (
    <div className="demo-pilha-p">
      <CheckboxField label="Li e aceito os termos de uso" required value={termos} onChange={setTermos} />
      <CheckboxField label="Receber avisos por e-mail" tooltip="Pedidos, pagamentos e entregas." value={avisos} onChange={setAvisos} />
      {/* chave: liga/desliga com efeito imediato */}
      <CheckboxField label="Produto ativo no catálogo" appearance="switch" value={ativo} onChange={setAtivo} />
      <CheckboxField label="Desabilitado" value disabled />
    </div>
  );
}
