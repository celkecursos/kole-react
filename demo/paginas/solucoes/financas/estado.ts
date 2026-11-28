import { useSyncExternalStore } from 'react';
import { isoDate, periodOf, sumCurrency, dueStatus, type Period, type Severity } from '../../../../src';
import { CATEGORIAS, CONTAS, LANCAMENTOS, METAS, dia, hoje, type Categoria, type Conta, type Espaco, type Lancamento, type Meta } from './dados';

// Solution state, shared across screens (and with the top switcher):
// the space, the period and the records survive page changes. In a
// real system, this would come from the server.

interface Estado {
  espaco: Espaco;
  periodo: Period;
  lancamentos: Lancamento[];
  metas: Meta[];
  /** Budget per category (overrides the category default). */
  orcamentos: Record<string, number>;
  /** Filter another screen asks for when opening the transactions (e.g. a click on a slice). */
  filtroInicial: FiltroInicial | null;
}

export interface FiltroInicial {
  categoria?: string;
  conta?: string;
}

let estado: Estado = {
  espaco: 'pessoal',
  periodo: periodOf('month', hoje()),
  lancamentos: LANCAMENTOS,
  metas: METAS,
  orcamentos: {},
  filtroInicial: null,
};
const ouvintes = new Set<() => void>();

function mudar(f: (e: Estado) => Partial<Estado>) {
  estado = { ...estado, ...f(estado) };
  ouvintes.forEach((o) => o());
}

export function useFinancas() {
  return useSyncExternalStore(
    (o) => {
      ouvintes.add(o);
      return () => ouvintes.delete(o);
    },
    () => estado,
  );
}

export const acoes = {
  trocarEspaco: (espaco: Espaco) => mudar(() => ({ espaco })),
  mudarPeriodo: (periodo: Period) => mudar(() => ({ periodo })),
  salvar: (novos: Lancamento[]) =>
    mudar((e) => {
      const ids = new Set(novos.map((l) => l.id));
      return { lancamentos: [...e.lancamentos.filter((l) => !ids.has(l.id)), ...novos].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0)) };
    }),
  excluir: (ids: string[]) => mudar((e) => ({ lancamentos: e.lancamentos.filter((l) => !ids.includes(l.id)) })),
  marcarPago: (ids: string[], pago = true) => mudar((e) => ({ lancamentos: e.lancamentos.map((l) => (ids.includes(l.id) ? { ...l, pago } : l)) })),
  definirOrcamento: (categoria: string, valor: number) => mudar((e) => ({ orcamentos: { ...e.orcamentos, [categoria]: valor } })),
  salvarMeta: (meta: Meta) => mudar((e) => ({ metas: e.metas.some((m) => m.id === meta.id) ? e.metas.map((m) => (m.id === meta.id ? meta : m)) : [...e.metas, meta] })),
  pedirFiltro: (filtroInicial: FiltroInicial | null) => mudar(() => ({ filtroInicial })),
  excluirMeta: (id: string) => mudar((e) => ({ metas: e.metas.filter((m) => m.id !== id) })),
};

// ---------- consultas ----------

const CONTA = new Map(CONTAS.map((c) => [c.id, c]));
const CATEGORIA = new Map(CATEGORIAS.map((c) => [c.id, c]));
export const conta = (id?: string): Conta | undefined => (id ? CONTA.get(id) : undefined);
export const categoria = (id?: string): Categoria | undefined => (id ? CATEGORIA.get(id) : undefined);
export const contasDo = (espaco: Espaco) => CONTAS.filter((c) => c.espaco === espaco);
export const categoriasDo = (espaco: Espaco, tipo?: 'income' | 'expense') => CATEGORIAS.filter((c) => c.espaco === espaco && (!tipo || c.tipo === tipo));
export const orcamentoDe = (c: Categoria, orcamentos: Record<string, number>) => orcamentos[c.id] ?? c.orcamento ?? 0;

/** How much the transaction moves the account balance (0 if it doesn't touch it). */
export function efeito(l: Lancamento, idConta: string): number {
  if (l.tipo === 'transferencia') return l.conta === idConta ? -l.value : l.contaDestino === idConta ? l.value : 0;
  if (l.conta !== idConta) return 0;
  return l.tipo === 'income' ? l.value : -l.value;
}

