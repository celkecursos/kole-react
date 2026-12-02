import { useState } from 'react';
import { ListItem, List } from '../../../../src';

const TASKS = ['Conferir estoque', 'Emitir notas do dia', 'Responder clientes'];

export default function Example() {
  const [done, setDone] = useState<string[]>(['Conferir estoque']);
  const [shipping, setShipping] = useState('courier');

  return (
    <div className="demo-grid-2">
      <List label="Tarefas">
        {TASKS.map((t) => (
          <ListItem
            key={t}
            checkbox="box"
            checked={done.includes(t)}
            onCheck={(m) => setDone(m ? [...done, t] : done.filter((f) => f !== t))}
          >
            {t}
          </ListItem>
        ))}
      </List>
      <List label="Envio">
        {[
          ['pickup', 'Retirar na loja'],
          ['courier', 'Motoboy'],
          ['mail', 'Correio'],
        ].map(([id, label]) => (
          <ListItem key={id} checkbox="radio" name="shipping" checked={shipping === id} onCheck={() => setShipping(id)}>
            {label}
          </ListItem>
        ))}
      </List>
    </div>
  );
}
