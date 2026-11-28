import { DropdownMenu, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();

  return (
    // dividido: a ação principal fica separada da seta que abre o menu
    <DropdownMenu
      label="Salvar"
      icon="save"
      split
      onMainClick={() => toast.success('Salvo')}
      items={[
        { id: 'salvar-novo', label: 'Salvar e criar outro' },
        { id: 'salvar-fechar', label: 'Salvar e fechar' },
      ]}
      onSelect={(id) => toast.success(id)}
    />
  );
}
