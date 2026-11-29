import { useState } from 'react';
import { ChatList, type ChatItem } from '../../../../src';

const today = new Date();
const days = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - n, 10);

export default function Example() {
  const [items, setItems] = useState<ChatItem[]>([
    { id: 1, title: 'Vendas de outubro por região', date: days(0) },
    { id: 2, title: 'Pedidos atrasados da semana', date: days(0) },
    { id: 3, title: 'E-mail de cobrança', date: days(1) },
    { id: 4, title: 'Metas do trimestre', date: days(12), pinned: true },
    { id: 5, title: 'Política de devolução', date: days(20) },
  ]);
  const [active, setActive] = useState<ChatItem['id'] | null>(1);
  const change = (id: ChatItem['id'], m: Partial<ChatItem>) => setItems((l) => l.map((i) => (i.id === id ? { ...i, ...m } : i)));

  return (
    <div style={{ height: '26rem', maxWidth: '18rem' }}>
      <ChatList
        items={items}
        active={active}
        onSelect={setActive}
        onNew={() => setActive(null)}
        onRename={(id, title) => change(id, { title })}
        onPin={(id, pinned) => change(id, { pinned })}
        onDelete={(id) => setItems((l) => l.filter((i) => i.id !== id))}
      />
    </div>
  );
}
