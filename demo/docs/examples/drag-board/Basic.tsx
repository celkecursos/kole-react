import { useState } from 'react';
import { Card, DragBoard, type DragColumn } from '../../../../src';

interface Task {
  id: string;
  name: string;
  assignee: string;
}

const INITIAL: DragColumn<Task>[] = [
  {
    id: 'fazer',
    title: 'A fazer',
    items: [
      { id: '1', name: 'Conferir estoque', assignee: 'Ana' },
      { id: '2', name: 'Emitir notas do dia', assignee: 'Carlos' },
    ],
  },
  { id: 'andamento', title: 'Em andamento', items: [{ id: '3', name: 'Responder clientes', assignee: 'Beatriz' }] },
  { id: 'feito', title: 'Feito', items: [] },
];

export default function Example() {
  const [columns, setColumns] = useState(INITIAL);

  return (
    <DragBoard
      columns={columns}
      onChange={setColumns}
      itemName={(t) => t.name}
      // handle = the drag button; put it wherever you want in the item
      renderItem={(t, handleNode) => (
        <Card title={t.name} tools={handleNode}>
          {t.assignee}
        </Card>
      )}
    />
  );
}
