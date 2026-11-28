import { useEffect, useRef, useState } from 'react';
import { Button, MessageInput, ChatWidget, Chat, ChatWelcome, Message, type MessageState, type ChatSuggestion } from '../../../src';
import { useT, type TradutorDemo } from '../../i18n/useT';

/*
 * Chat de atendimento do site modelo: respostas prontas para as perguntas frequentes
 * (num site de verdade, viriam de um assistente ou de uma pessoa da equipe).
 */

interface MsgSite {
  id: number;
  autor: 'user' | 'assistant';
  texto: string;
  estado: MessageState;
  hora: Date;
  humano?: boolean;
}

const PERGUNTAS = (t: TradutorDemo['t']): ChatSuggestion[] => ([
  { title: t('paginas.site.textos.quaisSaoOsPlanos') },
  { title: t('paginas.site.textos.comoFalarComO') },
  { title: t('paginas.site.textos.vocesEmitemNotaFiscal') },
]);

function responder(texto: string): { texto: string; humano?: boolean } {
  const t = texto.toLowerCase();
  if (t.includes('plano') || t.includes('preço') || t.includes('valor'))
    return { texto: 'Temos três planos: Essencial, Profissional e Empresarial. Todos têm 14 dias grátis, e a página Serviços compara o que cada um inclui.' };
  if (t.includes('suporte') || t.includes('falar') || t.includes('telefone'))
    return { texto: 'O suporte atende de segunda a sexta, das 8h às 18h, pelo (11) 0000-0000 ou pelo e-mail contato@suamarca.com.' };
  if (t.includes('nota')) return { texto: 'Sim. A nota fiscal de serviço sai por e-mail assim que o pagamento é confirmado.' };
  return { texto: 'Boa pergunta! Vou passar para a nossa equipe, que responde por aqui em poucos minutos.', humano: true };
}

let seq = 0;

export function AtendimentoSite({ navegar }: { navegar: (rota: string) => void }) {
  const { t, tc } = useT();
  const [aberto, setAberto] = useState(false);
  const [lido, setLido] = useState(false);
  const [mensagens, setMensagens] = useState<MsgSite[]>([]);
  const [texto, setTexto] = useState('');
  const [gerando, setGerando] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const enviar = (t: string) => {
    const idR = ++seq;
    setMensagens((l) => [
      ...l,
      { id: ++seq, autor: 'user', texto: t, estado: 'done', hora: new Date() },
      { id: idR, autor: 'assistant', texto: '', estado: 'generating', hora: new Date() },
    ]);
    setTexto('');
    setGerando(true);
    timer.current = window.setTimeout(() => {
      const r = responder(t);
      setMensagens((l) => l.map((m) => (m.id === idR ? { ...m, texto: r.texto, humano: r.humano, estado: 'done' } : m)));
      setGerando(false);
    }, 900);
  };

  return (
    <ChatWidget
      title={t('paginas.site.textos.faleComAGente')}
      subtitle={t('paginas.site.textos.respondemosEmPoucosMinutos')}
      buttonLabel={t('paginas.site.textos.faleComAGente')}
      unread={lido ? 0 : 1}
      open={aberto}
      onOpenChange={(v) => {
        setAberto(v);
        if (v) setLido(true);
      }}
    >
      <Chat
        label={t('paginas.site.textos.atendimento')}
        empty={
          <ChatWelcome
            appearance="pills"
            icon="message-circle"
            title={t('paginas.site.textos.olaComoPodemosAjudar')}
            description={t('paginas.site.textos.escolhaUmaDasPerguntas')}
            suggestions={PERGUNTAS(t)}
            onSelect={(s) => enviar(s.title)}
          />
        }
        field={<MessageInput value={texto} onChange={setTexto} onSend={enviar} generating={gerando} placeholder={t('paginas.site.textos.escrevaSuaMensagem')} maxRows={4} />}
      >
        {mensagens.map((m) => (
          <Message
            key={m.id}
            author={m.autor}
            name={m.autor === 'assistant' ? tc('Sua Marca') : undefined}
            time={m.hora}
            state={m.estado}
            actions={
              m.humano && (
                <Button
                  label={t('paginas.site.textos.irParaOContato')}
                  icon="mail"
                  severity="secondary"
                  appearance="outline"
                  size="small"
                  onClick={() => {
                    setAberto(false);
                    navegar('/site/contato');
                  }}
                />
              )
            }
          >
            {tc(m.texto) || undefined}
          </Message>
        ))}
      </Chat>
    </ChatWidget>
  );
}
