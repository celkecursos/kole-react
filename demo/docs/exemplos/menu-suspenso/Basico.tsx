import { DropdownMenu, useToast, type DropdownMenuItem } from '../../../../src';

const ITENS: DropdownMenuItem[] = [
  { type: 'title', label: 'Pedido' },
  { id: 'duplicar', label: 'Duplicar', icon: 'copy' },
  { id: 'imprimir', label: 'Imprimir', icon: 'printer', extra: 'Ctrl P' },
  { type: 'divider' },
  { id: 'excluir', label: 'Excluir', icon: 'trash-2' },
];

export default function Exemplo() {
  const toast = useToast();
  const escolher = (id: string) => toast.info(`Escolheu: ${id}`);

  return (
    <div className="demo-linha">
      <DropdownMenu label="Ações" items={ITENS} onSelect={escolher} />
      <DropdownMenu label="Opções" appearance="outline" severity="secondary" items={ITENS} onSelect={escolher} />
      {/* icon only: give it a name with aria-label */}
      <DropdownMenu icon="ellipsis-vertical" aria-label="Mais ações" appearance="text" noArrow items={ITENS} onSelect={escolher} />
    </div>
  );
}
