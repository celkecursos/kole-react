import { isoDate, sumCurrency } from '../../../../src';

// Finance sample data. Everything is generated from "today" with a
// fixed seed: the same date always gives the same numbers (the visual test
// freezes the clock).

export type Space = 'personal' | 'business';
export type TransactionType = 'income' | 'expense' | 'transfer';
export type AccountType = 'checking' | 'savings' | 'investment' | 'wallet' | 'card';
/** DRE line the category goes into (company only). */
export type DreGroup = 'income' | 'deduction' | 'cost' | 'expense' | 'financial';

export interface Account {
  id: string;
  space: Space;
  name: string;
  type: AccountType;
  institution: string;
  color: string;
  /** Balance on the first day of the data. */
  initialBalance: number;
  /** Card: limit, closing day and statement due day. */
  limit?: number;
  closing?: number;
  due?: number;
  final?: string;
}

export interface Category {
  id: string;
  space: Space;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  /** Monthly budget (expenses). */
  budget?: number;
  dre?: DreGroup;
}

export interface Contact {
  id: string;
  name: string;
  type: 'cliente' | 'fornecedor';
}

export interface CostCenter {
  id: string;
  name: string;
}

export interface Transaction {
  id: string;
  space: Space;
  type: TransactionType;
  description: string;
  /** Always positive: the direction comes from `tipo`. */
  value: number;
  /** Due date (or purchase date), `YYYY-MM-DD`. It's the DRE accrual date. */
  date: string;
  paid: boolean;
  account: string;
  /** Transfer: the receiving account. */
  targetAccount?: string;
  category?: string;
  costCenter?: string;
  contact?: string;
  installment?: { number: number; total: number };
  recurring?: boolean;
  note?: string;
}

export interface Goal {
  id: string;
  space: Space;
  name: string;
  icon: string;
  color: string;
  target: number;
  saved: number;
  /** `AAAA-MM-DD`. */
  due: string;
}

export const SPACES = [
  { id: 'personal', name: 'Minhas finanças', description: 'Pessoal', icon: 'wallet', color: 'primary' },
  { id: 'business', name: 'Estúdio Aurora', description: 'Empresa · CNPJ 12.345.678/0001-90', icon: 'building-2', color: 'chart-3' },
] as const;

export const ACCOUNTS: Account[] = [
  { id: 'p-corrente', space: 'personal', name: 'Conta corrente', type: 'checking', institution: 'Banco Azul', color: 'var(--chart-1)', initialBalance: 3200 },
  { id: 'p-poupanca', space: 'personal', name: 'Poupança', type: 'savings', institution: 'Banco Azul', color: 'var(--chart-2)', initialBalance: 9600 },
  { id: 'p-invest', space: 'personal', name: 'Investimentos', type: 'investment', institution: 'Corretora Norte', color: 'var(--chart-3)', initialBalance: 24500 },
  { id: 'p-carteira', space: 'personal', name: 'Carteira', type: 'wallet', institution: 'Dinheiro', color: 'var(--chart-4)', initialBalance: 180 },
  { id: 'p-cartao', space: 'personal', name: 'Cartão Roxo', type: 'card', institution: 'Banco Roxo', color: '#7c3aed', initialBalance: 0, limit: 9000, closing: 3, due: 10, final: '4821' },
  { id: 'e-azul', space: 'business', name: 'Conta PJ', type: 'checking', institution: 'Banco Azul', color: 'var(--chart-1)', initialBalance: 38000 },
  { id: 'e-verde', space: 'business', name: 'Recebimentos', type: 'checking', institution: 'Banco Verde', color: 'var(--chart-2)', initialBalance: 12500 },
  { id: 'e-reserva', space: 'business', name: 'Reserva de caixa', type: 'investment', institution: 'Banco Azul', color: 'var(--chart-3)', initialBalance: 64000 },
  { id: 'e-cartao', space: 'business', name: 'Cartão empresarial', type: 'card', institution: 'Banco Azul', color: '#0f766e', initialBalance: 0, limit: 20000, closing: 25, due: 5, final: '0937' },
];

