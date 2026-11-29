import type { KanbanColumn, KanbanColor, KanbanTag, AvatarPerson, Priority, TaskStatus, TaskItem } from '../../../src';
import { scene, portrait } from '../Block';
import { activeLocale } from '../../i18n/formats';

/*
 * Fictitious data for the Kanban and Tasks screens. Dates come from "today" (the
 * visual test freezes the clock, so the screens always come out the same).
 */

/** `YYYY-MM-DD` `dias` days from now (negative = in the past). */
export function day(days: number, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** The instant `horas` hours ago. */
export const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000);

export interface Person extends AvatarPerson {
  id: string;
}

export const PEOPLE: Person[] = [
  { id: 'ana', name: 'Ana Souza', photo: portrait('#1f5fe0', 'AS') },
  { id: 'bruno', name: 'Bruno Lima' },
  { id: 'carla', name: 'Carla Mendes', photo: portrait('#13795b', 'CM') },
  { id: 'diego', name: 'Diego Rocha' },
  { id: 'elisa', name: 'Elisa Prado', photo: portrait('#7c3aed', 'EP') },
  { id: 'fabio', name: 'Fábio Nunes' },
];
export const person = (id: string) => PEOPLE.find((p) => p.id === id)!;
export const people = (ids: string[]) => ids.map(person);

export interface DemoTag extends KanbanTag {
  id: string;
}

export const TAGS: DemoTag[] = [
  { id: 'design', label: 'Design', color: 'chart-4' },
  { id: 'front', label: 'Front-end', color: 'primary' },
  { id: 'back', label: 'Back-end', color: 'chart-6' },
  { id: 'conteudo', label: 'Conteúdo', color: 'chart-3' },
  { id: 'bug', label: 'Bug', color: 'danger' },
  { id: 'urgente', label: 'Urgente', color: 'warning' },
  { id: 'cliente', label: 'Cliente', color: 'chart-2' },
  { id: 'financeiro', label: 'Financeiro', color: 'chart-5' },
];
export const tags = (ids: string[]) => ids.map((id) => TAGS.find((e) => e.id === id)!);

export interface Subtask {
  id: string;
  text: string;
  done: boolean;
}

export interface Comment {
  author: string;
  text: string;
  whenText: Date;
}

export interface DemoCard {
  id: string;
  title: string;
  description?: string;
  cover?: string;
  tags: string[];
  priority?: Priority;
  due?: string;
  assignees: string[];
  subtasks: Subtask[];
  attachments?: number;
  comments: Comment[];
  /** Sales pipeline deal (CRM): shows in the card's `extra` slot. */
  business?: { company: string; value: number; chance: number };
}

export type DemoColumn = KanbanColumn<DemoCard>;

export interface DemoBoard {
  id: string;
  name: string;
  description: string;
  color: KanbanColor;
  favorite: boolean;
  updated: Date;
  members: string[];
  /** Column where the card counts as done (green due date, board progress). */
  doneColumn?: string;
  columns: DemoColumn[];
}

let seq = 0;
const sub = (text: string, done = false): Subtask => ({ id: `s${++seq}`, text, done });
const card = (c: Partial<DemoCard> & { id: string; title: string }): DemoCard => ({
  tags: [],
  assignees: [],
  subtasks: [],
  comments: [],
  ...c,
});

