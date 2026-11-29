import { useState } from 'react';
import { TextField, KanbanCard, ChoiceGroup, Kanban, normalize, type KanbanColumn, type KanbanTag } from '../../../../src';

interface Ticket {
  id: string;
  title: string;
  tag: KanbanTag;
}

const BUG: KanbanTag = { label: 'Bug', color: 'danger' };
const QUESTION: KanbanTag = { label: 'Dúvida', color: 'info' };

const INITIAL: KanbanColumn<Ticket>[] = [
  {
    id: 'novos',
    title: 'Novos',
    items: [
      { id: '1', title: 'Erro ao emitir boleto', tag: BUG },
      { id: '2', title: 'Como trocar a senha?', tag: QUESTION },
      { id: '3', title: 'Relatório em branco', tag: BUG },
      { id: '4', title: 'Onde vejo as notas?', tag: QUESTION },
    ],
  },
  { id: 'atendimento', title: 'Em atendimento', items: [{ id: '5', title: 'Importar planilha de clientes', tag: QUESTION }] },
  // only accepts bugs (canDrop rule)
  { id: 'dev', title: 'Com o desenvolvimento', color: 'danger', items: [] },
  { id: 'resolvidos', title: 'Resolvidos', color: 'success', items: [] },
];

export default function Example() {
  const [columns, setColumns] = useState(INITIAL);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('todos');
  const term = normalize(search);
  const filtering = !!term || type !== 'todos';

  return (
    <div className="demo-pilha">
      <div className="demo-linha">
        <TextField icon="search" placeholder="Buscar chamado" aria-label="Buscar chamado" value={search} onChange={setSearch} />
        <ChoiceGroup
          ariaLabel="Tipo"
          options={[
            { value: 'todos', label: 'Todos' },
            { value: 'Bug', label: 'Bugs' },
            { value: 'Dúvida', label: 'Dúvidas' },
          ]}
          value={type}
          onChange={setType}
        />
      </div>
      <Kanban
        columns={columns}
        onChange={setColumns}
        itemName={(c) => c.title}
        // hidden ones stay in place: dragging the visible ones doesn't mess up their order
        filter={filtering ? (c) => (!term || normalize(c.title).includes(term)) && (type === 'todos' || c.tag.label === type) : undefined}
        canDrop={(c, dest) => dest.column !== 'dev' || c.tag === BUG}
        columnWidth="15rem"
        // fixed height: each column scrolls inside and the screen scrolls on its own when dragging near the edge
        height="20rem"
        renderCard={(c, handleNode) => <KanbanCard title={c.title} tags={[c.tag]} handle={handleNode} />}
      />
    </div>
  );
}
