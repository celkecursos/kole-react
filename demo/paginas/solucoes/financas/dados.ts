import { isoDate, sumCurrency } from '../../../../src';

// Finance sample data. Everything is generated from "today" with a
// fixed seed: the same date always gives the same numbers (the visual test
// freezes the clock).

export type Espaco = 'pessoal' | 'empresa';
export type TipoLancamento = 'income' | 'expense' | 'transferencia';
export type TipoConta = 'corrente' | 'poupanca' | 'investimento' | 'carteira' | 'card';
/** DRE line the category goes into (company only). */
export type GrupoDre = 'income' | 'deducao' | 'custo' | 'expense' | 'financeiro';

export interface Conta {
  id: string;
  espaco: Espaco;
  nome: string;
  tipo: TipoConta;
  instituicao: string;
  cor: string;
  /** Balance on the first day of the data. */
  saldoInicial: number;
  /** Card: limit, closing day and statement due day. */
  limite?: number;
  fechamento?: number;
  vencimento?: number;
  final?: string;
}

export interface Categoria {
  id: string;
  espaco: Espaco;
  nome: string;
  tipo: 'income' | 'expense';
  icone: string;
  cor: string;
  /** Monthly budget (expenses). */
  orcamento?: number;
  dre?: GrupoDre;
}

export interface Contato {
  id: string;
  nome: string;
  tipo: 'cliente' | 'fornecedor';
}

export interface CentroCusto {
  id: string;
  nome: string;
}

export interface Lancamento {
  id: string;
  espaco: Espaco;
  tipo: TipoLancamento;
  descricao: string;
  /** Always positive: the direction comes from `tipo`. */
  value: number;
  /** Due date (or purchase date), `YYYY-MM-DD`. It's the DRE accrual date. */
  data: string;
  pago: boolean;
  conta: string;
  /** Transfer: the receiving account. */
  contaDestino?: string;
  categoria?: string;
  centroCusto?: string;
  contato?: string;
  parcela?: { numero: number; total: number };
  recorrente?: boolean;
  observacao?: string;
}

export interface Meta {
  id: string;
  espaco: Espaco;
  nome: string;
  icone: string;
  cor: string;
  alvo: number;
  guardado: number;
  /** `AAAA-MM-DD`. */
  prazo: string;
}

export const ESPACOS = [
  { id: 'pessoal', name: 'Minhas finanças', description: 'Pessoal', icon: 'wallet', color: 'primary' },
  { id: 'empresa', name: 'Estúdio Aurora', description: 'Empresa · CNPJ 12.345.678/0001-90', icon: 'building-2', color: 'chart-3' },
] as const;

export const CONTAS: Conta[] = [
  { id: 'p-corrente', espaco: 'pessoal', nome: 'Conta corrente', tipo: 'corrente', instituicao: 'Banco Azul', cor: 'var(--chart-1)', saldoInicial: 3200 },
  { id: 'p-poupanca', espaco: 'pessoal', nome: 'Poupança', tipo: 'poupanca', instituicao: 'Banco Azul', cor: 'var(--chart-2)', saldoInicial: 9600 },
  { id: 'p-invest', espaco: 'pessoal', nome: 'Investimentos', tipo: 'investimento', instituicao: 'Corretora Norte', cor: 'var(--chart-3)', saldoInicial: 24500 },
  { id: 'p-carteira', espaco: 'pessoal', nome: 'Carteira', tipo: 'carteira', instituicao: 'Dinheiro', cor: 'var(--chart-4)', saldoInicial: 180 },
  { id: 'p-cartao', espaco: 'pessoal', nome: 'Cartão Roxo', tipo: 'card', instituicao: 'Banco Roxo', cor: '#7c3aed', saldoInicial: 0, limite: 9000, fechamento: 3, vencimento: 10, final: '4821' },
  { id: 'e-azul', espaco: 'empresa', nome: 'Conta PJ', tipo: 'corrente', instituicao: 'Banco Azul', cor: 'var(--chart-1)', saldoInicial: 38000 },
  { id: 'e-verde', espaco: 'empresa', nome: 'Recebimentos', tipo: 'corrente', instituicao: 'Banco Verde', cor: 'var(--chart-2)', saldoInicial: 12500 },
  { id: 'e-reserva', espaco: 'empresa', nome: 'Reserva de caixa', tipo: 'investimento', instituicao: 'Banco Azul', cor: 'var(--chart-3)', saldoInicial: 64000 },
  { id: 'e-cartao', espaco: 'empresa', nome: 'Cartão empresarial', tipo: 'card', instituicao: 'Banco Azul', cor: '#0f766e', saldoInicial: 0, limite: 20000, fechamento: 25, vencimento: 5, final: '0937' },
];

