import { useState } from 'react';
import { Card, DragBoard, type DragColumn } from '../../../../src';

interface Item {
  id: string;
  name: string;
}

const INITIAL: DragColumn<Item>[] = [
  { id: 'inbox', title: 'Entrada', items: [{ id: 'a', name: 'Pedido 1042' }, { id: 'b', name: 'Pedido 1043' }, { id: 'c', name: 'Pedido 1044' }] },
  { id: 'picking', title: 'Separação', items: [{ id: 'd', name: 'Pedido 1040' }] },
  { id: 'shipping', title: 'Envio', items: [] },
  { id: 'delivered', title: 'Entregue', items: [{ id: 'e', name: 'Pedido 1031' }] },
];

export default function Example() {
  const [columns, setColumns] = useState(INITIAL);
  const [log, setLog] = useState('Arraste um pedido ou uma coluna.');

  return (
    <div className="demo-stack">
      <DragBoard
        layout="band"
        columnWidth="13rem"
        columns={columns}
        onChange={setColumns}
        // once, on drop: what the server needs to save
        onDrop={({ item, from: de, to: dest }) => setLog(`${item.name}: ${de.column} → ${dest.column} (posição ${dest.index + 1})`)}
        // target rule: what was delivered doesn't come back
        canDrop={(_item, dest, de) => de.column !== 'delivered' || dest.column === 'delivered'}
        draggableColumns
        onColumnDrop={({ column, to: dest }) => setLog(`Coluna ${column.title} na posição ${dest + 1}`)}
        columnHeader={(c, handleNode) => (
          <strong className="demo-line">
            {handleNode}
            {c.title} ({c.items.length})
          </strong>
        )}
        itemName={(i) => i.name}
        renderItem={(i, handleNode) => (
          <Card title={i.name} tools={handleNode}>
            Cliente final
          </Card>
        )}
      />
      <small aria-live="polite">{log}</small>
    </div>
  );
}
