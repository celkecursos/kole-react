import { useState } from 'react';
import { KanbanCard, Kanban, useConfirm, useToast, type KanbanColumn, type Priority } from '../../../../src';

interface Card {
  id: string;
  title: string;
  priority?: Priority;
  due?: string;
}

const INITIAL: KanbanColumn<Card>[] = [
  {
    id: 'todo',
    title: 'A fazer',
    color: 'neutral',
    items: [
      { id: '1', title: 'Conferir o estoque', priority: 'medium' },
      { id: '2', title: 'Emitir as notas do dia', priority: 'high' },
    ],
  },
  { id: 'in-progress', title: 'Em andamento', color: 'info', limit: 2, items: [{ id: '3', title: 'Responder os clientes' }] },
  { id: 'done', title: 'Concluído', color: 'success', items: [] },
];

let seq = 10;

export default function Example() {
  const [columns, setColumns] = useState(INITIAL);
  const confirm = useConfirm();
  const toast = useToast();
  const change = (id: string, f: (c: KanbanColumn<Card>) => KanbanColumn<Card>) => setColumns((cs) => cs.map((c) => (c.id === id ? f(c) : c)));

  return (
    <Kanban
      columns={columns}
      // while dragging, the board shows the preview; onChange arrives once, on drop
      onChange={setColumns}
      // save to the server here: the card, where it came from and where it went
      onDrop={({ item, to: dest }) => toast.info(`${item.title} → ${dest.column}, posição ${dest.index + 1}`)}
      onColumnDrop={({ column, to: dest }) => toast.info(`Coluna ${column.title} na posição ${dest + 1}`)}
      itemName={(c) => c.title}
      renderCard={(c, handleNode) => <KanbanCard title={c.title} priority={c.priority} dueDate={c.due} handle={handleNode} />}
      onCardAdd={(columnId, title) => change(columnId, (c) => ({ ...c, items: [...c.items, { id: String(++seq), title }] }))}
      onColumnAdd={(title) => setColumns((cs) => [...cs, { id: `col-${++seq}`, title, items: [] }])}
      onColumnRename={(id, title) => change(id, (c) => ({ ...c, title }))}
      onColumnCollapse={(id, collapsed) => change(id, (c) => ({ ...c, collapsed }))}
      onColumnDelete={async (id) => {
        const col = columns.find((c) => c.id === id)!;
        if (await confirm.remove({ title: `Excluir a coluna "${col.title}"?`, acceptLabel: 'Excluir' }))
          setColumns((cs) => cs.filter((c) => c.id !== id));
      }}
    />
  );
}
