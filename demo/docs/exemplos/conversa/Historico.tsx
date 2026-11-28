import { useState } from 'react';
import { ChatList, type ChatItem } from '../../../../src';

const hoje = new Date();
const dias = (n: number) => new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - n, 10);

export default function Exemplo() {
  const [itens, setItens] = useState<ChatItem[]>([
    { id: 1, title: 'Vendas de outubro por região', date: dias(0) },
    { id: 2, title: 'Pedidos atrasados da semana', date: dias(0) },
    { id: 3, title: 'E-mail de cobrança', date: dias(1) },
    { id: 4, title: 'Metas do trimestre', date: dias(12), pinned: true },
    { id: 5, title: 'Política de devolução', date: dias(20) },
  ]);
  const [ativa, setAtiva] = useState<ChatItem['id'] | null>(1);
  const mudar = (id: ChatItem['id'], m: Partial<ChatItem>) => setItens((l) => l.map((i) => (i.id === id ? { ...i, ...m } : i)));

  return (
    <div style={{ height: '26rem', maxWidth: '18rem' }}>
      <ChatList
        items={itens}
        active={ativa}
        onSelect={setAtiva}
        onNew={() => setAtiva(null)}
        onRename={(id, titulo) => mudar(id, { title: titulo })}
        onPin={(id, fixada) => mudar(id, { pinned: fixada })}
        onDelete={(id) => setItens((l) => l.filter((i) => i.id !== id))}
      />
    </div>
  );
}
