import { useEffect, useRef, useState } from 'react';
import {
  CodeBlock,
  Button,
  PageHeader,
  MessageInput,
  Card,
  Chip,
  Chat,
  Dialog,
  Icon,
  ChatWelcome,
  ChatList,
  DropdownMenu,
  Message,
  Sources,
  greetingByHour,
  useConfirm,
  useToast,
  type MessageAttachment,
  type MessageState,
  type SourceItem,
  type ChatSuggestion,
} from '../../../src';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

/*
 * Template page of an AI assistant inside the system. Everything here is simulated, with no network:
 * in a real app, the answer comes from the API (in chunks, by streaming), the history is
 * saved in the database and the answer's Markdown is rendered by the app (e.g. react-markdown,
 * with `CodeBlock` in place of `code`). The "blocks" below play the role of that Markdown.
 */

type BlocoResposta =
  | { tipo: 'p'; texto: string }
  | { tipo: 'title'; texto: string }
  | { tipo: 'list'; itens: string[]; ordenada?: boolean }
  | { tipo: 'tabela'; colunas: string[]; linhas: string[][]; numericas?: number[] }
  | { tipo: 'code'; linguagem: string; codigo: string };

interface Resposta {
  blocos: BlocoResposta[];
  referencias?: SourceItem[];
}

interface MsgIA {
  id: number;
  autor: 'user' | 'assistant';
  texto?: string;
  resposta?: Resposta;
  /** How many blocks have arrived (the answer shows up little by little). */
  visiveis?: number;
  anexos?: MessageAttachment[];
  ferramentas?: string[];
  estado: MessageState;
  hora: Date;
  avaliacao?: 'boa' | 'ruim';
}

interface ConversaIA {
  id: string;
  titulo: string;
  date: Date;
  fixada?: boolean;
  mensagens: MsgIA[];
}

/* ---------- respostas prontas ---------- */

const FONTE_VENDAS: SourceItem[] = [
  { id: 'v1', title: 'Relatório de vendas · outubro', detail: 'Módulo Vendas', excerpt: 'Faturamento consolidado por região, com pedidos faturados entre 01/10 e 31/10.' },
  { id: 'v2', title: 'Metas comerciais 2026.xlsx', detail: 'Aba "Regiões"' },
];

const VENDAS: Resposta = {
  blocos: [
    { tipo: 'p', texto: 'O faturamento de outubro foi de <strong>R$ 1,28 milhão</strong>, 8% acima de setembro e 3% acima da meta.' },
    {
      tipo: 'tabela',
      colunas: ['Região', 'Faturamento', 'Pedidos', 'Meta'],
      linhas: [
        ['Sudeste', 'R$ 612.400', '1.284', '104%'],
        ['Sul', 'R$ 318.900', '702', '109%'],
        ['Nordeste', 'R$ 201.300', '455', '96%'],
        ['Centro-Oeste', 'R$ 98.700', '214', '91%'],
        ['Norte', 'R$ 48.200', '118', '88%'],
      ],
      numericas: [1, 2, 3],
    },
    {
      tipo: 'list',
      itens: [
        'O <strong>Sul</strong> teve o melhor resultado sobre a meta, puxado pela promoção de Pix.',
        'Norte e Centro-Oeste ficaram abaixo da meta; o frete subiu 12% nessas regiões.',
        'O ticket médio ficou em <code>R$ 459,90</code>.',
      ],
    },
  ],
  referencias: FONTE_VENDAS,
};

const SQL: Resposta = {
  blocos: [
    { tipo: 'p', texto: 'Esta é a consulta que soma o faturamento por região no mês:' },
    {
      tipo: 'code',
      linguagem: 'sql',
      codigo: `SELECT c.regiao,
       SUM(p.valor_total)   AS faturamento,
       COUNT(*)             AS pedidos
  FROM pedidos p
  JOIN clientes c ON c.id = p.cliente_id
 WHERE p.situacao = 'faturado'
   AND p.faturado_em >= DATE '2026-10-01'
   AND p.faturado_em <  DATE '2026-11-01'
 GROUP BY c.regiao
 ORDER BY faturamento DESC;`,
    },
    { tipo: 'p', texto: 'Para comparar com a meta, junte a tabela metas_regiao pelo campo regiao.' },
  ],
};

