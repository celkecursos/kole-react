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
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

interface Msg {
  id: number;
  autor: MessageAuthor;
  texto: string;
  estado: MessageState;
  hora: Date;
  erro?: string;
  referencias?: SourceItem[];
}

interface Resposta {
  texto: string;
  referencias?: SourceItem[];
}

const FONTES_FRETE: SourceItem[] = [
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

const RESPOSTAS: Resposta[] = [
  {
    texto:
      'Pedidos acima de R$ 500,00 têm frete grátis no Sul e no Sudeste.\n\nNas outras regiões o frete segue a tabela da transportadora e aparece no carrinho antes do pagamento.',
    referencias: FONTES_FRETE,
  },
  {
    texto:
      'Claro! Os passos são:\n1. Abra o pedido em Pedidos.\n2. Clique em "Editar".\n3. Troque o endereço de entrega e salve.\n\nSe o pedido já foi faturado, o endereço não pode mais ser alterado.',
  },
  {
    texto:
      'Links longos também quebram dentro da bolha: https://example.com/um/endereco/bem/comprido/que/nao/cabe/numa/linha/so?parametro=valor-extenso-para-testar-a-quebra',
  },
];

const AGORA = Date.now();
const minutosAtras = (m: number) => new Date(AGORA - m * 60_000);

const INICIAIS = (t: TradutorDemo['t']): Msg[] => ([
  { id: 1, autor: 'system', texto: t('paginas.conversas.textos.conversaIniciadaHoje'), estado: 'done', hora: minutosAtras(12) },
  { id: 2, autor: 'user', texto: t('paginas.conversas.textos.comoFuncionaOFrete'), estado: 'done', hora: minutosAtras(11) },
  { id: 3, autor: 'assistant', texto: RESPOSTAS[0].texto, referencias: FONTES_FRETE, estado: 'done', hora: minutosAtras(11) },
  { id: 4, autor: 'user', texto: t('paginas.conversas.textos.eParaMudarO'), estado: 'done', hora: minutosAtras(10) },
  { id: 5, autor: 'assistant', texto: RESPOSTAS[1].texto, estado: 'done', hora: minutosAtras(10) },
]);

let seq = 100;

/** Sources in the language (the sample data stays in pt-BR). */
const fontesNoIdioma = (itens: SourceItem[], tc: TradutorDemo['tc']) =>
  itens.map((r) => ({ ...r, title: tc(r.title), detail: tc(r.detail), excerpt: tc(r.excerpt) }));

/**
 * Simulated chat, with no network: the answer arrives in chunks via `setInterval`.
 * `falhar` = the first answer fails (to show "Try again").
 */
function useChatSimulado(inicial: Msg[], falhar = false) {
  const { tc } = useT();
  const [mensagens, setMensagens] = useState(inicial);
  const [gerando, setGerando] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const proxima = useRef(0);
  const falhou = useRef(false);

  const limpar = () => {
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
  };
  useEffect(() => limpar, []);

  const mudar = (id: number, m: Partial<Msg>) => setMensagens((l) => l.map((x) => (x.id === id ? { ...x, ...m } : x)));

  const transmitir = (id: number, resposta: Resposta) => {
    setGerando(true);
    const final = tc(resposta.texto);
    const palavras = final.split(/(?<=\s)/);
    let i = 0;
    // the three dots show for an instant before the text
    timer.current = window.setTimeout(() => {
      timer.current = window.setInterval(() => {
        i += 1 + Math.floor(Math.random() * 3);
        const parcial = palavras.slice(0, i).join('');
        if (i < palavras.length) {
          mudar(id, { texto: parcial });
          return;
        }
        limpar();
        mudar(id, { texto: final, estado: 'done', referencias: resposta.referencias });
        setGerando(false);
      }, 60);
    }, 700);
  };

  const responder = (id: number) => {
    if (falhar && !falhou.current) {
      falhou.current = true;
      setGerando(true);
      timer.current = window.setTimeout(() => {
        mudar(id, { estado: 'error', erro: tc('A resposta não chegou. Verifique a conexão e tente de novo.') });
        setGerando(false);
      }, 1200);
      return;
    }
    transmitir(id, RESPOSTAS[proxima.current++ % RESPOSTAS.length]);
  };

  const enviar = (texto: string) => {
    const idUsuario = ++seq;
    const idResposta = ++seq;
    setMensagens((l) => [
      ...l,
      { id: idUsuario, autor: 'user', texto, estado: 'sending', hora: new Date() },
      { id: idResposta, autor: 'assistant', texto: '', estado: 'generating', hora: new Date() },
    ]);
    window.setTimeout(() => mudar(idUsuario, { estado: 'done' }), 400);
    responder(idResposta);
  };

  const parar = () => {
    limpar();
    setGerando(false);
    setMensagens((l) => [
      ...l.map((x): Msg => (x.estado === 'generating' ? { ...x, estado: 'done' } : x)),
      { id: ++seq, autor: 'system', texto: tc('Resposta interrompida'), estado: 'done', hora: new Date() },
    ]);
  };

  const tentarNovamente = (id: number) => {
    mudar(id, { estado: 'generating', texto: '', erro: undefined });
    responder(id);
  };

  return { mensagens, gerando, enviar, parar, tentarNovamente };
}

/** Conversation + input wired to the simulated chat. */
function ChatDemo({ inicial, falhar, larguraMaxima, vazio }: { inicial: Msg[]; falhar?: boolean; larguraMaxima?: string; vazio?: ReactNode }) {
  const { t, tc } = useT();
  const chat = useChatSimulado(inicial, falhar);
  const [texto, setTexto] = useState('');

  return (
    <Chat
      maxWidth={larguraMaxima}
      empty={vazio}
      field={
        <MessageInput
          value={texto}
          onChange={setTexto}
          onSend={(t) => {
            chat.enviar(t);
            setTexto('');
          }}
          generating={chat.gerando}
          onStop={chat.parar}
          maxChars={500}
          extraActions={<Button icon="paperclip" aria-label={t('paginas.conversas.textos.anexarArquivo')} tooltip={t('paginas.conversas.textos.anexarArquivo')} severity="secondary" appearance="text" size="small" />}
        />
      }
    >
      {chat.mensagens.map((m) => (
        <Message
          key={m.id}
          author={m.autor}
          name={m.autor === 'user' ? tc('Você') : m.autor === 'assistant' ? tc('Assistente') : undefined}
          avatar={m.autor === 'assistant' ? true : undefined}
          time={m.autor === 'system' ? undefined : m.hora}
          state={m.estado}
          error={m.erro}
          onRetry={() => chat.tentarNovamente(m.id)}
          copyable={m.autor === 'assistant'}
          footer={m.referencias && <Sources items={fontesNoIdioma(m.referencias, tc)} />}
        >
          {tc(m.texto)}
        </Message>
      ))}
    </Chat>
  );
}

export function PaginaConversas() {
  const { t, tc } = useT();
  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.conversas.titulo')} icon="message-square" breadcrumb />

      <Bloco
        titulo={t('paginas.conversas.secoes.conversaOcupandoAPagina')}
        descricao={t('paginas.conversas.textos.envieUmaMensagemA')}
      >
        <div className="demo-chat-pagina">
          <ChatDemo inicial={INICIAIS(t)} larguraMaxima="48rem" />
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Card title={t('paginas.conversas.secoes.erro')} subtitle={t('paginas.conversas.textos.aPrimeiraRespostaFalha')} noBodyPadding>
          <div className="demo-chat-card">
            <ChatDemo inicial={[]} falhar vazio={<EmptyState title={t('paginas.conversas.textos.facaUmaPergunta')} description={t('paginas.conversas.textos.aPrimeiraRespostaVai')} icon="message-square" />} />
          </div>
        </Card>
        <Card title={t('paginas.conversas.secoes.vazio')} subtitle={t('paginas.conversas.textos.cardComAlturaFixa')} noBodyPadding>
          <div className="demo-chat-card">
            <ChatDemo inicial={[]} />
          </div>
        </Card>
      </div>

      <Bloco titulo={t('paginas.conversas.secoes.mensagensSoltas')} descricao={t('paginas.conversas.textos.todosOsEstadosSem')}>
        <Message author="user" name={tc("Você")} time={new Date()} state="sending">{t('paginas.conversas.textos.mensagemAindaSendoEnviada')}</Message>
        <Message author="assistant" name={tc("Assistente")} avatar state="generating" />
        <Message author="assistant" name={tc("Assistente")} avatar state="generating">{t('paginas.conversas.textos.textoParcialComO')}</Message>
        <Message author="assistant" name={tc("Assistente")} avatar state="error" error={t('paginas.conversas.textos.oServicoDemorouDemais')} onRetry={() => undefined}>{t('paginas.conversas.textos.comecoDeRespostaQue')}</Message>
        <Message author="assistant" name={tc("Assistente")} avatar copyable footer={<Sources items={fontesNoIdioma(FONTES_FRETE, tc)} defaultOpen />}>{t('paginas.conversas.textos.respostaConcluidaComAs')}</Message>
        <Message author="system">{t('paginas.conversas.textos.anaPereiraEntrouNa')}</Message>
      </Bloco>
    </div>
  );
}