export function initialBoards(): DemoBoard[] {
  return [
    {
      id: 'site-launch',
      name: 'Lançamento do site',
      description: 'Novo site institucional com loja e blog.',
      color: 'primary',
      favorite: true,
      updated: hoursAgo(2),
      members: ['ana', 'bruno', 'carla', 'diego', 'elisa'],
      doneColumn: 'feito',
      columns: [
        {
          id: 'fazer',
          title: 'A fazer',
          color: 'neutral',
          items: [
            card({
              id: 'c1',
              title: 'Escrever os textos da página Sobre',
              description: 'História da empresa, missão e equipe, em até 600 palavras.',
              tags: ['conteudo'],
              priority: 'medium',
              due: day(5),
              assignees: ['carla'],
              subtasks: [sub('Rascunho'), sub('Revisão'), sub('Fotos da equipe')],
            }),
            card({
              id: 'c2',
              title: 'Configurar o domínio e o certificado',
              tags: ['back'],
              priority: 'high',
              due: day(1),
              assignees: ['diego'],
              comments: [{ author: 'diego', text: 'O registro do domínio já foi renovado.', whenText: hoursAgo(20) }],
            }),
            card({ id: 'c3', title: 'Política de privacidade', tags: ['conteudo'], priority: 'low', assignees: ['ana'] }),
          ],
        },
        {
          id: 'andamento',
          title: 'Em andamento',
          color: 'info',
          limit: 3,
          items: [
            card({
              id: 'c4',
              title: 'Layout da página inicial',
              description: 'Faixa principal, destaques de produto e depoimentos.',
              cover: scene('#4fb3e8', '#15803d'),
              tags: ['design', 'urgente'],
              priority: 'critical',
              due: day(-1),
              assignees: ['elisa', 'ana', 'bruno', 'carla'],
              subtasks: [sub('Desktop', true), sub('Celular', true), sub('Modo escuro'), sub('Aprovação do cliente')],
              attachments: 3,
              comments: [
                { author: 'ana', text: 'O cliente pediu mais destaque para a loja.', whenText: hoursAgo(30) },
                { author: 'elisa', text: 'Ajustei a faixa principal, podem revisar?', whenText: hoursAgo(3) },
              ],
            }),
            card({
              id: 'c5',
              title: 'Carrinho e checkout',
              tags: ['front', 'back'],
              priority: 'high',
              due: day(0),
              assignees: ['bruno', 'diego'],
              subtasks: [sub('Carrinho', true), sub('Frete', true), sub('Pagamento com Pix')],
              attachments: 1,
            }),
          ],
        },
        {
          id: 'revisao',
          title: 'Revisão',
          color: 'warning',
          items: [
            card({
              id: 'c6',
              title: 'Corrigir o menu no celular',
              description: 'O menu não fecha ao tocar fora dele no Safari.',
              tags: ['bug', 'front'],
              priority: 'high',
              due: day(2),
              assignees: ['bruno'],
              comments: [{ author: 'carla', text: 'Reproduzi no iPhone 13.', whenText: hoursAgo(5) }],
            }),
          ],
        },
        {
          id: 'feito',
          title: 'Concluído',
          color: 'success',
          items: [
            card({
              id: 'c7',
              title: 'Identidade visual',
              tags: ['design'],
              due: day(-6),
              assignees: ['elisa'],
              subtasks: [sub('Logo', true), sub('Cores', true), sub('Tipografia', true)],
              attachments: 5,
            }),
            card({ id: 'c8', title: 'Escolher a hospedagem', tags: ['back'], due: day(-10), assignees: ['diego'] }),
          ],
        },
      ],
    },
    {
      id: 'sales',
      name: 'Funil de vendas',
      description: 'Negócios do trimestre, da prospecção ao fechamento.',
      color: 'chart-2',
      favorite: true,
      updated: hoursAgo(26),
      members: ['ana', 'fabio'],
      doneColumn: 'fechado',
      columns: [
        {
          id: 'prospeccao',
          title: 'Prospecção',
          color: 'neutral',
          items: [
            card({ id: 'v1', title: 'Plano anual de manutenção', assignees: ['fabio'], business: { company: 'Padaria Pão Dourado', value: 4800, chance: 20 } }),
            card({ id: 'v2', title: 'Sistema de pedidos', assignees: ['ana'], business: { company: 'Restaurante Sabor Caseiro', value: 12500, chance: 30 } }),
          ],
        },
        {
          id: 'proposta',
          title: 'Proposta enviada',
          color: 'info',
          items: [
            card({
              id: 'v3',
              title: 'Loja virtual',
              tags: ['cliente'],
              due: day(3),
              assignees: ['fabio'],
              business: { company: 'Loja Casa & Cia', value: 28000, chance: 60 },
            }),
          ],
        },
        {
          id: 'negociacao',
          title: 'Negociação',
          color: 'warning',
          items: [
            card({
              id: 'v4',
              title: 'Integração com o ERP',
              tags: ['urgente'],
              priority: 'high',
              due: day(-2),
              assignees: ['ana', 'fabio'],
              business: { company: 'Distribuidora Litoral', value: 46000, chance: 75 },
            }),
          ],
        },
        {
          id: 'fechado',
          title: 'Fechado',
          color: 'success',
          items: [card({ id: 'v5', title: 'Site institucional', assignees: ['ana'], business: { company: 'Clínica Bem-Estar', value: 9600, chance: 100 } })],
        },
      ],
    },
    {
      id: 'suporte',
      name: 'Atendimento e suporte',
      description: 'Chamados dos clientes, do pedido à solução.',
      color: 'chart-6',
      favorite: false,
      updated: hoursAgo(4),
      members: ['carla', 'diego', 'bruno'],
      doneColumn: 'resolvidos',
      columns: [
        {
          id: 'novos',
          title: 'Novos',
          items: [
            card({ id: 's1', title: 'Erro ao emitir boleto', tags: ['bug', 'financeiro'], priority: 'critical', due: day(0), assignees: ['diego'] }),
            card({ id: 's2', title: 'Trocar o e-mail de acesso', priority: 'low', assignees: ['carla'] }),
          ],
        },
        { id: 'atendimento', title: 'Em atendimento', limit: 4, items: [card({ id: 's3', title: 'Relatório de vendas em branco', tags: ['bug'], priority: 'medium', assignees: ['bruno'] })] },
        { id: 'aguardando', title: 'Aguardando cliente', items: [] },
        { id: 'resolvidos', title: 'Resolvidos', items: [card({ id: 's4', title: 'Importar planilha de clientes', assignees: ['carla'] })] },
      ],
    },
    {
      id: 'black-friday',
      name: 'Campanha de Black Friday',
      description: 'Peças, e-mails e posts da campanha de novembro.',
      color: 'chart-5',
      favorite: false,
      updated: hoursAgo(72),
      members: ['elisa', 'ana'],
      doneColumn: 'publicado',
      columns: [
        { id: 'ideias', title: 'Ideias', items: [card({ id: 'b1', title: 'Contagem regressiva no site', tags: ['design'], assignees: ['elisa'] })] },
        { id: 'producao', title: 'Produção', items: [card({ id: 'b2', title: 'E-mail de pré-venda', tags: ['conteudo'], due: day(4), assignees: ['ana'] })] },
        { id: 'publicado', title: 'Publicado', items: [] },
      ],
    },
    {
      id: 'planejamento',
      name: 'Planejamento do próximo ano',
      description: 'Metas e projetos ainda por definir.',
      color: 'chart-3',
      favorite: false,
      updated: hoursAgo(240),
      members: ['ana'],
      columns: [],
    },
  ];
}

