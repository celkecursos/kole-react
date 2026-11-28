import { useState } from 'react';
import { Badge, ListItem, List } from '../../../../src';

export default function Exemplo() {
  const [ativo, setAtivo] = useState('geral');

  return (
    <div className="demo-grade-2">
      <List label="Configurações">
        {[
          ['geral', 'settings', 'Geral'],
          ['notificacoes', 'bell', 'Notificações'],
          ['seguranca', 'shield', 'Segurança'],
        ].map(([id, icone, titulo]) => (
          <ListItem key={id} icon={icone} active={ativo === id} onClick={() => setAtivo(id)} end={id === 'notificacoes' && <Badge label="3" color="danger" />}>
            {titulo}
          </ListItem>
        ))}
        <ListItem icon="lock" disabled>
          Integrações (em breve)
        </ListItem>
      </List>
      <List label="Contatos" variant="no-border">
        <ListItem icon="mail" title="Ana Trindade">
          ana@exemplo.com
        </ListItem>
        <ListItem icon="phone" title="Alexandre Russo">
          (21) 97546-1234
        </ListItem>
      </List>
    </div>
  );
}