const P = 'personal';
const E = 'business';
export const CATEGORIES: Category[] = [
  { id: 'p-salario', space: P, name: 'Salário', type: 'income', icon: 'briefcase', color: 'var(--chart-1)' },
  { id: 'p-freela', space: P, name: 'Freelance', type: 'income', icon: 'banknote', color: 'var(--chart-2)' },
  { id: 'p-rendimentos', space: P, name: 'Rendimentos', type: 'income', icon: 'trending-up', color: 'var(--chart-3)' },
  { id: 'p-moradia', space: P, name: 'Moradia', type: 'expense', icon: 'house', color: 'var(--chart-1)', budget: 2900 },
  { id: 'p-mercado', space: P, name: 'Mercado', type: 'expense', icon: 'shopping-basket', color: 'var(--chart-2)', budget: 1400 },
  { id: 'p-restaurantes', space: P, name: 'Restaurantes', type: 'expense', icon: 'utensils', color: 'var(--chart-3)', budget: 450 },
  { id: 'p-transporte', space: P, name: 'Transporte', type: 'expense', icon: 'car', color: 'var(--chart-4)', budget: 650 },
  { id: 'p-saude', space: P, name: 'Saúde', type: 'expense', icon: 'heart-pulse', color: 'var(--chart-5)', budget: 600 },
  { id: 'p-casa', space: P, name: 'Contas da casa', type: 'expense', icon: 'zap', color: 'var(--chart-6)', budget: 450 },
  { id: 'p-educacao', space: P, name: 'Educação', type: 'expense', icon: 'graduation-cap', color: '#0891b2', budget: 400 },
  { id: 'p-lazer', space: P, name: 'Lazer e assinaturas', type: 'expense', icon: 'gamepad-2', color: '#db2777', budget: 400 },
  { id: 'p-compras', space: P, name: 'Compras', type: 'expense', icon: 'shirt', color: '#65a30d', budget: 700 },
  { id: 'e-servicos', space: E, name: 'Venda de serviços', type: 'income', icon: 'briefcase', color: 'var(--chart-1)', dre: 'income' },
  { id: 'e-produtos', space: E, name: 'Venda de produtos', type: 'income', icon: 'package', color: 'var(--chart-2)', dre: 'income' },
  { id: 'e-financeiras', space: E, name: 'Receitas financeiras', type: 'income', icon: 'trending-up', color: 'var(--chart-3)', dre: 'financial' },
  { id: 'e-impostos', space: E, name: 'Impostos sobre vendas', type: 'expense', icon: 'receipt', color: 'var(--chart-5)', dre: 'deduction', budget: 3600 },
  { id: 'e-fornecedores', space: E, name: 'Fornecedores', type: 'expense', icon: 'truck', color: 'var(--chart-2)', dre: 'cost', budget: 6500 },
  { id: 'e-folha', space: E, name: 'Folha de pagamento', type: 'expense', icon: 'users', color: 'var(--chart-1)', dre: 'expense', budget: 18500 },
  { id: 'e-prolabore', space: E, name: 'Pró-labore', type: 'expense', icon: 'user', color: 'var(--chart-4)', dre: 'expense', budget: 7000 },
  { id: 'e-aluguel', space: E, name: 'Aluguel e condomínio', type: 'expense', icon: 'building-2', color: 'var(--chart-6)', dre: 'expense', budget: 5600 },
  { id: 'e-marketing', space: E, name: 'Marketing', type: 'expense', icon: 'megaphone', color: 'var(--chart-3)', dre: 'expense', budget: 2500 },
  { id: 'e-software', space: E, name: 'Software e ferramentas', type: 'expense', icon: 'code', color: '#0891b2', dre: 'expense', budget: 600 },
  { id: 'e-contabilidade', space: E, name: 'Contabilidade', type: 'expense', icon: 'calculator', color: '#db2777', dre: 'expense', budget: 950 },
  { id: 'e-tarifas', space: E, name: 'Tarifas bancárias', type: 'expense', icon: 'landmark', color: '#65a30d', dre: 'financial', budget: 120 },
];