const ATRASADOS: Resposta = {
  blocos: [
    { tipo: 'p', texto: 'Há 4 pedidos com a entrega atrasada:' },
    {
      tipo: 'tabela',
      colunas: ['Pedido', 'Cliente', 'Previsto', 'Atraso'],
      linhas: [
        ['#10482', 'Mercado Bom Preço', '05/11', '7 dias'],
        ['#10511', 'Farmácia Vida Plena', '07/11', '5 dias'],
        ['#10530', 'Padaria Pão Dourado', '09/11', '3 dias'],
        ['#10544', 'Loja Casa & Cia', '10/11', '2 dias'],
      ],
      numericas: [3],
    },
    { tipo: 'p', texto: 'Três deles estão com a mesma transportadora. Quer que eu escreva o aviso para os clientes?' },
  ],
};

const EMAIL: Resposta = {
  blocos: [
    { tipo: 'title', texto: 'Assunto: boleto em aberto' },
    { tipo: 'p', texto: 'Olá, tudo bem? Notamos que o boleto do pedido #10482, vencido em 05/11, ainda está em aberto.' },
    { tipo: 'p', texto: 'Se o pagamento já foi feito, desconsidere esta mensagem. Se precisar de uma segunda via, é só responder este e-mail.' },
    { tipo: 'p', texto: 'Obrigado!' },
  ],
};

const GENERICA: Resposta = {
  blocos: [
    { tipo: 'p', texto: 'Posso ajudar com os dados do sistema. Por exemplo:' },
    {
      tipo: 'list',
      ordenada: true,
      itens: ['Resumir vendas, pedidos e estoque de um período.', 'Gerar consultas e relatórios.', 'Escrever e-mails e avisos para clientes.'],
    },
  ],
};

function responderA(texto: string, anexos: MessageAttachment[], tx: TradutorDemo['t']): Resposta {
  const t = texto.toLowerCase();
  if (anexos.length) {
    return {
      blocos: [
        {
          tipo: 'p',
          texto: anexos.length === 1
            ? tx('paginas.assistente.textos.liOArquivo', { nome: anexos[0].name })
            : tx('paginas.assistente.textos.liOsArquivos', { n: anexos.length }),
        },
        { tipo: 'list', itens: ['O documento trata de prazos e condições de entrega.', 'Há uma tabela de valores por região na página 2.', 'Nenhuma cláusula conflita com a política atual.'] },
      ],
    };
  }
  if (t.includes('sql') || t.includes('consulta')) return SQL;
  if (t.includes('atras') || t.includes('overdue') || t.includes('late')) return ATRASADOS;
  if (t.includes('venda') || t.includes('sale')) return VENDAS;
  if (t.includes('mail') || t.includes('cobran')) return EMAIL;
  return GENERICA;
}

/** Plain text of the answer, for the copy button. */
function textoDe(r: Resposta, tc: TradutorDemo['tc']): string {
  const tx = (n: string): string => tc(n).replace(/<[^>]+>/g, '');
  return r.blocos
    .map((b) =>
      b.tipo === 'code'
        ? b.codigo
        : b.tipo === 'tabela'
          ? [b.colunas, ...b.linhas].map((l) => l.map(tx).join(' | ')).join('\n')
          : b.tipo === 'list'
            ? b.itens.map((i, n) => `${b.ordenada ? `${n + 1}.` : '-'} ${tx(i)}`).join('\n')
            : tx(b.texto),
    )
    .join('\n\n');
}

