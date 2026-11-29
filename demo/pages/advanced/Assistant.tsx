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
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

/*
 * Template page of an AI assistant inside the system. Everything here is simulated, with no network:
 * in a real app, the answer comes from the API (in chunks, by streaming), the history is
 * saved in the database and the answer's Markdown is rendered by the app (e.g. react-markdown,
 * with `CodeBlock` in place of `code`). The "blocks" below play the role of that Markdown.
 */

type AnswerBlock =
  | { type: 'p'; text: string }
  | { type: 'title'; text: string }
  | { type: 'list'; items: string[]; sorted?: boolean }
  | { type: 'tabela'; columns: string[]; rows: string[][]; numeric?: number[] }
  | { type: 'code'; language: string; code: string };

interface Answer {
  blocks: AnswerBlock[];
  references?: SourceItem[];
}

interface AiMsg {
  id: number;
  author: 'user' | 'assistant';
  text?: string;
  answer?: Answer;
  /** How many blocks have arrived (the answer shows up little by little). */
  visibleItems?: number;
  attachments?: MessageAttachment[];
  tools?: string[];
  state: MessageState;
  time: Date;
  rating?: 'boa' | 'ruim';
}

interface AiChat {
  id: string;
  title: string;
  date: Date;
  pinned?: boolean;
  messages: AiMsg[];
}

/* ---------- respostas prontas ---------- */

const SALES_SOURCE: SourceItem[] = [
  { id: 'v1', title: 'Relatório de vendas · outubro', detail: 'Módulo Vendas', excerpt: 'Faturamento consolidado por região, com pedidos faturados entre 01/10 e 31/10.' },
  { id: 'v2', title: 'Metas comerciais 2026.xlsx', detail: 'Aba "Regiões"' },
];

const SALES: Answer = {
  blocks: [
    { type: 'p', text: 'O faturamento de outubro foi de <strong>R$ 1,28 milhão</strong>, 8% acima de setembro e 3% acima da meta.' },
    {
      type: 'tabela',
      columns: ['Região', 'Faturamento', 'Pedidos', 'Meta'],
      rows: [
        ['Sudeste', 'R$ 612.400', '1.284', '104%'],
        ['Sul', 'R$ 318.900', '702', '109%'],
        ['Nordeste', 'R$ 201.300', '455', '96%'],
        ['Centro-Oeste', 'R$ 98.700', '214', '91%'],
        ['Norte', 'R$ 48.200', '118', '88%'],
      ],
      numeric: [1, 2, 3],
    },
    {
      type: 'list',
      items: [
        'O <strong>Sul</strong> teve o melhor resultado sobre a meta, puxado pela promoção de Pix.',
        'Norte e Centro-Oeste ficaram abaixo da meta; o frete subiu 12% nessas regiões.',
        'O ticket médio ficou em <code>R$ 459,90</code>.',
      ],
    },
  ],
  references: SALES_SOURCE,
};

