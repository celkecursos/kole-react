import { useState } from 'react';
import { MessageInput, Chat, ChatWelcome, useToast } from '../../../../src';

export default function Example() {
  const toast = useToast();
  const [text, setText] = useState('');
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
            onSelect={(s) => setText(s.text ?? s.title)}
          />
        }
        field={<MessageInput value={text} onChange={setText} onSend={(t) => toast.info('Enviar', t)} />}
      />
    </div>
  );
}
