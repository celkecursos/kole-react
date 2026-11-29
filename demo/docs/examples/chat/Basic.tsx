import { useRef, useState } from 'react';
import { MessageInput, Chat, Message } from '../../../../src';

interface Msg {
  id: number;
  author: 'user' | 'assistant';
  text: string;
}

const INITIALS: Msg[] = [
  { id: 1, author: 'user', text: 'Qual o prazo de entrega para Curitiba?' },
  { id: 2, author: 'assistant', text: 'Pedidos pagos até as 14h saem no mesmo dia. Depois disso, no dia útil seguinte.' },
];

export default function Example() {
  const [messages, setMessages] = useState(INITIALS);
  const [text, setText] = useState('');
  const [generating, setGenerating] = useState(false);
  const next = useRef(3);

  const send = (t: string) => {
    setMessages((m) => [...m, { id: next.current++, author: 'user', text: t }]);
    setText('');
    setGenerating(true);
    // in the app: the service's answer
    setTimeout(() => {
      setMessages((m) => [...m, { id: next.current++, author: 'assistant', text: 'Recebido! Vou verificar e já respondo.' }]);
      setGenerating(false);
    }, 1200);
  };

  return (
    <div style={{ height: '26rem', display: 'flex' }}>
      <Chat field={<MessageInput value={text} onChange={setText} onSend={send} generating={generating} onStop={() => setGenerating(false)} />}>
        {messages.map((m) => (
          <Message key={m.id} author={m.author} name={m.author === 'user' ? 'Você' : 'Assistente'} avatar={m.author === 'assistant' || undefined} copyable={m.author === 'assistant'}>
            {m.text}
          </Message>
        ))}
        {generating && <Message author="assistant" name="Assistente" avatar state="generating" />}
      </Chat>
    </div>
  );
}