const SQL: Answer = {
  blocks: [
    { type: 'p', text: 'Esta é a consulta que soma o faturamento por região no mês:' },
    {
      type: 'code',
      language: 'sql',
      code: `SELECT c.regiao,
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
    { type: 'p', text: 'Para comparar com a meta, junte a tabela metas_regiao pelo campo regiao.' },
  ],
};

const OVERDUE: Answer = {
  blocks: [
    { type: 'p', text: 'Há 4 pedidos com a entrega atrasada:' },
    {
      type: 'tabela',
      columns: ['Pedido', 'Cliente', 'Previsto', 'Atraso'],
      rows: [
        ['#10482', 'Mercado Bom Preço', '05/11', '7 dias'],
        ['#10511', 'Farmácia Vida Plena', '07/11', '5 dias'],
        ['#10530', 'Padaria Pão Dourado', '09/11', '3 dias'],
        ['#10544', 'Loja Casa & Cia', '10/11', '2 dias'],
      ],
      numeric: [3],
    },
    { type: 'p', text: 'Três deles estão com a mesma transportadora. Quer que eu escreva o aviso para os clientes?' },
  ],
};

const EMAIL: Answer = {
  blocks: [
    { type: 'title', text: 'Assunto: boleto em aberto' },
    { type: 'p', text: 'Olá, tudo bem? Notamos que o boleto do pedido #10482, vencido em 05/11, ainda está em aberto.' },
    { type: 'p', text: 'Se o pagamento já foi feito, desconsidere esta mensagem. Se precisar de uma segunda via, é só responder este e-mail.' },
    { type: 'p', text: 'Obrigado!' },
  ],
};

const GENERIC: Answer = {
  blocks: [
    { type: 'p', text: 'Posso ajudar com os dados do sistema. Por exemplo:' },
    {
      type: 'list',
      sorted: true,
      items: ['Resumir vendas, pedidos e estoque de um período.', 'Gerar consultas e relatórios.', 'Escrever e-mails e avisos para clientes.'],
    },
  ],
};

function answerTo(text: string, attachments: MessageAttachment[], tx: DemoTranslator['t']): Answer {
  const t = text.toLowerCase();
  if (attachments.length) {
    return {
      blocks: [
        {
          type: 'p',
          text: attachments.length === 1
            ? tx('pages.assistant.texts.iReadFileKey', { name: attachments[0].name })
            : tx('pages.assistant.texts.iReadFilesKey', { n: attachments.length }),
        },
        { type: 'list', items: ['O documento trata de prazos e condições de entrega.', 'Há uma tabela de valores por região na página 2.', 'Nenhuma cláusula conflita com a política atual.'] },
      ],
    };
  }
  if (t.includes('sql') || t.includes('consulta')) return SQL;
  if (t.includes('atras') || t.includes('overdue') || t.includes('late')) return OVERDUE;
  if (t.includes('venda') || t.includes('sale')) return SALES;
  if (t.includes('mail') || t.includes('cobran')) return EMAIL;
  return GENERIC;
}

/** Plain text of the answer, for the copy button. */
function textOf(r: Answer, tc: DemoTranslator['tc']): string {
  const tx = (n: string): string => tc(n).replace(/<[^>]+>/g, '');
  return r.blocks
    .map((b) =>
      b.type === 'code'
        ? b.code
        : b.type === 'tabela'
          ? [b.columns, ...b.rows].map((l) => l.map(tx).join(' | ')).join('\n')
          : b.type === 'list'
            ? b.items.map((i, n) => `${b.sorted ? `${n + 1}.` : '-'} ${tx(i)}`).join('\n')
            : tx(b.text),
    )
    .join('\n\n');
}

/** "Rendered Markdown": in the app, it would come from the Markdown renderer. */
function AnswerContent({ answer, visibleItems }: { answer: Answer; visibleItems: number }) {
  const { tc } = useT();
  return (
    <>
      {answer.blocks.slice(0, visibleItems).map((b, i) => {
        if (b.type === 'p') return <p key={i}>{rich(tc(b.text))}</p>;
        if (b.type === 'title') return <h3 key={i}>{tc(b.text)}</h3>;
        if (b.type === 'code') return <CodeBlock key={i} language={b.language} code={b.code} />;
        if (b.type === 'list') {
          const L = b.sorted ? 'ol' : 'ul';
          return (
            <L key={i}>
              {b.items.map((it, n) => (
                <li key={n}>{rich(tc(it))}</li>
              ))}
            </L>
          );
        }
        return (
          <table key={i}>
            <thead>
              <tr>
                {b.columns.map((c, n) => (
                  <th key={c} className={b.numeric?.includes(n) ? 'is-num' : undefined}>
                    {tc(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((l) => (
                <tr key={l[0]}>
                  {l.map((c, n) => (
                    <td key={n} className={b.numeric?.includes(n) ? 'is-num' : undefined}>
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

const NOW = new Date();
const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 3600000);
const daysAgo = (d: number, h = 10) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - d, h);
const short = (question: string, answer: Answer, whenText: Date, id: number): AiMsg[] => [
  { id, author: 'user', text: question, state: 'done', time: whenText },
  { id: id + 1, author: 'assistant', answer, visibleItems: answer.blocks.length, state: 'done', time: whenText },
];

function initialHistory(): AiChat[] {
  return [
    {
      id: 'c1',
      title: 'Vendas de outubro por região',
      date: hoursAgo(0.5),
      messages: [
        ...short('Resuma as vendas de outubro por região.', SALES, hoursAgo(0.6), 1),
        ...short('Qual consulta você usou?', SQL, hoursAgo(0.5), 3),
      ],
    },
    { id: 'c2', title: 'Pedidos atrasados da semana', date: hoursAgo(3), messages: short('Liste os pedidos atrasados.', OVERDUE, hoursAgo(3), 10) },
    { id: 'c3', title: 'E-mail de cobrança', date: daysAgo(1), messages: short('Escreva um e-mail de cobrança educado.', EMAIL, daysAgo(1), 20) },
    { id: 'c4', title: 'Fretes do Sul e do Nordeste', date: daysAgo(3), messages: short('Compare os fretes do Sul e do Nordeste.', GENERIC, daysAgo(3), 30) },
    { id: 'c5', title: 'Metas do trimestre', date: daysAgo(12), pinned: true, messages: short('Quais são as metas do trimestre?', GENERIC, daysAgo(12), 40) },
    { id: 'c6', title: 'Política de devolução', date: daysAgo(20), messages: short('Resuma a política de devolução.', GENERIC, daysAgo(20), 50) },
    { id: 'c7', title: 'Planejamento de estoque', date: daysAgo(48), messages: short('Como planejar o estoque de dezembro?', GENERIC, daysAgo(48), 60) },
  ];
}

const SUGGESTIONS = (t: DemoTranslator['t']): ChatSuggestion[] => ([
  { title: t('pages.assistant.texts.summarizeMonthsSales'), description: t('pages.assistant.texts.revenueRegionTarget'), icon: 'chart-line' },
  { title: t('pages.assistant.texts.listOverdueOrders'), description: t('pages.assistant.texts.customerDaysOverdue'), icon: 'truck' },
  { title: t('pages.assistant.texts.generateSqlQuerySales'), description: t('pages.assistant.texts.useReport'), icon: 'code' },
  { title: t('pages.assistant.texts.writeCollectionEmail'), description: t('pages.assistant.texts.politeDirect'), icon: 'mail' },
]);

const MODES = (t: DemoTranslator['t']) => ([
  { id: 'rapido', label: t('pages.assistant.texts.fast'), extra: t('pages.assistant.texts.shortAnswers') },
  { id: 'detalhado', label: t('pages.assistant.texts.detailed'), extra: t('pages.assistant.texts.thinksLonger') },
]);
const TOOLS = (t: DemoTranslator['t']): Record<string, string> => ({ docs: t('pages.assistant.texts.documents'), web: t('pages.assistant.texts.web') });

let seq = 1000;

/* ---------- the page ---------- */

export function AssistantPage() {
  const { t: tx, language, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [chats, setChats] = useState(initialHistory);
  const [active, setActive] = useState<string | null>('c1');
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [tools, setTools] = useState<string[]>([]);
  const [mode, setMode] = useState('rapido');
  const [generating, setGenerating] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const after = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));

  const chat = chats.find((c) => c.id === active) ?? null;
  const changeMsg = (chatId: string, idMsg: number, m: Partial<AiMsg>) =>
    setChats((l) => l.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((x) => (x.id === idMsg ? { ...x, ...m } : x)) } : c)));

  /** The answer "arrives" one block at a time, as in streaming. */
  const stream = (chatId: string, idMsg: number, answer: Answer) => {
    setGenerating(true);
    after(800, () => {
      let n = 0;
      const step = () => {
        n++;
        const end = n >= answer.blocks.length;
        changeMsg(chatId, idMsg, { answer, visibleItems: n, state: end ? 'done' : 'generating' });
        if (end) setGenerating(false);
        else after(260, step);
      };
      step();
    });
  };

  const send = (t: string) => {
    const now = new Date();
    const readyAttachments = attachments.filter((a) => !a.error);
    let chatId = active;
    const idU = ++seq;
    const idR = ++seq;
    const updated: AiMsg[] = [
      { id: idU, author: 'user', text: t, attachments: readyAttachments, tools: tools.map((f) => TOOLS(tx)[f]), state: 'done', time: now },
      { id: idR, author: 'assistant', state: 'generating', time: now, visibleItems: 0 },
    ];
    if (!chatId) {
      // new conversation: the title comes from the first question (the app can ask the AI for a title)
      chatId = `c${++seq}`;
      const title = t ? (t.length > 42 ? `${t.slice(0, 40)}…` : t) : (readyAttachments[0]?.name ?? tc('Nova conversa'));
      setChats((l) => [{ id: chatId!, title, date: now, messages: updated }, ...l]);
      setActive(chatId);
    } else {
      setChats((l) => l.map((c) => (c.id === chatId ? { ...c, date: now, messages: [...c.messages, ...updated] } : c)));
    }
    setText('');
    setAttachments([]);
    stream(chatId, idR, answerTo(t, readyAttachments, tx));
  };

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setGenerating(false);
    setChats((l) => l.map((c) => ({ ...c, messages: c.messages.map((m) => (m.state === 'generating' ? { ...m, state: 'done' as const } : m)) })));
  };

  const regenerate = (m: AiMsg) => {
    if (!chat || generating) return;
    const i = chat.messages.findIndex((x) => x.id === m.id);
    const question = chat.messages[i - 1];
    changeMsg(chat.id, m.id, { state: 'generating', visibleItems: 0, rating: undefined });
    stream(chat.id, m.id, answerTo(question?.text ?? '', question?.attachments ?? [], tx));
  };

  const rate = (m: AiMsg, rating: 'boa' | 'ruim') => {
    if (!chat) return;
    const next = m.rating === rating ? undefined : rating;
    changeMsg(chat.id, m.id, { rating: next });
    if (next) toast.success(t('pages.assistant.texts.thanksFeedback'), next === 'boa' ? t('pages.assistant.texts.helpsImproveAnswers') : t('pages.assistant.texts.wellUseImprove'));
  };

  // attachments: the "upload" goes up little by little (in the app, the progress would come from the real upload)
  const attach = (files: File[]) => {
    const large = 20 * 1024 * 1024;
    const updated = files.map((f) => ({ id: ++seq, name: f.name, size: f.size, type: f.type, progress: 0, error: f.size > large ? t('pages.assistant.texts.largerThan20Mb') : undefined }));
    setAttachments((l) => [...l, ...updated]);
    for (const a of updated.filter((x) => !x.error)) {
      [35, 70, 100].forEach((p, i) => after(300 * (i + 1), () => setAttachments((l) => l.map((x) => (x.id === a.id ? { ...x, progress: p } : x)))));
    }
  };

  const nova = () => {
    setActive(null);
    setHistoryOpen(false);
  };
  const choose = (id: string | number) => {
    setActive(String(id));
    setHistoryOpen(false);
  };
  const remove = async (id: string | number) => {
    const c = chats.find((x) => x.id === id);
    if (!c || !(await confirm.remove({ message: t('pages.assistant.texts.chatWillDeleted', { title: c.title }) }))) return;
    setChats((l) => l.filter((x) => x.id !== id));
    if (active === id) setActive(null);
  };

  const history = (
    <ChatList
      items={chats.map((c) => ({ ...c, title: tc(c.title) }))}
      active={active}
      onSelect={choose}
      onNew={nova}
      onRename={(id, title) => setChats((l) => l.map((c) => (c.id === id ? { ...c, title } : c)))}
      onPin={(id, pinned) => setChats((l) => l.map((c) => (c.id === id ? { ...c, pinned } : c)))}
      onDelete={remove}
    />
  );

  const currentMode = MODES(t).find((m) => m.id === mode)!;
  const field = (
    <MessageInput
      value={text}
      onChange={setText}
      onSend={send}
      generating={generating}
      onStop={stop}
      placeholder={t('pages.assistant.texts.askAssistant')}
      attachments={attachments}
      onAttachmentRemove={(id) => setAttachments((l) => l.filter((a) => a.id !== id))}
      onFilesAdd={attach}
      extraActions={
        <>
          <DropdownMenu
            icon="plus"
            aria-label={t('pages.assistant.texts.add')}
            tooltip={t('pages.assistant.texts.attachTools')}
            severity="secondary"
            appearance="text"
            size="small"
            noArrow
            direction="top"
            items={[
              { id: 'anexar', label: t('pages.assistant.texts.attachFile'), icon: 'paperclip' },
              { type: 'divider' },
              { type: 'title', label: t('pages.assistant.texts.tools') },
              { id: 'docs', label: t('pages.assistant.texts.searchDocuments'), icon: 'file-search', active: tools.includes('docs') },
              { id: 'web', label: t('pages.assistant.texts.searchWeb'), icon: 'globe', active: tools.includes('web') },
            ]}
            onSelect={(id) => {
              if (id === 'anexar') file.current?.click();
              else setTools((l) => (l.includes(id) ? l.filter((f) => f !== id) : [...l, id]));
            }}
          />
          {tools.map((f) => (
            <Chip key={f} label={TOOLS(t)[f]} onRemove={() => setTools((l) => l.filter((x) => x !== f))} />
          ))}
          <DropdownMenu
            label={tc(currentMode.label)}
            icon="sparkles"
            aria-label={t('pages.assistant.texts.mode', { label: currentMode.label })}
            severity="secondary"
            appearance="text"
            size="small"
            direction="top"
            items={MODES(t).map((m) => ({ ...m, active: m.id === mode }))}
            onSelect={setMode}
          />
          <input
            ref={file}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              attach(Array.from(e.target.files ?? []));
              e.target.value = '';
            }}
          />
        </>
      }
    />
  );

  const aiAvatar = (
    <span className="demo-ai-avatar" aria-hidden="true">
      <Icon icon="sparkles" />
    </span>
  );

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.assistant.title')} icon="sparkles" breadcrumb>{t('pages.assistant.texts.templatePageAiAssistant')}</PageHeader>

      <div className="demo-ai">
        <aside className="demo-ai-side">{history}</aside>
        <section className="demo-ai-chat" aria-label={t('pages.assistant.texts.chatAssistant')}>
          <div className="demo-ai-top">
            <Button
              className="demo-ai-btn-history"
              icon="panel-left"
              aria-label={t('pages.assistant.texts.chatHistory')}
              tooltip={t('pages.assistant.texts.history')}
              severity="secondary"
              appearance="text"
              size="small"
              onClick={() => setHistoryOpen(true)}
            />
            <h2 className="demo-ai-title">{tc(chat?.title) ?? tc('Nova conversa')}</h2>
            {chat && <Button icon="square-pen" aria-label={t('pages.assistant.texts.newChat')} tooltip={t('pages.assistant.texts.newChat')} severity="secondary" appearance="text" size="small" onClick={nova} />}
          </div>
          <Chat
            label={tc(chat?.title) ?? t('pages.assistant.texts.newChat')}
            maxWidth="46rem"
            field={field}
            empty={
              <ChatWelcome
                icon="sparkles"
                title={t('pages.assistant.texts.anaHowCanI', { value: greetingByHour(NOW, language) })}
                description={t('pages.assistant.texts.askAboutSalesOrders')}
                suggestions={SUGGESTIONS(t)}
                onSelect={(s) => send(s.text ?? s.title)}
              >
                <p className="demo-ai-warning">{t('pages.assistant.texts.answersMayContainMistakes')}</p>
              </ChatWelcome>
            }
          >
            {chat?.messages.map((m) =>
              m.author === 'user' ? (
                <Message
                  key={m.id}
                  author="user"
                  name={tc("Você")}
                  time={m.time}
                  footer={
                    !!(m.attachments?.length || m.tools?.length) && (
                      <div className="demo-ai-attachments">
                        {m.attachments?.map((a) => <Chip key={a.id} label={tc(a.name)} />)}
                        {m.tools?.map((f) => <Chip key={f} field={tc("Com")} label={f} />)}
                      </div>
                    )
                  }
                >
                  {tc(m.text) || undefined}
                </Message>
              ) : (
                <Message
                  key={m.id}
                  author="assistant"
                  name={tc("Assistente")}
                  avatar={aiAvatar}
                  time={m.time}
                  state={m.state}
                  copyable={m.state === 'done'}
                  copyText={m.answer && textOf(m.answer, tc)}
                  footer={m.state === 'done' && m.answer?.references && <Sources items={m.answer.references.map((r) => ({ ...r, title: tc(r.title), detail: tc(r.detail), excerpt: tc(r.excerpt) }))} />}
                  actions={
                    m.state === 'done' && (
                      <>
                        <Button icon="refresh-cw" aria-label={t('pages.assistant.texts.regenerate')} tooltip={t('pages.assistant.texts.regenerate')} severity="secondary" appearance="text" size="small" disabled={generating} onClick={() => regenerate(m)} />
                        <Button
                          icon="thumbs-up"
                          aria-label={t('pages.assistant.texts.goodAnswer')}
                          tooltip={t('pages.assistant.texts.goodAnswer')}
                          severity="secondary"
                          appearance="text"
                          size="small"
                          pressed={m.rating === 'boa'}
                          onClick={() => rate(m, 'boa')}
                        />
                        <Button
                          icon="thumbs-down"
                          aria-label={t('pages.assistant.texts.badAnswer')}
                          tooltip={t('pages.assistant.texts.badAnswer')}
                          severity="secondary"
                          appearance="text"
                          size="small"
                          pressed={m.rating === 'ruim'}
                          onClick={() => rate(m, 'ruim')}
                        />
                      </>
                    )
                  }
                >
                  {m.answer && m.visibleItems ? <AnswerContent answer={m.answer} visibleItems={m.visibleItems} /> : undefined}
                </Message>
              ),
            )}
          </Chat>
        </section>
      </div>

      <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} title={t('pages.assistant.texts.chats')} icon="history" appearance="side" size="small">
        <div className="demo-ai-drawer">{history}</div>
      </Dialog>

      <div className="demo-columns">
        <Card title={t('pages.assistant.sections.koleComponents')} subtitle={t('pages.assistant.texts.whatPageUses')}>
          <ul className="demo-ai-list">
            <li>{rich(t('pages.assistant.texts.chatlistHistoryGroupedDate'))}</li>
            <li>{rich(t('pages.assistant.texts.chatChatwelcomeScrollingFollows'))}</li>
            <li>{rich(t('pages.assistant.texts.messageinputAttachmentsChipsDrag'))}</li>
            <li>{rich(t('pages.assistant.texts.messageRichContentTable'))}</li>
          </ul>
        </Card>
        <Card title={t('pages.assistant.sections.whatStaysApp')} subtitle={t('pages.assistant.texts.outsideLibrary')}>
          <ul className="demo-ai-list">
            <li>{rich(t('pages.assistant.texts.callModelsApiRead'))}</li>
            <li>{rich(t('pages.assistant.texts.saveFetchHistoryChatlist'))}</li>
            <li>{rich(t('pages.assistant.texts.uploadAttachmentsReportProgress'))}</li>
            <li>{rich(t('pages.assistant.texts.renderAnswersMarkdownE'))}</li>
            <li>{t('pages.assistant.texts.storeRatingsChatsAutomatic')}</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