export const COST_CENTERS: CostCenter[] = [
  { id: 'projetos', name: 'Projetos' },
  { id: 'loja', name: 'Loja on-line' },
  { id: 'adm', name: 'Administrativo' },
];

export const CONTACTS: Contact[] = [
  { id: 'c-padaria', name: 'Padaria Pão Dourado', type: 'cliente' },
  { id: 'c-clinica', name: 'Clínica Bem Viver', type: 'cliente' },
  { id: 'c-mercado', name: 'Mercado Sol Nascente', type: 'cliente' },
  { id: 'c-escola', name: 'Escola Primeiros Passos', type: 'cliente' },
  { id: 'c-hotel', name: 'Pousada Mar Azul', type: 'cliente' },
  { id: 'c-academia', name: 'Academia Movimento', type: 'cliente' },
  { id: 'f-grafica', name: 'Gráfica Rápida', type: 'fornecedor' },
  { id: 'f-papelaria', name: 'Papelaria Central', type: 'fornecedor' },
  { id: 'f-embalagens', name: 'Embalagens Brasil', type: 'fornecedor' },
  { id: 'f-foto', name: 'Estúdio de Foto Luz', type: 'fornecedor' },
];

const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);
export const today = () => new Date(TODAY);

/** Hoje + `n` dias, `AAAA-MM-DD`. */
export const day = (n: number) => isoDate(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + n));

/** Day `d` of the month `deslocamento` months from the current one (a day past the end → last day). */
function inMonth(offset: number, d: number): string {
  const last = new Date(TODAY.getFullYear(), TODAY.getMonth() + offset + 1, 0).getDate();
  return isoDate(new Date(TODAY.getFullYear(), TODAY.getMonth() + offset, Math.min(d, last)));
}

/** Seeded pseudo-random generator (mulberry32): the same numbers on every load. */
function picker(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    between: (min: number, max: number) => Math.round((min + next() * (max - min)) * 100) / 100,
    whole: (min: number, max: number) => Math.floor(min + next() * (max - min + 1)),
    chance: (p: number) => next() < p,
    um: <T,>(list: readonly T[]) => list[Math.floor(next() * list.length)],
  };
}

/** Months of data: 12 back, the current one and 3 ahead (covers the 90-day projection). */
export const FIRST_MONTH = -12;
const LAST_MONTH = 3;
/** First day of the data (base of the opening balances). */
export const DATA_START = inMonth(FIRST_MONTH, 1);

let seq = 0;
const newBaseId = () => `l${++seq}`;