const P = 'pessoal';
const E = 'empresa';
export const CATEGORIAS: Categoria[] = [
  { id: 'p-salario', espaco: P, nome: 'Salário', tipo: 'income', icone: 'briefcase', cor: 'var(--chart-1)' },
  { id: 'p-freela', espaco: P, nome: 'Freelance', tipo: 'income', icone: 'banknote', cor: 'var(--chart-2)' },
  { id: 'p-rendimentos', espaco: P, nome: 'Rendimentos', tipo: 'income', icone: 'trending-up', cor: 'var(--chart-3)' },
  { id: 'p-moradia', espaco: P, nome: 'Moradia', tipo: 'expense', icone: 'house', cor: 'var(--chart-1)', orcamento: 2900 },
  { id: 'p-mercado', espaco: P, nome: 'Mercado', tipo: 'expense', icone: 'shopping-basket', cor: 'var(--chart-2)', orcamento: 1400 },
  { id: 'p-restaurantes', espaco: P, nome: 'Restaurantes', tipo: 'expense', icone: 'utensils', cor: 'var(--chart-3)', orcamento: 450 },
  { id: 'p-transporte', espaco: P, nome: 'Transporte', tipo: 'expense', icone: 'car', cor: 'var(--chart-4)', orcamento: 650 },
  { id: 'p-saude', espaco: P, nome: 'Saúde', tipo: 'expense', icone: 'heart-pulse', cor: 'var(--chart-5)', orcamento: 600 },
  { id: 'p-casa', espaco: P, nome: 'Contas da casa', tipo: 'expense', icone: 'zap', cor: 'var(--chart-6)', orcamento: 450 },
  { id: 'p-educacao', espaco: P, nome: 'Educação', tipo: 'expense', icone: 'graduation-cap', cor: '#0891b2', orcamento: 400 },
  { id: 'p-lazer', espaco: P, nome: 'Lazer e assinaturas', tipo: 'expense', icone: 'gamepad-2', cor: '#db2777', orcamento: 400 },
  { id: 'p-compras', espaco: P, nome: 'Compras', tipo: 'expense', icone: 'shirt', cor: '#65a30d', orcamento: 700 },
  { id: 'e-servicos', espaco: E, nome: 'Venda de serviços', tipo: 'income', icone: 'briefcase', cor: 'var(--chart-1)', dre: 'income' },
  { id: 'e-produtos', espaco: E, nome: 'Venda de produtos', tipo: 'income', icone: 'package', cor: 'var(--chart-2)', dre: 'income' },
  { id: 'e-financeiras', espaco: E, nome: 'Receitas financeiras', tipo: 'income', icone: 'trending-up', cor: 'var(--chart-3)', dre: 'financeiro' },
  { id: 'e-impostos', espaco: E, nome: 'Impostos sobre vendas', tipo: 'expense', icone: 'receipt', cor: 'var(--chart-5)', dre: 'deducao', orcamento: 3600 },
  { id: 'e-fornecedores', espaco: E, nome: 'Fornecedores', tipo: 'expense', icone: 'truck', cor: 'var(--chart-2)', dre: 'custo', orcamento: 6500 },
  { id: 'e-folha', espaco: E, nome: 'Folha de pagamento', tipo: 'expense', icone: 'users', cor: 'var(--chart-1)', dre: 'expense', orcamento: 18500 },
  { id: 'e-prolabore', espaco: E, nome: 'Pró-labore', tipo: 'expense', icone: 'user', cor: 'var(--chart-4)', dre: 'expense', orcamento: 7000 },
  { id: 'e-aluguel', espaco: E, nome: 'Aluguel e condomínio', tipo: 'expense', icone: 'building-2', cor: 'var(--chart-6)', dre: 'expense', orcamento: 5600 },
  { id: 'e-marketing', espaco: E, nome: 'Marketing', tipo: 'expense', icone: 'megaphone', cor: 'var(--chart-3)', dre: 'expense', orcamento: 2500 },
  { id: 'e-software', espaco: E, nome: 'Software e ferramentas', tipo: 'expense', icone: 'code', cor: '#0891b2', dre: 'expense', orcamento: 600 },
  { id: 'e-contabilidade', espaco: E, nome: 'Contabilidade', tipo: 'expense', icone: 'calculator', cor: '#db2777', dre: 'expense', orcamento: 950 },
  { id: 'e-tarifas', espaco: E, nome: 'Tarifas bancárias', tipo: 'expense', icone: 'landmark', cor: '#65a30d', dre: 'financeiro', orcamento: 120 },
];

