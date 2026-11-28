import { useState } from 'react';
import { Picklist, type PicklistValue } from '../../../../src';

const PERMISSOES = ['Cadastrar pedido', 'Editar pedido', 'Excluir pedido', 'Aprovar desconto', 'Emitir nota fiscal', 'Ver relatórios'];

export default function Exemplo() {
  const [valor, setValor] = useState<PicklistValue<string>>({ source: PERMISSOES.slice(2), target: PERMISSOES.slice(0, 2) });

  return (
    <Picklist
      label="Permissões do perfil"
      sourceLabel="Disponíveis"
      targetLabel="Concedidas"
      filter
      value={valor}
      onChange={setValor}
    />
  );
}
