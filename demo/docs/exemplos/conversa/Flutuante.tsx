import { useState } from 'react';
import { MessageInput, ChatWidget, Chat, ChatWelcome, Message } from '../../../../src';

// the button stays fixed in the page corner: look at the bottom right
export default function Exemplo() {
  const [texto, setTexto] = useState('');
  const [mensagens, setMensagens] = useState<string[]>([]);
  return (
    <>
      <p>O botão "Fale com a gente" aparece no canto da tela enquanto esta página está aberta.</p>
      <ChatWidget title="Fale com a gente" subtitle="Respondemos em poucos minutos" unread={1}>
        <Chat
          empty={
            <ChatWelcome
              appearance="pills"
              icon="message-circle"
              title="Olá! Como podemos ajudar?"
              suggestions={[{ title: 'Quais são os planos?' }, { title: 'Vocês emitem nota fiscal?' }]}
              onSelect={(s) => setMensagens((l) => [...l, s.title])}
            />
          }
          field={
            <MessageInput
              value={texto}
              onChange={setTexto}
              onSend={(t) => {
                setMensagens((l) => [...l, t]);
                setTexto('');
              }}
            />
          }
        >
          {mensagens.map((m, i) => (
            <Message key={i} author="user">
              {m}
            </Message>
          ))}
        </Chat>
      </ChatWidget>
    </>
  );
}
