// Data only: the menu (demo/nav.ts) and the pages use the same routes.
const BASE = '/solucoes/financas';

export const ROTAS = {
  visaoGeral: BASE,
  lancamentos: `${BASE}/lancamentos`,
  contas: `${BASE}/contas`,
  pagarReceber: `${BASE}/pagar-receber`,
  orcamento: `${BASE}/orcamento`,
  metas: `${BASE}/metas`,
  fluxoCaixa: `${BASE}/fluxo-de-caixa`,
  relatorios: `${BASE}/relatorios`,
} as const;

export const ehFinancas = (rota: string) => rota === BASE || rota.startsWith(`${BASE}/`);
