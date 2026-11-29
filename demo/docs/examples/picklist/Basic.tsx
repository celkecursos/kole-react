import { useState } from 'react';
import { Picklist, type PicklistValue } from '../../../../src';

const PERMISSIONS = ['Cadastrar pedido', 'Editar pedido', 'Excluir pedido', 'Aprovar desconto', 'Emitir nota fiscal', 'Ver relatórios'];

export default function Example() {
  const [value, setValue] = useState<PicklistValue<string>>({ source: PERMISSIONS.slice(2), target: PERMISSIONS.slice(0, 2) });

  return (
    <Picklist
      label="Permissões do perfil"
      sourceLabel="Disponíveis"
      targetLabel="Concedidas"
      filter
      value={value}
      onChange={setValue}
    />
  );
}