export const formatCurrency = (v: number) => v.toLocaleString(activeLocale(), { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

// ---------------------------------------------------------------- tarefas

export interface DemoTask extends TaskItem {
  status: TaskStatus;
  description?: string;
  /** List id (or none). */
  list?: string;
  /** It's in "My day". */
  myDay?: boolean;
  /** Tag ids (the row's `etiquetas` come from them). */
  tagIds: string[];
  ownerId?: string;
  createdAt: Date;
}

export const LISTS = [
  { id: 'site', label: 'Lançamento do site', color: 'primary' as KanbanColor },
  { id: 'financeiro', label: 'Financeiro', color: 'chart-5' as KanbanColor },
  { id: 'pessoal', label: 'Pessoal', color: 'chart-3' as KanbanColor },
];

export function initialTasks(): DemoTask[] {
  const t = (x: Omit<DemoTask, 'createdAt' | 'tagIds'> & { tagIds?: string[]; createdAgo?: number }): DemoTask => ({
    tagIds: [],
    createdAt: hoursAgo(x.createdAgo ?? 48),
    ...x,
  });
  return [
    t({ id: 't1', title: 'Revisar o layout da página inicial', status: 'in-progress', priority: 'high', dueDate: day(0), list: 'site', myDay: true, tagIds: ['design'], ownerId: 'ana', subtasks: { done: 2, total: 4 } }),
    t({ id: 't2', title: 'Pagar a fatura da hospedagem', status: 'open', priority: 'high', dueDate: day(-1), list: 'financeiro', myDay: true, tagIds: ['financeiro', 'urgente'], ownerId: 'ana' }),
    t({ id: 't3', title: 'Responder o orçamento da Loja Casa & Cia', status: 'open', priority: 'medium', dueDate: day(1), myDay: true, tagIds: ['cliente'], ownerId: 'fabio', description: 'Mandar a proposta revisada com o desconto de 5%.' }),
    t({ id: 't4', title: 'Configurar o certificado do domínio', status: 'locked', priority: 'high', dueDate: day(2), list: 'site', tagIds: ['back'], ownerId: 'diego', description: 'Esperando o acesso ao painel do registro.' }),
    t({ id: 't5', title: 'Conferir as notas fiscais do mês', status: 'open', priority: 'medium', dueDate: day(4), list: 'financeiro', tagIds: ['financeiro'], ownerId: 'ana' }),
    t({ id: 't6', title: 'Agendar a revisão do carro', status: 'open', priority: 'low', dueDate: day(9), list: 'pessoal' }),
    t({ id: 't7', title: 'Escrever os textos da página Sobre', status: 'open', priority: 'medium', dueDate: day(5), list: 'site', tagIds: ['conteudo'], ownerId: 'carla' }),
    t({ id: 't8', title: 'Enviar o relatório semanal', status: 'done', priority: 'medium', dueDate: day(-2), ownerId: 'ana' }),
    t({ id: 't9', title: 'Escolher a hospedagem', status: 'done', list: 'site', dueDate: day(-10), tagIds: ['back'], ownerId: 'diego' }),
  ];
}
