import { DropdownMenu, useToast, type DropdownMenuItem } from '../../../../src';

const ITEMS: DropdownMenuItem[] = [
  { type: 'title', label: 'Pedido' },
  { id: 'duplicate', label: 'Duplicar', icon: 'copy' },
  { id: 'print', label: 'Imprimir', icon: 'printer', extra: 'Ctrl P' },
  { type: 'divider' },
  { id: 'delete', label: 'Excluir', icon: 'trash-2' },
];

export default function Example() {
  const toast = useToast();
  const choose = (id: string) => toast.info(`Escolheu: ${id}`);

  return (
    <div className="demo-line">
      <DropdownMenu label="Ações" items={ITEMS} onSelect={choose} />
      <DropdownMenu label="Opções" appearance="outline" severity="secondary" items={ITEMS} onSelect={choose} />
      {/* icon only: give it a name with aria-label */}
      <DropdownMenu icon="ellipsis-vertical" aria-label="Mais ações" appearance="text" noArrow items={ITEMS} onSelect={choose} />
    </div>
  );
}
