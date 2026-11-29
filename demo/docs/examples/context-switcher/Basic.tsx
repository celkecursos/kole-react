import { useState } from 'react';
import { ContextSwitcher, useToast } from '../../../../src';

export default function Example() {
  const toast = useToast();
  const [spacing, setSpacing] = useState('pessoal');
  return (
    <ContextSwitcher
      options={[
        { id: 'pessoal', name: 'Minhas finanças', description: 'Pessoal', icon: 'wallet' },
        { id: 'aurora', name: 'Estúdio Aurora', description: 'CNPJ 12.345.678/0001-90', icon: 'building-2', color: 'chart-3' },
        { id: 'filial', name: 'Aurora Filial Sul', description: 'CNPJ 12.345.678/0002-71', color: 'success' },
      ]}
      value={spacing}
      onChange={(id) => {
        setSpacing(id);
        toast.info('Espaço trocado', id);
      }}
      actions={[{ id: 'gerenciar', label: 'Gerenciar empresas', icon: 'settings' }]}
      onActionSelect={() => toast.info('Gerenciar empresas')}
    />
  );
}
