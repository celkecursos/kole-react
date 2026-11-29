import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Button,
  PageHeader,
  MessageInput,
  Card,
  Chat,
  Message,
  Sources,
  EmptyState,
  type MessageAuthor,
  type MessageState,
  type SourceItem,
} from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

interface Msg {
  id: number;
  author: MessageAuthor;
  text: string;
  state: MessageState;
  time: Date;
  error?: string;
  references?: SourceItem[];
}

interface Answer {
  text: string;
  references?: SourceItem[];
}

const SHIPPING_SOURCES: SourceItem[] = [
  {
    id: 'f1',
    title: 'Política comercial 2026.pdf',
    detail: 'Página 3',
    excerpt:
      'Pedidos acima de R$ 500,00 têm frete grátis para as regiões Sul e Sudeste. Nas demais regiões, o frete é calculado pela tabela da transportadora parceira e aparece no carrinho antes da confirmação do pagamento. Pedidos com itens sob encomenda seguem o prazo do fornecedor.',
  },
  { id: 'f2', title: 'Tabela de fretes', detail: 'Aba "Regiões"', excerpt: 'Norte e Nordeste: R$ 39,90 até 10 kg.' },
  { id: 'f3', title: 'Central de ajuda', detail: 'Artigo', href: 'https://example.com/ajuda/frete' },
];

const ANSWERS: Answer[] = [
  {
    text:
      'Pedidos acima de R$ 500,00 têm frete grátis no Sul e no Sudeste.\n\nNas outras regiões o frete segue a tabela da transportadora e aparece no carrinho antes do pagamento.',
    references: SHIPPING_SOURCES,
  },
  {
    text:
      'Claro! Os passos são:\n1. Abra o pedido em Pedidos.\n2. Clique em "Editar".\n3. Troque o endereço de entrega e salve.\n\nSe o pedido já foi faturado, o endereço não pode mais ser alterado.',
  },
  {
    text:
      'Links longos também quebram dentro da bolha: https://example.com/um/endereco/bem/comprido/que/nao/cabe/numa/linha/so?parametro=valor-extenso-para-testar-a-quebra',
  },
];

const NOW = Date.now();
const minutesAgo = (m: number) => new Date(NOW - m * 60_000);

const INITIALS = (t: DemoTranslator['t']): Msg[] => ([
  { id: 1, author: 'system', text: t('pages.chats.texts.chatStartedToday'), state: 'done', time: minutesAgo(12) },
  { id: 2, author: 'user', text: t('pages.chats.texts.howDoesFreeShipping'), state: 'done', time: minutesAgo(11) },
  { id: 3, author: 'assistant', text: ANSWERS[0].text, references: SHIPPING_SOURCES, state: 'done', time: minutesAgo(11) },
  { id: 4, author: 'user', text: t('pages.chats.texts.changeOrdersAddress'), state: 'done', time: minutesAgo(10) },
  { id: 5, author: 'assistant', text: ANSWERS[1].text, state: 'done', time: minutesAgo(10) },
]);

let seq = 100;

/** Sources in the language (the sample data stays in pt-BR). */
const sourcesInLanguage = (items: SourceItem[], tc: DemoTranslator['tc']) =>
  items.map((r) => ({ ...r, title: tc(r.title), detail: tc(r.detail), excerpt: tc(r.excerpt) }));

/**
 * Simulated chat, with no network: the answer arrives in chunks via `setInterval`.
 * `falhar` = the first answer fails (to show "Try again").
 */
function useSimulatedChat(initial: Msg[], fail = false) {
  const { tc } = useT();
  const [messages, setMessages] = useState(initial);
  const [generating, setGenerating] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const next = useRef(0);
  const failed = useRef(false);

  const clear = () => {
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
  };
  useEffect(() => clear, []);

  const change = (id: number, m: Partial<Msg>) => setMessages((l) => l.map((x) => (x.id === id ? { ...x, ...m } : x)));

  const stream = (id: number, answer: Answer) => {
    setGenerating(true);
    const final = tc(answer.text);
    const words = final.split(/(?<=\s)/);
    let i = 0;
    // the three dots show for an instant before the text
    timer.current = window.setTimeout(() => {
      timer.current = window.setInterval(() => {
        i += 1 + Math.floor(Math.random() * 3);
        const partial = words.slice(0, i).join('');
        if (i < words.length) {
          change(id, { text: partial });
          return;
        }
        clear();
        change(id, { text: final, state: 'done', references: answer.references });
        setGenerating(false);
      }, 60);
    }, 700);
  };

  const responder = (id: number) => {
    if (fail && !failed.current) {
      failed.current = true;
      setGenerating(true);
      timer.current = window.setTimeout(() => {
        change(id, { state: 'error', error: tc('A resposta não chegou. Verifique a conexão e tente de novo.') });
        setGenerating(false);
      }, 1200);
      return;
    }
    stream(id, ANSWERS[next.current++ % ANSWERS.length]);
  };

  const send = (text: string) => {
    const userId = ++seq;
    const answerId = ++seq;
    setMessages((l) => [
      ...l,
      { id: userId, author: 'user', text, state: 'sending', time: new Date() },
      { id: answerId, author: 'assistant', text: '', state: 'generating', time: new Date() },
    ]);
    window.setTimeout(() => change(userId, { state: 'done' }), 400);
    responder(answerId);
  };

  const stop = () => {
    clear();
    setGenerating(false);
    setMessages((l) => [
      ...l.map((x): Msg => (x.state === 'generating' ? { ...x, state: 'done' } : x)),
      { id: ++seq, author: 'system', text: tc('Resposta interrompida'), state: 'done', time: new Date() },
    ]);
  };

  const retry = (id: number) => {
    change(id, { state: 'generating', text: '', error: undefined });
    responder(id);
  };

  return { messages, generating, send, stop, retry };
}

