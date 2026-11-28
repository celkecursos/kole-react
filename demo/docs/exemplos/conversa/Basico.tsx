import { useRef, useState } from 'react';
import { MessageInput, Chat, Message } from '../../../../src';

interface Msg {
  id: number;
  autor: 'user' | 'assistant';
  texto: string;
}

const INICIAIS: Msg[] = [
  { id: 1, autor: 'user', texto: 'Qual o prazo de entrega para Curitiba?' },
  { id: 2, autor: 'assistant', texto: 'Pedidos pagos até as 14h saem no mesmo dia. Depois disso, no dia útil seguinte.' },
];

export default function Exemplo() {
  const [mensagens, setMensagens] = useState(INICIAIS);
  const [texto, setTexto] = useState('');
  const [gerando, setGerando] = useState(false);
  const proximo = useRef(3);

  const enviar = (t: string) => {
    setMensagens((m) => [...m, { id: proximo.current++, autor: 'user', texto: t }]);
    setTexto('');
    setGerando(true);
    // in the app: the service's answer
    setTimeout(() => {
      setMensagens((m) => [...m, { id: proximo.current++, autor: 'assistant', texto: 'Recebido! Vou verificar e já respondo.' }]);
      setGerando(false);
    }, 1200);
  };

  return (
    <div style={{ height: '26rem', display: 'flex' }}>
      <Chat field={<MessageInput value={texto} onChange={setTexto} onSend={enviar} generating={gerando} onStop={() => setGerando(false)} />}>
        {mensagens.map((m) => (
          <Message key={m.id} author={m.autor} name={m.autor === 'user' ? 'Você' : 'Assistente'} avatar={m.autor === 'assistant' || undefined} copyable={m.autor === 'assistant'}>
            {m.texto}
          </Message>
        ))}
        {gerando && <Message author="assistant" name="Assistente" avatar state="generating" />}
      </Chat>
    </div>
  );
}
