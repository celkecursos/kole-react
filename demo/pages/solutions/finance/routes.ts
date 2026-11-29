// Data only: the menu (demo/nav.ts) and the pages use the same routes.
const BASE = '/solutions/finance';

export const ROUTES = {
  generalView: BASE,
  entries: `${BASE}/entries`,
  accounts: `${BASE}/accounts`,
  receivePay: `${BASE}/payables`,
  budget: `${BASE}/budget`,
  goals: `${BASE}/goals`,
  boxFlow: `${BASE}/cash-flow`,
  reports: `${BASE}/reports`,
} as const;

export const isFinance = (route: string) => route === BASE || route.startsWith(`${BASE}/`);
