import { AmountsProvider } from '../../../../src';
import { EditorProvider } from './common';
import { Accounts } from './Accounts';
import { CashFlow } from './CashFlow';
import { Entries } from './Entries';
import { Goals } from './Goals';
import { Budget } from './Budget';
import { PayablesReceivables } from './Payables';
import { Reports } from './Reports';
import { Overview } from './Overview';
import { ROUTES } from './routes';
import './finance.css';

export { SpaceSwitcher as SeletorEspaco } from './common';
export { isFinance as ehFinancas } from './routes';

/** Personal and business finance solution: one screen per route, with the space chosen at the top. */
export function FinancePage({ route, navigate }: { route: string; navigate: (r: string) => void }) {
  let page;
  if (route === ROUTES.entries) page = <Entries />;
  else if (route === ROUTES.accounts) page = <Accounts navigate={navigate} />;
  else if (route === ROUTES.receivePay) page = <PayablesReceivables />;
  else if (route === ROUTES.budget) page = <Budget navigate={navigate} />;
  else if (route === ROUTES.goals) page = <Goals />;
  else if (route === ROUTES.boxFlow) page = <CashFlow />;
  else if (route === ROUTES.reports) page = <Reports />;
  else page = <Overview navigate={navigate} />;
  return (
    // "hide amounts" is remembered in the browser
    <AmountsProvider storageKey="demo-finance-hidden">
      <EditorProvider>{page}</EditorProvider>
    </AmountsProvider>
  );
}
