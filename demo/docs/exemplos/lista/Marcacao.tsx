import { useState } from 'react';
import { ListItem, List } from '../../../../src';

const TAREFAS = ['Conferir estoque', 'Emitir notas do dia', 'Responder clientes'];

export default function Exemplo() {
  const [feitas, setFeitas] = useState<string[]>(['Conferir estoque']);
  const [envio, setEnvio] = useState('motoboy');

  return (
    <div className="demo-grade-2">
      <List label="Tarefas">
        {TAREFAS.map((t) => (
          <ListItem
            key={t}
            checkbox="box"
            checked={feitas.includes(t)}
            onCheck={(m) => setFeitas(m ? [...feitas, t] : feitas.filter((f) => f !== t))}
          >
            {t}
          </ListItem>
        ))}
      </List>
      <List label="Envio">
        {[
          ['retirar', 'Retirar na loja'],
          ['motoboy', 'Motoboy'],
          ['correio', 'Correio'],
        ].map(([id, rotulo]) => (
          <ListItem key={id} checkbox="radio" name="envio" checked={envio === id} onCheck={() => setEnvio(id)}>
            {rotulo}
          </ListItem>
        ))}
      </List>
    </div>
  );
}
