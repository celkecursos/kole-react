import { useState } from 'react';
import { MessageInput, ChatWidget, Chat, ChatWelcome, Message } from '../../../../src';

// the button stays fixed in the page corner: look at the bottom right
export default function Example() {
  const [text, setText] = useState('');
  const [messages, setMessages] = useState<string[]>([]);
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
              onSelect={(s) => setMessages((l) => [...l, s.title])}
            />
          }
          field={
            <MessageInput
              value={text}
              onChange={setText}
              onSend={(t) => {
                setMessages((l) => [...l, t]);
                setText('');
              }}
            />
          }
        >
          {messages.map((m, i) => (
            <Message key={i} author="user">
              {m}
            </Message>
          ))}
        </Chat>
      </ChatWidget>
    </>
  );
}
