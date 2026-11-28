import { useState } from 'react';
import { KanbanCard, Kanban, useConfirm, useToast, type KanbanColumn, type Priority } from '../../../../src';

interface Cartao {
  id: string;
  titulo: string;
  prioridade?: Priority;
  vencimento?: string;
}

const INICIAL: KanbanColumn<Cartao>[] = [
  {
    id: 'fazer',
    title: 'A fazer',
    color: 'neutral',
    items: [
      { id: '1', titulo: 'Conferir o estoque', prioridade: 'medium' },
      { id: '2', titulo: 'Emitir as notas do dia', prioridade: 'high' },
    ],
  },
  { id: 'andamento', title: 'Em andamento', color: 'info', limit: 2, items: [{ id: '3', titulo: 'Responder os clientes' }] },
  { id: 'feito', title: 'Concluído', color: 'success', items: [] },
];

let seq = 10;

export default function Exemplo() {
  const [colunas, setColunas] = useState(INICIAL);
  const confirmar = useConfirm();
  const toast = useToast();
  const mudar = (id: string, f: (c: KanbanColumn<Cartao>) => KanbanColumn<Cartao>) => setColunas((cs) => cs.map((c) => (c.id === id ? f(c) : c)));

  return (
    <Kanban
      columns={colunas}
      // while dragging, the board shows the preview; onChange arrives once, on drop
      onChange={setColunas}
      // save to the server here: the card, where it came from and where it went
      onDrop={({ item, to: para }) => toast.info(`${item.titulo} → ${para.column}, posição ${para.index + 1}`)}
      onColumnDrop={({ column: coluna, to: para }) => toast.info(`Coluna ${coluna.title} na posição ${para + 1}`)}
      itemName={(c) => c.titulo}
      renderCard={(c, alca) => <KanbanCard title={c.titulo} priority={c.prioridade} dueDate={c.vencimento} handle={alca} />}
      onCardAdd={(colunaId, titulo) => mudar(colunaId, (c) => ({ ...c, items: [...c.items, { id: String(++seq), titulo }] }))}
      onColumnAdd={(titulo) => setColunas((cs) => [...cs, { id: `col-${++seq}`, title: titulo, items: [] }])}
      onColumnRename={(id, titulo) => mudar(id, (c) => ({ ...c, title: titulo }))}
      onColumnCollapse={(id, recolhida) => mudar(id, (c) => ({ ...c, collapsed: recolhida }))}
      onColumnDelete={async (id) => {
        const col = colunas.find((c) => c.id === id)!;
        if (await confirmar.remove({ title: `Excluir a coluna "${col.title}"?`, acceptLabel: 'Excluir' }))
          setColunas((cs) => cs.filter((c) => c.id !== id));
      }}
    />
  );
}