export const CENTROS_CUSTO: CentroCusto[] = [
  { id: 'projetos', nome: 'Projetos' },
  { id: 'loja', nome: 'Loja on-line' },
  { id: 'adm', nome: 'Administrativo' },
];

export const CONTATOS: Contato[] = [
  { id: 'c-padaria', nome: 'Padaria Pão Dourado', tipo: 'cliente' },
  { id: 'c-clinica', nome: 'Clínica Bem Viver', tipo: 'cliente' },
  { id: 'c-mercado', nome: 'Mercado Sol Nascente', tipo: 'cliente' },
  { id: 'c-escola', nome: 'Escola Primeiros Passos', tipo: 'cliente' },
  { id: 'c-hotel', nome: 'Pousada Mar Azul', tipo: 'cliente' },
  { id: 'c-academia', nome: 'Academia Movimento', tipo: 'cliente' },
  { id: 'f-grafica', nome: 'Gráfica Rápida', tipo: 'fornecedor' },
  { id: 'f-papelaria', nome: 'Papelaria Central', tipo: 'fornecedor' },
  { id: 'f-embalagens', nome: 'Embalagens Brasil', tipo: 'fornecedor' },
  { id: 'f-foto', nome: 'Estúdio de Foto Luz', tipo: 'fornecedor' },
];

const HOJE = new Date();
HOJE.setHours(0, 0, 0, 0);
export const hoje = () => new Date(HOJE);

/** Hoje + `n` dias, `AAAA-MM-DD`. */
export const dia = (n: number) => isoDate(new Date(HOJE.getFullYear(), HOJE.getMonth(), HOJE.getDate() + n));

/** Day `d` of the month `deslocamento` months from the current one (a day past the end → last day). */
function noMes(deslocamento: number, d: number): string {
  const ultimo = new Date(HOJE.getFullYear(), HOJE.getMonth() + deslocamento + 1, 0).getDate();
  return isoDate(new Date(HOJE.getFullYear(), HOJE.getMonth() + deslocamento, Math.min(d, ultimo)));
}

/** Seeded pseudo-random generator (mulberry32): the same numbers on every load. */
function sorteador(semente: number) {
  let a = semente >>> 0;
  const proximo = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    entre: (min: number, max: number) => Math.round((min + proximo() * (max - min)) * 100) / 100,
    inteiro: (min: number, max: number) => Math.floor(min + proximo() * (max - min + 1)),
    chance: (p: number) => proximo() < p,
    um: <T,>(lista: readonly T[]) => lista[Math.floor(proximo() * lista.length)],
  };
}

/** Months of data: 12 back, the current one and 3 ahead (covers the 90-day projection). */
export const MES_INICIAL = -12;
const MES_FINAL = 3;
/** First day of the data (base of the opening balances). */
export const INICIO_DADOS = noMes(MES_INICIAL, 1);

let seq = 0;
const novoIdBase = () => `l${++seq}`;

