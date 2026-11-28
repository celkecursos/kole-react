import { useState } from 'react';
import { MessageInput, Chat, ChatWelcome, useToast } from '../../../../src';

export default function Exemplo() {
  const toast = useToast();
  const [texto, setTexto] = useState('');
  return (
    <div style={{ height: '28rem' }}>
      <Chat
        empty={
          <ChatWelcome
            icon="sparkles"
            title="Como posso ajudar?"
            description="Pergunte sobre vendas, pedidos e clientes."
            suggestions={[
              { title: 'Resumir as vendas do mês', description: 'Faturamento por região', icon: 'chart-line' },
              { title: 'Listar pedidos atrasados', description: 'Com dias de atraso', icon: 'truck' },
            ]}
            // here the app sends the question (or just puts the text in the field)
            onSelect={(s) => setTexto(s.text ?? s.title)}
          />
        }
        field={<MessageInput value={texto} onChange={setTexto} onSend={(t) => toast.info('Enviar', t)} />}
      />
    </div>
  );
}