/** Account balance at the end of day `ate` (default: today), counting only what was paid. */
export function saldoConta(c: Conta, lancamentos: Lancamento[], ate = dia(0)): number {
  return sumCurrency([c.saldoInicial, ...lancamentos.filter((l) => l.pago && l.data <= ate).map((l) => efeito(l, c.id))]);
}

/** Income (+) or expense (−); a transfer isn't a result (stays 0). */
export const resultado = (l: Lancamento) => (l.tipo === 'income' ? l.value : l.tipo === 'expense' ? -l.value : 0);

export type Situacao = 'pago' | 'recebido' | 'overdue' | 'today' | 'pendente';

export function situacao(l: Lancamento): Situacao {
  if (l.pago) return l.tipo === 'income' ? 'recebido' : 'pago';
  const s = dueStatus(l.data, hoje()).status;
  return s === 'overdue' ? 'overdue' : s === 'today' ? 'today' : 'pendente';
}

export const SITUACOES: Record<Situacao, { rotulo: string; severidade: Severity; icone: string }> = {
  pago: { rotulo: 'Pago', severidade: 'success', icone: 'circle-check' },
  recebido: { rotulo: 'Recebido', severidade: 'success', icone: 'circle-check' },
  overdue: { rotulo: 'Atrasado', severidade: 'danger', icone: 'circle-alert' },
  today: { rotulo: 'Vence hoje', severidade: 'warning', icone: 'clock' },
  pendente: { rotulo: 'Pendente', severidade: 'info', icone: 'clock' },
};

/** E.g. "receivable" / "payable" of a pending one; a pending transfer counts as payable. */
export const aReceber = (l: Lancamento) => l.tipo === 'income';

/** A card purchase isn't paid on its own: it goes into the statement (which is what falls due). */
export const vencePorSi = (l: Lancamento) => !(l.tipo === 'expense' && conta(l.conta)?.tipo === 'card');

/** "1 lançamento" · "3 lançamentos". */
/** `3 lançamentos`; `tc` (from `useT()`) translates the word. */
export const qtdLancamentos = (n: number, tc: <T>(texto: T) => T = (texto) => texto) => `${n} ${n === 1 ? tc('lançamento') : tc('lançamentos')}`;

export const doEspaco = (lancamentos: Lancamento[], espaco: Espaco) => lancamentos.filter((l) => l.espaco === espaco);
export const noIntervalo = (lancamentos: Lancamento[], p: { from: string; until: string }) => lancamentos.filter((l) => l.data >= p.from && l.data <= p.until);

export function totais(lancamentos: Lancamento[]) {
  const receitas = sumCurrency(lancamentos.filter((l) => l.tipo === 'income').map((l) => l.value));
  const despesas = sumCurrency(lancamentos.filter((l) => l.tipo === 'expense').map((l) => l.value));
  return { receitas, despesas, saldo: sumCurrency([receitas, -despesas]) };
}

/** Same range as the period, shifted by `meses` (to compare with the previous one). */
export function intervaloDeslocado(p: Period, meses: number) {
  const de = new Date(`${p.from}T00:00`);
  const ate = new Date(`${p.until}T00:00`);
  const novoDe = new Date(de.getFullYear(), de.getMonth() + meses, de.getDate());
  // end of month stays end of month (31/03 − 1 month = 28/02)
  const fimDoMes = ate.getDate() === new Date(ate.getFullYear(), ate.getMonth() + 1, 0).getDate();
  const novoAte = fimDoMes ? new Date(ate.getFullYear(), ate.getMonth() + meses + 1, 0) : new Date(ate.getFullYear(), ate.getMonth() + meses, ate.getDate());
  return { from: isoDate(novoDe), until: isoDate(novoAte) };
}

/** Expenses summed by category, from largest to smallest. */
export function porCategoria(lancamentos: Lancamento[], tipo: 'income' | 'expense') {
  const mapa = new Map<string, number>();
  for (const l of lancamentos) if (l.tipo === tipo && l.categoria) mapa.set(l.categoria, (mapa.get(l.categoria) ?? 0) + l.value);
  return [...mapa.entries()]
    .map(([id, valor]) => ({ categoria: categoria(id)!, valor: Math.round(valor * 100) / 100 }))
    .sort((a, b) => b.valor - a.valor);
}