/** Conversation + input wired to the simulated chat. */
function ChatDemo({ initial, fail, maxWidth, empty }: { initial: Msg[]; fail?: boolean; maxWidth?: string; empty?: ReactNode }) {
  const { t, tc } = useT();
  const chat = useSimulatedChat(initial, fail);
  const [text, setText] = useState('');

  return (
    <Chat
      maxWidth={maxWidth}
      empty={empty}
      field={
        <MessageInput
          value={text}
          onChange={setText}
          onSend={(t) => {
            chat.send(t);
            setText('');
          }}
          generating={chat.generating}
          onStop={chat.stop}
          maxChars={500}
          extraActions={<Button icon="paperclip" aria-label={t('pages.chats.texts.attachFile')} tooltip={t('pages.chats.texts.attachFile')} severity="secondary" appearance="text" size="small" />}
        />
      }
    >
      {chat.messages.map((m) => (
        <Message
          key={m.id}
          author={m.author}
          name={m.author === 'user' ? tc('Você') : m.author === 'assistant' ? tc('Assistente') : undefined}
          avatar={m.author === 'assistant' ? true : undefined}
          time={m.author === 'system' ? undefined : m.time}
          state={m.state}
          error={m.error}
          onRetry={() => chat.retry(m.id)}
          copyable={m.author === 'assistant'}
          footer={m.references && <Sources items={sourcesInLanguage(m.references, tc)} />}
        >
          {tc(m.text)}
        </Message>
      ))}
    </Chat>
  );
}

export function ChatsPage() {
  const { t, tc } = useT();
  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.chats.title')} icon="message-square" breadcrumb />

      <Block
        title={t('pages.chats.sections.chatFillingPage')}
        description={t('pages.chats.texts.sendMessageReplyArrives')}
      >
        <div className="demo-chat-page">
          <ChatDemo initial={INITIALS(t)} maxWidth="48rem" />
        </div>
      </Block>

      <div className="demo-columns">
        <Card title={t('pages.chats.sections.errorRetry')} subtitle={t('pages.chats.texts.firstReplyFails')} noBodyPadding>
          <div className="demo-chat-card">
            <ChatDemo initial={[]} fail empty={<EmptyState title={t('pages.chats.texts.askQuestion')} description={t('pages.chats.texts.firstReplyWillFail')} icon="message-square" />} />
          </div>
        </Card>
        <Card title={t('pages.chats.sections.emptyState')} subtitle={t('pages.chats.texts.cardFixedHeight')} noBodyPadding>
          <div className="demo-chat-card">
            <ChatDemo initial={[]} />
          </div>
        </Card>
      </div>

      <Block title={t('pages.chats.sections.standaloneMessages')} description={t('pages.chats.texts.allStatesWithoutScrolling')}>
        <Message author="user" name={tc("Você")} time={new Date()} state="sending">{t('pages.chats.texts.messageStillBeingSent')}</Message>
        <Message author="assistant" name={tc("Assistente")} avatar state="generating" />
        <Message author="assistant" name={tc("Assistente")} avatar state="generating">{t('pages.chats.texts.partialTextCursorEnd')}</Message>
        <Message author="assistant" name={tc("Assistente")} avatar state="error" error={t('pages.chats.texts.serviceTookTooLong')} onRetry={() => undefined}>{t('pages.chats.texts.beginningReplyStoppedHalfway')}</Message>
        <Message author="assistant" name={tc("Assistente")} avatar copyable footer={<Sources items={sourcesInLanguage(SHIPPING_SOURCES, tc)} defaultOpen />}>{t('pages.chats.texts.replyFinishedSourcesOpen')}</Message>
        <Message author="system">{t('pages.chats.texts.anaPereiraJoinedChat')}</Message>
      </Block>
    </div>
  );
}
