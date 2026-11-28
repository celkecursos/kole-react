import { useState } from 'react';
import { TextField, KanbanCard, ChoiceGroup, Kanban, normalize, type KanbanColumn, type KanbanTag } from '../../../../src';

interface Chamado {
  id: string;
  titulo: string;
  etiqueta: KanbanTag;
}

const BUG: KanbanTag = { label: 'Bug', color: 'danger' };
const DUVIDA: KanbanTag = { label: 'Dúvida', color: 'info' };

const INICIAL: KanbanColumn<Chamado>[] = [
  {
    id: 'novos',
    title: 'Novos',
    items: [
      { id: '1', titulo: 'Erro ao emitir boleto', etiqueta: BUG },
      { id: '2', titulo: 'Como trocar a senha?', etiqueta: DUVIDA },
      { id: '3', titulo: 'Relatório em branco', etiqueta: BUG },
      { id: '4', titulo: 'Onde vejo as notas?', etiqueta: DUVIDA },
    ],
  },
  { id: 'atendimento', title: 'Em atendimento', items: [{ id: '5', titulo: 'Importar planilha de clientes', etiqueta: DUVIDA }] },
  // only accepts bugs (canDrop rule)
  { id: 'dev', title: 'Com o desenvolvimento', color: 'danger', items: [] },
  { id: 'resolvidos', title: 'Resolvidos', color: 'success', items: [] },
];

export default function Exemplo() {
  const [colunas, setColunas] = useState(INICIAL);
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState('todos');
  const termo = normalize(busca);
  const filtrando = !!termo || tipo !== 'todos';

  return (
    <div className="demo-pilha">
      <div className="demo-linha">
        <TextField icon="search" placeholder="Buscar chamado" aria-label="Buscar chamado" value={busca} onChange={setBusca} />
        <ChoiceGroup
          ariaLabel="Tipo"
          options={[
            { value: 'todos', label: 'Todos' },
            { value: 'Bug', label: 'Bugs' },
            { value: 'Dúvida', label: 'Dúvidas' },
          ]}
          value={tipo}
          onChange={setTipo}
        />
      </div>
      <Kanban
        columns={colunas}
        onChange={setColunas}
        itemName={(c) => c.titulo}
        // hidden ones stay in place: dragging the visible ones doesn't mess up their order
        filter={filtrando ? (c) => (!termo || normalize(c.titulo).includes(termo)) && (tipo === 'todos' || c.etiqueta.label === tipo) : undefined}
        canDrop={(c, para) => para.column !== 'dev' || c.etiqueta === BUG}
        columnWidth="15rem"
        // fixed height: each column scrolls inside and the screen scrolls on its own when dragging near the edge
        height="20rem"
        renderCard={(c, alca) => <KanbanCard title={c.titulo} tags={[c.etiqueta]} handle={alca} />}
      />
    </div>
  );
}
