import { useState } from 'react';
import { Card, DragBoard, type DragColumn } from '../../../../src';

interface Item {
  id: string;
  nome: string;
}

const INICIAL: DragColumn<Item>[] = [
  { id: 'entrada', title: 'Entrada', items: [{ id: 'a', nome: 'Pedido 1042' }, { id: 'b', nome: 'Pedido 1043' }, { id: 'c', nome: 'Pedido 1044' }] },
  { id: 'separacao', title: 'Separação', items: [{ id: 'd', nome: 'Pedido 1040' }] },
  { id: 'envio', title: 'Envio', items: [] },
  { id: 'entregue', title: 'Entregue', items: [{ id: 'e', nome: 'Pedido 1031' }] },
];

export default function Exemplo() {
  const [colunas, setColunas] = useState(INICIAL);
  const [log, setLog] = useState('Arraste um pedido ou uma coluna.');

  return (
    <div className="demo-pilha">
      <DragBoard
        layout="band"
        columnWidth="13rem"
        columns={colunas}
        onChange={setColunas}
        // uma vez, ao soltar: o que o servidor precisa para gravar
        onDrop={({ item, from: de, to: para }) => setLog(`${item.nome}: ${de.column} → ${para.column} (posição ${para.index + 1})`)}
        // regra de destino: o que foi entregue não volta
        canDrop={(_item, para, de) => de.column !== 'entregue' || para.column === 'entregue'}
        draggableColumns
        onColumnDrop={({ column: coluna, to: para }) => setLog(`Coluna ${coluna.title} na posição ${para + 1}`)}
        columnHeader={(c, alca) => (
          <strong className="demo-linha">
            {alca}
            {c.title} ({c.items.length})
          </strong>
        )}
        itemName={(i) => i.nome}
        renderItem={(i, alca) => (
          <Card title={i.nome} tools={alca}>
            Cliente final
          </Card>
        )}
      />
      <small aria-live="polite">{log}</small>
    </div>
  );
}