/** "Rendered Markdown": in the app, it would come from the Markdown renderer. */
function ConteudoResposta({ resposta, visiveis }: { resposta: Resposta; visiveis: number }) {
  const { tc } = useT();
  return (
    <>
      {resposta.blocos.slice(0, visiveis).map((b, i) => {
        if (b.tipo === 'p') return <p key={i}>{rico(tc(b.texto))}</p>;
        if (b.tipo === 'title') return <h3 key={i}>{tc(b.texto)}</h3>;
        if (b.tipo === 'code') return <CodeBlock key={i} language={b.linguagem} code={b.codigo} />;
        if (b.tipo === 'list') {
          const L = b.ordenada ? 'ol' : 'ul';
          return (
            <L key={i}>
              {b.itens.map((it, n) => (
                <li key={n}>{rico(tc(it))}</li>
              ))}
            </L>
          );
        }
        return (
          <table key={i}>
            <thead>
              <tr>
                {b.colunas.map((c, n) => (
                  <th key={c} className={b.numericas?.includes(n) ? 'is-num' : undefined}>
                    {tc(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.linhas.map((l) => (
                <tr key={l[0]}>
                  {l.map((c, n) => (
                    <td key={n} className={b.numericas?.includes(n) ? 'is-num' : undefined}>
                      {tc(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
    </>
  );
}

/* ---------- initial history ---------- */

const AGORA = new Date();
const horasAtras = (h: number) => new Date(AGORA.getTime() - h * 3600000);
const diasAtras = (d: number, h = 10) => new Date(AGORA.getFullYear(), AGORA.getMonth(), AGORA.getDate() - d, h);
const curta = (pergunta: string, resposta: Resposta, quando: Date, id: number): MsgIA[] => [
  { id, autor: 'user', texto: pergunta, estado: 'done', hora: quando },
  { id: id + 1, autor: 'assistant', resposta, visiveis: resposta.blocos.length, estado: 'done', hora: quando },
];

function historicoInicial(): ConversaIA[] {
  return [
    {
      id: 'c1',
      titulo: 'Vendas de outubro por região',
      date: horasAtras(0.5),
      mensagens: [
        ...curta('Resuma as vendas de outubro por região.', VENDAS, horasAtras(0.6), 1),
        ...curta('Qual consulta você usou?', SQL, horasAtras(0.5), 3),
      ],
    },
    { id: 'c2', titulo: 'Pedidos atrasados da semana', date: horasAtras(3), mensagens: curta('Liste os pedidos atrasados.', ATRASADOS, horasAtras(3), 10) },
    { id: 'c3', titulo: 'E-mail de cobrança', date: diasAtras(1), mensagens: curta('Escreva um e-mail de cobrança educado.', EMAIL, diasAtras(1), 20) },
    { id: 'c4', titulo: 'Fretes do Sul e do Nordeste', date: diasAtras(3), mensagens: curta('Compare os fretes do Sul e do Nordeste.', GENERICA, diasAtras(3), 30) },
    { id: 'c5', titulo: 'Metas do trimestre', date: diasAtras(12), fixada: true, mensagens: curta('Quais são as metas do trimestre?', GENERICA, diasAtras(12), 40) },
    { id: 'c6', titulo: 'Política de devolução', date: diasAtras(20), mensagens: curta('Resuma a política de devolução.', GENERICA, diasAtras(20), 50) },
    { id: 'c7', titulo: 'Planejamento de estoque', date: diasAtras(48), mensagens: curta('Como planejar o estoque de dezembro?', GENERICA, diasAtras(48), 60) },
  ];
}

const SUGESTOES = (t: TradutorDemo['t']): ChatSuggestion[] => ([
  { title: t('paginas.assistente.textos.resumirAsVendasDo'), description: t('paginas.assistente.textos.faturamentoPorRegiaoE'), icon: 'chart-line' },
  { title: t('paginas.assistente.textos.listarPedidosAtrasados'), description: t('paginas.assistente.textos.comClienteEDias'), icon: 'truck' },
  { title: t('paginas.assistente.textos.gerarAConsultaSql'), description: t('paginas.assistente.textos.paraUsarNoRelatorio'), icon: 'code' },
  { title: t('paginas.assistente.textos.escreverUmEMail'), description: t('paginas.assistente.textos.educadoEDireto'), icon: 'mail' },
]);

const MODOS = (t: TradutorDemo['t']) => ([
  { id: 'rapido', rotulo: t('paginas.assistente.textos.rapido'), extra: t('paginas.assistente.textos.respostasCurtas') },
  { id: 'detalhado', rotulo: t('paginas.assistente.textos.detalhado'), extra: t('paginas.assistente.textos.pensaMais') },
]);
const FERRAMENTAS = (t: TradutorDemo['t']): Record<string, string> => ({ docs: t('paginas.assistente.textos.documentos'), web: t('paginas.assistente.textos.web') });

let seq = 1000;

/* ---------- the page ---------- */

export function PaginaAssistente() {
  const { t: tx, idioma, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [conversas, setConversas] = useState(historicoInicial);
  const [ativa, setAtiva] = useState<string | null>('c1');
  const [texto, setTexto] = useState('');
  const [anexos, setAnexos] = useState<MessageAttachment[]>([]);
  const [ferramentas, setFerramentas] = useState<string[]>([]);
  const [modo, setModo] = useState('rapido');
  const [gerando, setGerando] = useState(false);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const arquivo = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const depois = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));

  const conversa = conversas.find((c) => c.id === ativa) ?? null;
  const mudarMsg = (idConv: string, idMsg: number, m: Partial<MsgIA>) =>
    setConversas((l) => l.map((c) => (c.id === idConv ? { ...c, mensagens: c.mensagens.map((x) => (x.id === idMsg ? { ...x, ...m } : x)) } : c)));

  /** The answer "arrives" one block at a time, as in streaming. */
  const transmitir = (idConv: string, idMsg: number, resposta: Resposta) => {
    setGerando(true);
    depois(800, () => {
      let n = 0;
      const passo = () => {
        n++;
        const fim = n >= resposta.blocos.length;
        mudarMsg(idConv, idMsg, { resposta, visiveis: n, estado: fim ? 'done' : 'generating' });
        if (fim) setGerando(false);
        else depois(260, passo);
      };
      passo();
    });
  };

  const enviar = (t: string) => {
    const agora = new Date();
    const anexosProntos = anexos.filter((a) => !a.error);
    let idConv = ativa;
    const idU = ++seq;
    const idR = ++seq;
    const novas: MsgIA[] = [
      { id: idU, autor: 'user', texto: t, anexos: anexosProntos, ferramentas: ferramentas.map((f) => FERRAMENTAS(tx)[f]), estado: 'done', hora: agora },
      { id: idR, autor: 'assistant', estado: 'generating', hora: agora, visiveis: 0 },
    ];
    if (!idConv) {
      // new conversation: the title comes from the first question (the app can ask the AI for a title)
      idConv = `c${++seq}`;
      const titulo = t ? (t.length > 42 ? `${t.slice(0, 40)}…` : t) : (anexosProntos[0]?.name ?? tc('Nova conversa'));
      setConversas((l) => [{ id: idConv!, titulo, date: agora, mensagens: novas }, ...l]);
      setAtiva(idConv);
    } else {
      setConversas((l) => l.map((c) => (c.id === idConv ? { ...c, date: agora, mensagens: [...c.mensagens, ...novas] } : c)));
    }
    setTexto('');
    setAnexos([]);
    transmitir(idConv, idR, responderA(t, anexosProntos, tx));
  };

  const parar = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setGerando(false);
    setConversas((l) => l.map((c) => ({ ...c, mensagens: c.mensagens.map((m) => (m.estado === 'generating' ? { ...m, estado: 'done' as const } : m)) })));
  };

  const gerarDeNovo = (m: MsgIA) => {
    if (!conversa || gerando) return;
    const i = conversa.mensagens.findIndex((x) => x.id === m.id);
    const pergunta = conversa.mensagens[i - 1];
    mudarMsg(conversa.id, m.id, { estado: 'generating', visiveis: 0, avaliacao: undefined });
    transmitir(conversa.id, m.id, responderA(pergunta?.texto ?? '', pergunta?.anexos ?? [], tx));
  };

  const avaliar = (m: MsgIA, avaliacao: 'boa' | 'ruim') => {
    if (!conversa) return;
    const nova = m.avaliacao === avaliacao ? undefined : avaliacao;
    mudarMsg(conversa.id, m.id, { avaliacao: nova });
    if (nova) toast.success(t('paginas.assistente.textos.obrigadoPeloRetorno'), nova === 'boa' ? t('paginas.assistente.textos.issoAjudaAMelhorar') : t('paginas.assistente.textos.vamosUsarIssoPara'));
  };

  // attachments: the "upload" goes up little by little (in the app, the progress would come from the real upload)
  const anexar = (arquivos: File[]) => {
    const grande = 20 * 1024 * 1024;
    const novos = arquivos.map((f) => ({ id: ++seq, name: f.name, size: f.size, type: f.type, progress: 0, error: f.size > grande ? t('paginas.assistente.textos.maiorQue20Mb') : undefined }));
    setAnexos((l) => [...l, ...novos]);
    for (const a of novos.filter((x) => !x.error)) {
      [35, 70, 100].forEach((p, i) => depois(300 * (i + 1), () => setAnexos((l) => l.map((x) => (x.id === a.id ? { ...x, progress: p } : x)))));
    }
  };

  const nova = () => {
    setAtiva(null);
    setHistoricoAberto(false);
  };
  const escolher = (id: string | number) => {
    setAtiva(String(id));
    setHistoricoAberto(false);
  };
  const excluir = async (id: string | number) => {
    const c = conversas.find((x) => x.id === id);
    if (!c || !(await confirmar.remove({ message: t('paginas.assistente.textos.aConversaTituloSera', { titulo: c.titulo }) }))) return;
    setConversas((l) => l.filter((x) => x.id !== id));
    if (ativa === id) setAtiva(null);
  };

  const historico = (
    <ChatList
      items={conversas.map((c) => ({ ...c, title: tc(c.titulo) }))}
      active={ativa}
      onSelect={escolher}
      onNew={nova}
      onRename={(id, titulo) => setConversas((l) => l.map((c) => (c.id === id ? { ...c, titulo } : c)))}
      onPin={(id, fixada) => setConversas((l) => l.map((c) => (c.id === id ? { ...c, fixada } : c)))}
      onDelete={excluir}
    />
  );

  const modoAtual = MODOS(t).find((m) => m.id === modo)!;
  const campo = (
    <MessageInput
      value={texto}
      onChange={setTexto}
      onSend={enviar}
      generating={gerando}
      onStop={parar}
      placeholder={t('paginas.assistente.textos.pergunteAoAssistente')}
      attachments={anexos}
      onAttachmentRemove={(id) => setAnexos((l) => l.filter((a) => a.id !== id))}
      onFilesAdd={anexar}
      extraActions={
        <>
          <DropdownMenu
            icon="plus"
            aria-label={t('paginas.assistente.textos.adicionar')}
            tooltip={t('paginas.assistente.textos.anexarEFerramentas')}
            severity="secondary"
            appearance="text"
            size="small"
            noArrow
            direction="top"
            items={[
              { id: 'anexar', label: t('paginas.assistente.textos.anexarArquivo'), icon: 'paperclip' },
              { type: 'divider' },
              { type: 'title', label: t('paginas.assistente.textos.ferramentas') },
              { id: 'docs', label: t('paginas.assistente.textos.buscarNosDocumentos'), icon: 'file-search', active: ferramentas.includes('docs') },
              { id: 'web', label: t('paginas.assistente.textos.pesquisarNaWeb'), icon: 'globe', active: ferramentas.includes('web') },
            ]}
            onSelect={(id) => {
              if (id === 'anexar') arquivo.current?.click();
              else setFerramentas((l) => (l.includes(id) ? l.filter((f) => f !== id) : [...l, id]));
            }}
          />
          {ferramentas.map((f) => (
            <Chip key={f} label={FERRAMENTAS(t)[f]} onRemove={() => setFerramentas((l) => l.filter((x) => x !== f))} />
          ))}
          <DropdownMenu
            label={tc(modoAtual.rotulo)}
            icon="sparkles"
            aria-label={t('paginas.assistente.textos.modoRotulo', { rotulo: modoAtual.rotulo })}
            severity="secondary"
            appearance="text"
            size="small"
            direction="top"
            items={MODOS(t).map((m) => ({ ...m, active: m.id === modo }))}
            onSelect={setModo}
          />
          <input
            ref={arquivo}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              anexar(Array.from(e.target.files ?? []));
              e.target.value = '';
            }}
          />
        </>
      }
    />
  );

  const avatarIA = (
    <span className="demo-ia-avatar" aria-hidden="true">
      <Icon icon="sparkles" />
    </span>
  );

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.assistente.titulo')} icon="sparkles" breadcrumb>{t('paginas.assistente.textos.paginaModeloDeUm')}</PageHeader>

      <div className="demo-ia">
        <aside className="demo-ia-lado">{historico}</aside>
        <section className="demo-ia-chat" aria-label={t('paginas.assistente.textos.conversaComOAssistente')}>
          <div className="demo-ia-topo">
            <Button
              className="demo-ia-bt-historico"
              icon="panel-left"
              aria-label={t('paginas.assistente.textos.historicoDeConversas')}
              tooltip={t('paginas.assistente.textos.historico')}
              severity="secondary"
              appearance="text"
              size="small"
              onClick={() => setHistoricoAberto(true)}
            />
            <h2 className="demo-ia-titulo">{tc(conversa?.titulo) ?? tc('Nova conversa')}</h2>
            {conversa && <Button icon="square-pen" aria-label={t('paginas.assistente.textos.novaConversa')} tooltip={t('paginas.assistente.textos.novaConversa')} severity="secondary" appearance="text" size="small" onClick={nova} />}
          </div>
          <Chat
            label={tc(conversa?.titulo) ?? t('paginas.assistente.textos.novaConversa')}
            maxWidth="46rem"
            field={campo}
            empty={
              <ChatWelcome
                icon="sparkles"
                title={t('paginas.assistente.textos.valorAnaComoPosso', { valor: greetingByHour(AGORA, idioma) })}
                description={t('paginas.assistente.textos.pergunteSobreVendasPedidos')}
                suggestions={SUGESTOES(t)}
                onSelect={(s) => enviar(s.text ?? s.title)}
              >
                <p className="demo-ia-aviso">{t('paginas.assistente.textos.asRespostasPodemConter')}</p>
              </ChatWelcome>
            }
          >
            {conversa?.mensagens.map((m) =>
              m.autor === 'user' ? (
                <Message
                  key={m.id}
                  author="user"
                  name={tc("Você")}
                  time={m.hora}
                  footer={
                    !!(m.anexos?.length || m.ferramentas?.length) && (
                      <div className="demo-ia-anexos">
                        {m.anexos?.map((a) => <Chip key={a.id} label={tc(a.name)} />)}
                        {m.ferramentas?.map((f) => <Chip key={f} field={tc("Com")} label={f} />)}
                      </div>
                    )
                  }
                >
                  {tc(m.texto) || undefined}
                </Message>
              ) : (
                <Message
                  key={m.id}
                  author="assistant"
                  name={tc("Assistente")}
                  avatar={avatarIA}
                  time={m.hora}
                  state={m.estado}
                  copyable={m.estado === 'done'}
                  copyText={m.resposta && textoDe(m.resposta, tc)}
                  footer={m.estado === 'done' && m.resposta?.referencias && <Sources items={m.resposta.referencias.map((r) => ({ ...r, title: tc(r.title), detail: tc(r.detail), excerpt: tc(r.excerpt) }))} />}
                  actions={
                    m.estado === 'done' && (
                      <>
                        <Button icon="refresh-cw" aria-label={t('paginas.assistente.textos.gerarDeNovo')} tooltip={t('paginas.assistente.textos.gerarDeNovo')} severity="secondary" appearance="text" size="small" disabled={gerando} onClick={() => gerarDeNovo(m)} />
                        <Button
                          icon="thumbs-up"
                          aria-label={t('paginas.assistente.textos.boaResposta')}
                          tooltip={t('paginas.assistente.textos.boaResposta')}
                          severity="secondary"
                          appearance="text"
                          size="small"
                          pressed={m.avaliacao === 'boa'}
                          onClick={() => avaliar(m, 'boa')}
                        />
                        <Button
                          icon="thumbs-down"
                          aria-label={t('paginas.assistente.textos.respostaRuim')}
                          tooltip={t('paginas.assistente.textos.respostaRuim')}
                          severity="secondary"
                          appearance="text"
                          size="small"
                          pressed={m.avaliacao === 'ruim'}
                          onClick={() => avaliar(m, 'ruim')}
                        />
                      </>
                    )
                  }
                >
                  {m.resposta && m.visiveis ? <ConteudoResposta resposta={m.resposta} visiveis={m.visiveis} /> : undefined}
                </Message>
              ),
            )}
          </Chat>
        </section>
      </div>

      <Dialog open={historicoAberto} onClose={() => setHistoricoAberto(false)} title={t('paginas.assistente.textos.conversas')} icon="history" appearance="side" size="small">
        <div className="demo-ia-gaveta">{historico}</div>
      </Dialog>

      <div className="demo-colunas">
        <Card title={t('paginas.assistente.secoes.componentesKole')} subtitle={t('paginas.assistente.textos.oQueEstaPagina')}>
          <ul className="demo-ia-lista">
            <li>{rico(t('paginas.assistente.textos.listaconversasHistoricoAgrupadoPor'))}</li>
            <li>{rico(t('paginas.assistente.textos.conversaInicioconversaRolagemQue'))}</li>
            <li>{rico(t('paginas.assistente.textos.campomensagemAnexosEmChips'))}</li>
            <li>{rico(t('paginas.assistente.textos.mensagemConteudoRicoTabela'))}</li>
          </ul>
        </Card>
        <Card title={t('paginas.assistente.secoes.ficaComApp')} subtitle={t('paginas.assistente.textos.foraDaBiblioteca')}>
          <ul className="demo-ia-lista">
            <li>{rico(t('paginas.assistente.textos.chamarAApiDo'))}</li>
            <li>{rico(t('paginas.assistente.textos.salvarEBuscarO'))}</li>
            <li>{rico(t('paginas.assistente.textos.enviarOsAnexosE'))}</li>
            <li>{rico(t('paginas.assistente.textos.renderizarOMarkdownDa'))}</li>
            <li>{t('paginas.assistente.textos.guardarAsAvaliacoesE')}</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