function generate(): Transaction[] {
  const r = picker(20261113);
  const list: Transaction[] = [];
  const isoToday = day(0);
  const add = (l: Omit<Transaction, 'id' | 'paid'> & { paid?: boolean }) => {
    // in the future only what's already known exists: the fixed ones, the installment and the issued invoice
    // for a customer or supplier (next week's grocery shopping, no)
    if (l.date > isoToday && l.paid === undefined && !l.recurring && !l.installment && !l.contact) return;
    list.push({ ...l, id: newBaseId(), paid: l.paid ?? l.date <= isoToday });
  };

  for (let m = FIRST_MONTH; m <= LAST_MONTH; m++) {
    // ---------- personal ----------
    add({ space: P, type: 'income', description: 'Salário', value: m >= -5 ? 8900 : 8500, date: inMonth(m, 5), account: 'p-corrente', category: 'p-salario', recurring: true });
    if (r.chance(0.45)) add({ space: P, type: 'income', description: r.um(['Freelance: site institucional', 'Freelance: identidade visual', 'Freelance: manutenção de loja']), value: r.between(900, 2600), date: inMonth(m, r.whole(14, 24)), account: 'p-corrente', category: 'p-freela' });
    add({ space: P, type: 'income', description: 'Rendimento do CDB', value: r.between(160, 230), date: inMonth(m, 31), account: 'p-invest', category: 'p-rendimentos', recurring: true });
    add({ space: P, type: 'expense', description: 'Aluguel', value: 2200, date: inMonth(m, 5), account: 'p-corrente', category: 'p-moradia', recurring: true });
    add({ space: P, type: 'expense', description: 'Condomínio', value: 640, date: inMonth(m, 10), account: 'p-corrente', category: 'p-moradia', recurring: true });
    add({ space: P, type: 'expense', description: 'Conta de luz', value: r.between(150, 260), date: inMonth(m, 12), account: 'p-corrente', category: 'p-casa', recurring: true });
    add({ space: P, type: 'expense', description: 'Conta de água', value: r.between(70, 110), date: inMonth(m, 15), account: 'p-corrente', category: 'p-casa', recurring: true });
    add({ space: P, type: 'expense', description: 'Internet e celular', value: 159.9, date: inMonth(m, 20), account: 'p-corrente', category: 'p-casa', recurring: true });
    add({ space: P, type: 'expense', description: 'Plano de saúde', value: 489.5, date: inMonth(m, 8), account: 'p-corrente', category: 'p-saude', recurring: true });
    if (r.chance(0.35)) add({ space: P, type: 'expense', description: r.um(['Farmácia', 'Consulta', 'Exames']), value: r.between(40, 260), date: inMonth(m, r.whole(2, 27)), account: 'p-cartao', category: 'p-saude' });
    add({ space: P, type: 'expense', description: 'Curso de inglês', value: 350, date: inMonth(m, 10), account: 'p-corrente', category: 'p-educacao', recurring: true });
    for (const d of [3, 10, 17, 24]) add({ space: P, type: 'expense', description: r.um(['Supermercado Bom Preço', 'Atacadão da Esquina', 'Hortifruti']), value: r.between(230, 420), date: inMonth(m, d + r.whole(0, 2)), account: 'p-cartao', category: 'p-mercado' });
    for (let i = 0, n = r.whole(2, 5); i < n; i++) add({ space: P, type: 'expense', description: r.um(['Pizzaria', 'Almoço', 'Cafeteria', 'Hamburgueria', 'Restaurante japonês']), value: r.between(38, 170), date: inMonth(m, r.whole(1, 28)), account: 'p-cartao', category: 'p-restaurantes' });
    for (let i = 0; i < 2; i++) add({ space: P, type: 'expense', description: 'Combustível', value: r.between(170, 260), date: inMonth(m, 6 + i * 13), account: 'p-cartao', category: 'p-transporte' });
    for (let i = 0, n = r.whole(1, 4); i < n; i++) add({ space: P, type: 'expense', description: 'Corrida por aplicativo', value: r.between(16, 48), date: inMonth(m, r.whole(1, 28)), account: 'p-cartao', category: 'p-transporte' });
    add({ space: P, type: 'expense', description: 'Streaming de vídeo', value: 55.9, date: inMonth(m, 14), account: 'p-cartao', category: 'p-lazer', recurring: true });
    add({ space: P, type: 'expense', description: 'Streaming de música', value: 21.9, date: inMonth(m, 14), account: 'p-cartao', category: 'p-lazer', recurring: true });
    if (r.chance(0.6)) add({ space: P, type: 'expense', description: r.um(['Cinema', 'Ingresso de show', 'Passeio no parque', 'Livraria']), value: r.between(60, 240), date: inMonth(m, r.whole(1, 28)), account: 'p-cartao', category: 'p-lazer' });
    if (r.chance(0.7)) add({ space: P, type: 'expense', description: r.um(['Roupas', 'Tênis', 'Presente de aniversário', 'Utensílios de cozinha']), value: r.between(80, 460), date: inMonth(m, r.whole(1, 28)), account: 'p-cartao', category: 'p-compras' });
    if (r.chance(0.5)) add({ space: P, type: 'expense', description: 'Feira', value: r.between(40, 90), date: inMonth(m, r.whole(1, 28)), account: 'p-carteira', category: 'p-mercado' });
    add({ space: P, type: 'transfer', description: 'Guardar na poupança', value: 800, date: inMonth(m, 6), account: 'p-corrente', targetAccount: 'p-poupanca', recurring: true });
    if (m % 2 === 0) add({ space: P, type: 'transfer', description: 'Saque', value: 200, date: inMonth(m, 9), account: 'p-corrente', targetAccount: 'p-carteira' });

    // ---------- business ----------
    for (let i = 0, n = r.whole(5, 8); i < n; i++) {
      const c = r.um(CONTACTS.filter((x) => x.type === 'cliente'));
      add({ space: E, type: 'income', description: `${r.um(['Projeto de site', 'Identidade visual', 'Gestão de redes', 'Campanha', 'Manutenção mensal'])}: ${c.name}`, value: r.between(1800, 8600), date: inMonth(m, r.whole(1, 28)), account: r.chance(0.6) ? 'e-azul' : 'e-verde', category: 'e-servicos', contact: c.id, costCenter: 'projetos' });
    }
    for (const d of [7, 14, 21, 28]) add({ space: E, type: 'income', description: 'Vendas da loja on-line', value: r.between(1600, 4200), date: inMonth(m, d), account: 'e-verde', category: 'e-produtos', costCenter: 'loja' });
    add({ space: E, type: 'income', description: 'Rendimento da reserva', value: r.between(480, 620), date: inMonth(m, 31), account: 'e-reserva', category: 'e-financeiras', costCenter: 'adm', recurring: true });
    add({ space: E, type: 'expense', description: 'Folha de pagamento', value: m >= -3 ? 19800 : 18400, date: inMonth(m, 5), account: 'e-azul', category: 'e-folha', costCenter: 'adm', recurring: true });
    add({ space: E, type: 'expense', description: 'Pró-labore', value: 7000, date: inMonth(m, 5), account: 'e-azul', category: 'e-prolabore', costCenter: 'adm', recurring: true });
    add({ space: E, type: 'expense', description: 'Aluguel do escritório', value: 4800, date: inMonth(m, 10), account: 'e-azul', category: 'e-aluguel', costCenter: 'adm', recurring: true });
    add({ space: E, type: 'expense', description: 'Condomínio', value: 760, date: inMonth(m, 10), account: 'e-azul', category: 'e-aluguel', costCenter: 'adm', recurring: true });
    add({ space: E, type: 'expense', description: 'Honorários contábeis', value: 950, date: inMonth(m, 10), account: 'e-azul', category: 'e-contabilidade', costCenter: 'adm', recurring: true });
    for (let i = 0, n = r.whole(2, 3); i < n; i++) {
      const f = r.um(CONTACTS.filter((x) => x.type === 'fornecedor'));
      add({ space: E, type: 'expense', description: `Compra: ${f.name}`, value: r.between(700, 3200), date: inMonth(m, r.whole(3, 26)), account: 'e-azul', category: 'e-fornecedores', contact: f.id, costCenter: f.id === 'f-embalagens' ? 'loja' : 'projetos' });
    }
    add({ space: E, type: 'expense', description: 'Anúncios on-line', value: r.between(1100, 2900), date: inMonth(m, 15), account: 'e-cartao', category: 'e-marketing', costCenter: 'loja' });
    add({ space: E, type: 'expense', description: 'Editor de design', value: 249, date: inMonth(m, 2), account: 'e-cartao', category: 'e-software', costCenter: 'projetos', recurring: true });
    add({ space: E, type: 'expense', description: 'Hospedagem dos sites', value: 159, date: inMonth(m, 8), account: 'e-cartao', category: 'e-software', costCenter: 'projetos', recurring: true });
    add({ space: E, type: 'expense', description: 'E-mail e documentos', value: 89, date: inMonth(m, 12), account: 'e-cartao', category: 'e-software', costCenter: 'adm', recurring: true });
    add({ space: E, type: 'expense', description: 'Tarifas do mês', value: r.between(45, 95), date: inMonth(m, 31), account: 'e-azul', category: 'e-tarifas', costCenter: 'adm' });
  }

  // installment purchase: a notebook in 10x, started 4 months ago
  for (let i = 0; i < 10; i++) add({ space: P, type: 'expense', description: 'Notebook', value: 389.9, date: inMonth(-4 + i, 12), account: 'p-cartao', category: 'p-compras', installment: { number: i + 1, total: 10 } });

  // taxes: 6% of the previous month's revenue, on the 20th
  for (let m = FIRST_MONTH + 1; m <= LAST_MONTH; m++) {
    const [de, until] = [inMonth(m - 1, 1), inMonth(m - 1, 31)];
    const fat = sumCurrency(list.filter((l) => l.space === E && l.type === 'income' && l.category !== 'e-financeiras' && l.date >= de && l.date <= until).map((l) => l.value));
    add({ space: E, type: 'expense', description: 'Simples Nacional (DAS)', value: Math.round(fat * 6) / 100, date: inMonth(m, 20), account: 'e-azul', category: 'e-impostos', costCenter: 'adm', recurring: true });
  }

  // card statements: the previous month's purchases, paid from the checking account
  for (const card of ACCOUNTS.filter((c) => c.type === 'card')) {
    const origin = card.space === P ? 'p-corrente' : 'e-azul';
    for (let m = FIRST_MONTH + 1; m <= LAST_MONTH; m++) {
      const [de, until] = [inMonth(m - 1, 1), inMonth(m - 1, 31)];
      const total = sumCurrency(list.filter((l) => l.account === card.id && l.type === 'expense' && l.date >= de && l.date <= until).map((l) => l.value));
      add({ space: card.space, type: 'transfer', description: `Fatura ${card.name}`, value: total, date: inMonth(m, card.due ?? 10), account: origin, targetAccount: card.id, recurring: true });
    }
  }

  // what needs attention today: overdue, due soon and receivable
  add({ space: P, type: 'expense', description: 'IPVA (3ª parcela)', value: 412.3, date: day(-3), paid: false, account: 'p-corrente', category: 'p-transporte', installment: { number: 3, total: 3 } });
  add({ space: P, type: 'expense', description: 'Seguro do carro', value: 189, date: day(0), paid: false, account: 'p-corrente', category: 'p-transporte', recurring: true });
  add({ space: P, type: 'income', description: 'Freelance: loja da padaria', value: 1800, date: day(4), paid: false, account: 'p-corrente', category: 'p-freela' });
  add({ space: E, type: 'income', description: 'Identidade visual: Mercado Sol Nascente', value: 4200, date: day(-6), paid: false, account: 'e-azul', category: 'e-servicos', contact: 'c-mercado', costCenter: 'projetos', installment: { number: 2, total: 2 } });
  add({ space: E, type: 'income', description: 'Campanha: Clínica Bem Viver', value: 3600, date: day(-1), paid: false, account: 'e-azul', category: 'e-servicos', contact: 'c-clinica', costCenter: 'projetos' });
  add({ space: E, type: 'expense', description: 'Compra: Gráfica Rápida', value: 1280, date: day(0), paid: false, account: 'e-azul', category: 'e-fornecedores', contact: 'f-grafica', costCenter: 'projetos' });

  return list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export const ENTRIES: Transaction[] = generate();

export const GOALS: Goal[] = [
  { id: 'm-reserva', space: P, name: 'Reserva de emergência', icon: 'shield-check', color: 'ok', target: 30000, saved: 18400, due: day(240) },
  { id: 'm-viagem', space: P, name: 'Viagem de férias', icon: 'plane', color: 'info', target: 15000, saved: 6200, due: day(420) },
  { id: 'm-carro', space: P, name: 'Troca do carro', icon: 'car', color: 'destaque', target: 40000, saved: 9000, due: day(900) },
  { id: 'm-caixa', space: E, name: 'Reserva de 3 meses de custos', icon: 'piggy-bank', color: 'ok', target: 120000, saved: 74000, due: day(300) },
  { id: 'm-equip', space: E, name: 'Equipamento de fotografia', icon: 'camera', color: 'info', target: 25000, saved: 11000, due: day(150) },
];

export const newId = () => `n-${Date.now().toString(36)}-${(++seq).toString(36)}`;
