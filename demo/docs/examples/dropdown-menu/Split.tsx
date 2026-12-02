import { DropdownMenu, useToast } from '../../../../src';

export default function Example() {
  const toast = useToast();

  return (
    // split: the main action is separate from the arrow that opens the menu
    <DropdownMenu
      label="Salvar"
      icon="save"
      split
      onMainClick={() => toast.success('Salvo')}
      items={[
        { id: 'save-new', label: 'Salvar e criar outro' },
        { id: 'save-close', label: 'Salvar e fechar' },
      ]}
      onSelect={(id) => toast.success(id)}
    />
  );
}
