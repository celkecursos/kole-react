import { useEffect, useRef, useState } from 'react';
import { Button, MessageInput, ChatWidget, Chat, ChatWelcome, Message, type MessageState, type ChatSuggestion } from '../../../src';
import { useT, type DemoTranslator } from '../../i18n/useT';

/*
 * Support chat of the template site: canned answers to frequent questions
 * (on a real site, they'd come from an assistant or a team member).
 */

interface MsgSite {
  id: number;
  author: 'user' | 'assistant';
  text: string;
  state: MessageState;
  time: Date;
  human?: boolean;
}

const QUESTIONS = (t: DemoTranslator['t']): ChatSuggestion[] => ([
  { title: t('pages.site.texts.whatPlans') },
  { title: t('pages.site.texts.howDoIReach') },
  { title: t('pages.site.texts.doYouIssueInvoices') },
]);

function answer(text: string): { text: string; human?: boolean } {
  const t = text.toLowerCase();
  if (t.includes('plano') || t.includes('preço') || t.includes('valor'))
    return { text: 'Temos três planos: Essencial, Profissional e Empresarial. Todos têm 14 dias grátis, e a página Serviços compara o que cada um inclui.' };
  if (t.includes('suporte') || t.includes('falar') || t.includes('telefone'))
    return { text: 'O suporte atende de segunda a sexta, das 8h às 18h, pelo (11) 0000-0000 ou pelo e-mail contato@suamarca.com.' };
  if (t.includes('nota')) return { text: 'Sim. A nota fiscal de serviço sai por e-mail assim que o pagamento é confirmado.' };
  return { text: 'Boa pergunta! Vou passar para a nossa equipe, que responde por aqui em poucos minutos.', human: true };
}

let seq = 0;

export function SiteSupport({ navigate }: { navigate: (route: string) => void }) {
  const { t, tc } = useT();
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const [messages, setMessages] = useState<MsgSite[]>([]);
  const [text, setText] = useState('');
  const [generating, setGenerating] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const send = (t: string) => {
    const idR = ++seq;
    setMessages((l) => [
      ...l,
      { id: ++seq, author: 'user', text: t, state: 'done', time: new Date() },
      { id: idR, author: 'assistant', text: '', state: 'generating', time: new Date() },
    ]);
    setText('');
    setGenerating(true);
    timer.current = window.setTimeout(() => {
      const r = answer(t);
      setMessages((l) => l.map((m) => (m.id === idR ? { ...m, text: r.text, human: r.human, state: 'done' } : m)));
      setGenerating(false);
    }, 900);
  };

  return (
    <ChatWidget
      title={t('pages.site.texts.talkUs')}
      subtitle={t('pages.site.texts.weReplyFewMinutes')}
      buttonLabel={t('pages.site.texts.talkUs')}
      unread={read ? 0 : 1}
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setRead(true);
      }}
    >
      <Chat
        label={t('pages.site.texts.support')}
        empty={
          <ChatWelcome
            appearance="pills"
            icon="message-circle"
            title={t('pages.site.texts.hiHowCanWe')}
            description={t('pages.site.texts.pickOneFrequentlyAsked')}
            suggestions={QUESTIONS(t)}
            onSelect={(s) => send(s.title)}
          />
        }
        field={<MessageInput value={text} onChange={setText} onSend={send} generating={generating} placeholder={t('pages.site.texts.writeYourMessage')} maxRows={4} />}
      >
        {messages.map((m) => (
          <Message
            key={m.id}
            author={m.author}
            name={m.author === 'assistant' ? tc('Sua Marca') : undefined}
            time={m.time}
            state={m.state}
            actions={
              m.human && (
                <Button
                  label={t('pages.site.texts.goContact')}
                  icon="mail"
                  severity="secondary"
                  appearance="outline"
                  size="small"
                  onClick={() => {
                    setOpen(false);
                    navigate('/site/contact');
                  }}
                />
              )
            }
          >
            {tc(m.text) || undefined}
          </Message>
        ))}
      </Chat>
    </ChatWidget>
  );
}
