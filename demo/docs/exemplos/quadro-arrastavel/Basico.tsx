import { useState } from 'react';
import { Card, DragBoard, type DragColumn } from '../../../../src';

interface Tarefa {
  id: string;
  nome: string;
  responsavel: string;
}

const INICIAL: DragColumn<Tarefa>[] = [
  {
    id: 'fazer',
    title: 'A fazer',
    items: [
      { id: '1', nome: 'Conferir estoque', responsavel: 'Ana' },
      { id: '2', nome: 'Emitir notas do dia', responsavel: 'Carlos' },
    ],
  },
  { id: 'andamento', title: 'Em andamento', items: [{ id: '3', nome: 'Responder clientes', responsavel: 'Beatriz' }] },
  { id: 'feito', title: 'Feito', items: [] },
];

export default function Exemplo() {
  const [colunas, setColunas] = useState(INICIAL);

  return (
    <DragBoard
      columns={colunas}
      onChange={setColunas}
      itemName={(t) => t.nome}
      // handle = the drag button; put it wherever you want in the item
      renderItem={(t, alca) => (
        <Card title={t.nome} tools={alca}>
          {t.responsavel}
        </Card>
      )}
    />
  );
}