function gerar(): Lancamento[] {
  const r = sorteador(20261113);
  const lista: Lancamento[] = [];
  const hojeIso = dia(0);
  const add = (l: Omit<Lancamento, 'id' | 'pago'> & { pago?: boolean }) => {
    // in the future only what's already known exists: the fixed ones, the installment and the issued invoice
    // for a customer or supplier (next week's grocery shopping, no)
    if (l.data > hojeIso && l.pago === undefined && !l.recorrente && !l.parcela && !l.contato) return;
    lista.push({ ...l, id: novoIdBase(), pago: l.pago ?? l.data <= hojeIso });
  };

  for (let m = MES_INICIAL; m <= MES_FINAL; m++) {
    // ---------- pessoal ----------
    add({ espaco: P, tipo: 'income', descricao: 'Salário', value: m >= -5 ? 8900 : 8500, data: noMes(m, 5), conta: 'p-corrente', categoria: 'p-salario', recorrente: true });
    if (r.chance(0.45)) add({ espaco: P, tipo: 'income', descricao: r.um(['Freelance: site institucional', 'Freelance: identidade visual', 'Freelance: manutenção de loja']), value: r.entre(900, 2600), data: noMes(m, r.inteiro(14, 24)), conta: 'p-corrente', categoria: 'p-freela' });
    add({ espaco: P, tipo: 'income', descricao: 'Rendimento do CDB', value: r.entre(160, 230), data: noMes(m, 31), conta: 'p-invest', categoria: 'p-rendimentos', recorrente: true });
    add({ espaco: P, tipo: 'expense', descricao: 'Aluguel', value: 2200, data: noMes(m, 5), conta: 'p-corrente', categoria: 'p-moradia', recorrente: true });
    add({ espaco: P, tipo: 'expense', descricao: 'Condomínio', value: 640, data: noMes(m, 10), conta: 'p-corrente', categoria: 'p-moradia', recorrente: true });
    add({ espaco: P, tipo: 'expense', descricao: 'Conta de luz', value: r.entre(150, 260), data: noMes(m, 12), conta: 'p-corrente', categoria: 'p-casa', recorrente: true });
    add({ espaco: P, tipo: 'expense', descricao: 'Conta de água', value: r.entre(70, 110), data: noMes(m, 15), conta: 'p-corrente', categoria: 'p-casa', recorrente: true });
    add({ espaco: P, tipo: 'expense', descricao: 'Internet e celular', value: 159.9, data: noMes(m, 20), conta: 'p-corrente', categoria: 'p-casa', recorrente: true });
    add({ espaco: P, tipo: 'expense', descricao: 'Plano de saúde', value: 489.5, data: noMes(m, 8), conta: 'p-corrente', categoria: 'p-saude', recorrente: true });
    if (r.chance(0.35)) add({ espaco: P, tipo: 'expense', descricao: r.um(['Farmácia', 'Consulta', 'Exames']), value: r.entre(40, 260), data: noMes(m, r.inteiro(2, 27)), conta: 'p-cartao', categoria: 'p-saude' });
    add({ espaco: P, tipo: 'expense', descricao: 'Curso de inglês', value: 350, data: noMes(m, 10), conta: 'p-corrente', categoria: 'p-educacao', recorrente: true });
    for (const d of [3, 10, 17, 24]) add({ espaco: P, tipo: 'expense', descricao: r.um(['Supermercado Bom Preço', 'Atacadão da Esquina', 'Hortifruti']), value: r.entre(230, 420), data: noMes(m, d + r.inteiro(0, 2)), conta: 'p-cartao', categoria: 'p-mercado' });
    for (let i = 0, n = r.inteiro(2, 5); i < n; i++) add({ espaco: P, tipo: 'expense', descricao: r.um(['Pizzaria', 'Almoço', 'Cafeteria', 'Hamburgueria', 'Restaurante japonês']), value: r.entre(38, 170), data: noMes(m, r.inteiro(1, 28)), conta: 'p-cartao', categoria: 'p-restaurantes' });
    for (let i = 0; i < 2; i++) add({ espaco: P, tipo: 'expense', descricao: 'Combustível', value: r.entre(170, 260), data: noMes(m, 6 + i * 13), conta: 'p-cartao', categoria: 'p-transporte' });
    for (let i = 0, n = r.inteiro(1, 4); i < n; i++) add({ espaco: P, tipo: 'expense', descricao: 'Corrida por aplicativo', value: r.entre(16, 48), data: noMes(m, r.inteiro(1, 28)), conta: 'p-cartao', categoria: 'p-transporte' });
    add({ espaco: P, tipo: 'expense', descricao: 'Streaming de vídeo', value: 55.9, data: noMes(m, 14), conta: 'p-cartao', categoria: 'p-lazer', recorrente: true });
    add({ espaco: P, tipo: 'expense', descricao: 'Streaming de música', value: 21.9, data: noMes(m, 14), conta: 'p-cartao', categoria: 'p-lazer', recorrente: true });
    if (r.chance(0.6)) add({ espaco: P, tipo: 'expense', descricao: r.um(['Cinema', 'Show', 'Passeio no parque', 'Livraria']), value: r.entre(60, 240), data: noMes(m, r.inteiro(1, 28)), conta: 'p-cartao', categoria: 'p-lazer' });
    if (r.chance(0.7)) add({ espaco: P, tipo: 'expense', descricao: r.um(['Roupas', 'Tênis', 'Presente de aniversário', 'Utensílios de cozinha']), value: r.entre(80, 460), data: noMes(m, r.inteiro(1, 28)), conta: 'p-cartao', categoria: 'p-compras' });
    if (r.chance(0.5)) add({ espaco: P, tipo: 'expense', descricao: 'Feira', value: r.entre(40, 90), data: noMes(m, r.inteiro(1, 28)), conta: 'p-carteira', categoria: 'p-mercado' });
    add({ espaco: P, tipo: 'transferencia', descricao: 'Guardar na poupança', value: 800, data: noMes(m, 6), conta: 'p-corrente', contaDestino: 'p-poupanca', recorrente: true });
    if (m % 2 === 0) add({ espaco: P, tipo: 'transferencia', descricao: 'Saque', value: 200, data: noMes(m, 9), conta: 'p-corrente', contaDestino: 'p-carteira' });

    // ---------- empresa ----------
    for (let i = 0, n = r.inteiro(5, 8); i < n; i++) {
      const c = r.um(CONTATOS.filter((x) => x.tipo === 'cliente'));
      add({ espaco: E, tipo: 'income', descricao: `${r.um(['Projeto de site', 'Identidade visual', 'Gestão de redes', 'Campanha', 'Manutenção mensal'])}: ${c.nome}`, value: r.entre(1800, 8600), data: noMes(m, r.inteiro(1, 28)), conta: r.chance(0.6) ? 'e-azul' : 'e-verde', categoria: 'e-servicos', contato: c.id, centroCusto: 'projetos' });
    }
    for (const d of [7, 14, 21, 28]) add({ espaco: E, tipo: 'income', descricao: 'Vendas da loja on-line', value: r.entre(1600, 4200), data: noMes(m, d), conta: 'e-verde', categoria: 'e-produtos', centroCusto: 'loja' });
    add({ espaco: E, tipo: 'income', descricao: 'Rendimento da reserva', value: r.entre(480, 620), data: noMes(m, 31), conta: 'e-reserva', categoria: 'e-financeiras', centroCusto: 'adm', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'Folha de pagamento', value: m >= -3 ? 19800 : 18400, data: noMes(m, 5), conta: 'e-azul', categoria: 'e-folha', centroCusto: 'adm', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'Pró-labore', value: 7000, data: noMes(m, 5), conta: 'e-azul', categoria: 'e-prolabore', centroCusto: 'adm', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'Aluguel do escritório', value: 4800, data: noMes(m, 10), conta: 'e-azul', categoria: 'e-aluguel', centroCusto: 'adm', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'Condomínio', value: 760, data: noMes(m, 10), conta: 'e-azul', categoria: 'e-aluguel', centroCusto: 'adm', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'Honorários contábeis', value: 950, data: noMes(m, 10), conta: 'e-azul', categoria: 'e-contabilidade', centroCusto: 'adm', recorrente: true });
    for (let i = 0, n = r.inteiro(2, 3); i < n; i++) {
      const f = r.um(CONTATOS.filter((x) => x.tipo === 'fornecedor'));
      add({ espaco: E, tipo: 'expense', descricao: `Compra: ${f.nome}`, value: r.entre(700, 3200), data: noMes(m, r.inteiro(3, 26)), conta: 'e-azul', categoria: 'e-fornecedores', contato: f.id, centroCusto: f.id === 'f-embalagens' ? 'loja' : 'projetos' });
    }
    add({ espaco: E, tipo: 'expense', descricao: 'Anúncios on-line', value: r.entre(1100, 2900), data: noMes(m, 15), conta: 'e-cartao', categoria: 'e-marketing', centroCusto: 'loja' });
    add({ espaco: E, tipo: 'expense', descricao: 'Editor de design', value: 249, data: noMes(m, 2), conta: 'e-cartao', categoria: 'e-software', centroCusto: 'projetos', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'Hospedagem dos sites', value: 159, data: noMes(m, 8), conta: 'e-cartao', categoria: 'e-software', centroCusto: 'projetos', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'E-mail e documentos', value: 89, data: noMes(m, 12), conta: 'e-cartao', categoria: 'e-software', centroCusto: 'adm', recorrente: true });
    add({ espaco: E, tipo: 'expense', descricao: 'Tarifas do mês', value: r.entre(45, 95), data: noMes(m, 31), conta: 'e-azul', categoria: 'e-tarifas', centroCusto: 'adm' });
  }

  // installment purchase: a notebook in 10x, started 4 months ago
  for (let i = 0; i < 10; i++) add({ espaco: P, tipo: 'expense', descricao: 'Notebook', value: 389.9, data: noMes(-4 + i, 12), conta: 'p-cartao', categoria: 'p-compras', parcela: { numero: i + 1, total: 10 } });

  // taxes: 6% of the previous month's revenue, on the 20th
  for (let m = MES_INICIAL + 1; m <= MES_FINAL; m++) {
    const [de, ate] = [noMes(m - 1, 1), noMes(m - 1, 31)];
    const fat = sumCurrency(lista.filter((l) => l.espaco === E && l.tipo === 'income' && l.categoria !== 'e-financeiras' && l.data >= de && l.data <= ate).map((l) => l.value));
    add({ espaco: E, tipo: 'expense', descricao: 'Simples Nacional (DAS)', value: Math.round(fat * 6) / 100, data: noMes(m, 20), conta: 'e-azul', categoria: 'e-impostos', centroCusto: 'adm', recorrente: true });
  }

  // card statements: the previous month's purchases, paid from the checking account
  for (const cartao of CONTAS.filter((c) => c.tipo === 'card')) {
    const origem = cartao.espaco === P ? 'p-corrente' : 'e-azul';
    for (let m = MES_INICIAL + 1; m <= MES_FINAL; m++) {
      const [de, ate] = [noMes(m - 1, 1), noMes(m - 1, 31)];
      const total = sumCurrency(lista.filter((l) => l.conta === cartao.id && l.tipo === 'expense' && l.data >= de && l.data <= ate).map((l) => l.value));
      add({ espaco: cartao.espaco, tipo: 'transferencia', descricao: `Fatura ${cartao.nome}`, value: total, data: noMes(m, cartao.vencimento ?? 10), conta: origem, contaDestino: cartao.id, recorrente: true });
    }
  }

  // what needs attention today: overdue, due soon and receivable
  add({ espaco: P, tipo: 'expense', descricao: 'IPVA (3ª parcela)', value: 412.3, data: dia(-3), pago: false, conta: 'p-corrente', categoria: 'p-transporte', parcela: { numero: 3, total: 3 } });
  add({ espaco: P, tipo: 'expense', descricao: 'Seguro do carro', value: 189, data: dia(0), pago: false, conta: 'p-corrente', categoria: 'p-transporte', recorrente: true });
  add({ espaco: P, tipo: 'income', descricao: 'Freelance: loja da padaria', value: 1800, data: dia(4), pago: false, conta: 'p-corrente', categoria: 'p-freela' });
  add({ espaco: E, tipo: 'income', descricao: 'Identidade visual: Mercado Sol Nascente', value: 4200, data: dia(-6), pago: false, conta: 'e-azul', categoria: 'e-servicos', contato: 'c-mercado', centroCusto: 'projetos', parcela: { numero: 2, total: 2 } });
  add({ espaco: E, tipo: 'income', descricao: 'Campanha: Clínica Bem Viver', value: 3600, data: dia(-1), pago: false, conta: 'e-azul', categoria: 'e-servicos', contato: 'c-clinica', centroCusto: 'projetos' });
  add({ espaco: E, tipo: 'expense', descricao: 'Compra: Gráfica Rápida', value: 1280, data: dia(0), pago: false, conta: 'e-azul', categoria: 'e-fornecedores', contato: 'f-grafica', centroCusto: 'projetos' });

  return lista.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
}

export const LANCAMENTOS: Lancamento[] = gerar();

export const METAS: Meta[] = [
  { id: 'm-reserva', espaco: P, nome: 'Reserva de emergência', icone: 'shield-check', cor: 'ok', alvo: 30000, guardado: 18400, prazo: dia(240) },
  { id: 'm-viagem', espaco: P, nome: 'Viagem de férias', icone: 'plane', cor: 'info', alvo: 15000, guardado: 6200, prazo: dia(420) },
  { id: 'm-carro', espaco: P, nome: 'Troca do carro', icone: 'car', cor: 'destaque', alvo: 40000, guardado: 9000, prazo: dia(900) },
  { id: 'm-caixa', espaco: E, nome: 'Reserva de 3 meses de custos', icone: 'piggy-bank', cor: 'ok', alvo: 120000, guardado: 74000, prazo: dia(300) },
  { id: 'm-equip', espaco: E, nome: 'Equipamento de fotografia', icone: 'camera', cor: 'info', alvo: 25000, guardado: 11000, prazo: dia(150) },
];

export const novoId = () => `n-${Date.now().toString(36)}-${(++seq).toString(36)}`;
