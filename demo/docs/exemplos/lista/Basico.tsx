import { useState } from 'react';
import { Badge, ListItem, List } from '../../../../src';

export default function Example() {
  const [active, setActive] = useState('geral');

  return (
    <div className="demo-grade-2">
      <List label="Configurações">
        {[
          ['geral', 'settings', 'Geral'],
          ['notificacoes', 'bell', 'Notificações'],
          ['seguranca', 'shield', 'Segurança'],
        ].map(([id, icon, title]) => (
          <ListItem key={id} icon={icon} active={active === id} onClick={() => setActive(id)} end={id === 'notificacoes' && <Badge label="3" color="danger" />}>
            {title}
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
