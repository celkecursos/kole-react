import { Code } from '../../Code';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

const USO = `import { useState } from 'react';
import { AppShell, type NavSection } from '@celke/kole-react';

const NAV: NavSection[] = [
  { items: [{ label: 'Painel', icon: 'house', route: '/' }] },
  {
    label: 'Cadastros',
    items: [
      { label: 'Clientes', icon: 'users', route: '/clientes' },
      {
        label: 'Produtos',
        icon: 'package',
        children: [
          { label: 'Catálogo', route: '/produtos' },
          { label: 'Categorias', route: '/produtos/categorias' },
        ],
      },
    ],
  },
];

export function App({ sair }: { sair: () => void }) {
  const [route, setRota] = useState('/');
  return (
    <AppShell
      brand={{ name: 'Celke', subtitle: 'Painel administrativo' }}
      nav={NAV}
      currentRoute={route}
      onNavigate={setRota}
      user={{ name: 'Ana Souza', role: 'Gerente' }}
      userMenu={[{ id: 'sair', label: 'Sair', icon: 'log-out', destructive: true }]}
      onUserMenuSelect={(id) => id === 'sair' && sair()}
      environment={{ label: 'Homologação', severity: 'warning' }}
    >
      {/* a página da route atual */}
    </AppShell>
  );
}`;

const ROUTER = `import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

function Layout() {
  const { pathname } = useLocation();
  const navegar = useNavigate();
  return (
    <AppShell
      brand={{ name: 'Celke' }}
      nav={NAV}
      currentRoute={pathname}
      onNavigate={navegar}
      // links from verdade: Ctrl+clique abre em nova aba
      renderLink={(p) => (
        <Link to={p.href} className={p.className} onClick={p.onClick} aria-current={p['aria-current']}>
          {p.children}
        </Link>
      )}
    >
      <Outlet />
    </AppShell>
  );
}`;

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="appShell"
      icon="layout-grid"
      component="AppShell"
      types={['NavItem', 'Brand']}
      importValue={['type NavSection', 'type NavItem']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.appShell.texts.contextTakesSelectorUsually'))}</li>
          <li>{rich(t('docs.appShell.texts.appshellDoesntChangePages'))}</li>
          <li>{rich(t('docs.appShell.texts.topSearchCtrlK'))}</li>
          <li>{rich(t('docs.appShell.texts.pageheaderBreadcrumbBuildsPath'))}</li>
          <li>{t('docs.appShell.texts.phonesMenuBecomesPanel')}</li>
        </ul>
      }
    >
      <p className="doc-p">{rich(t('docs.appShell.texts.documentationRunsInsideAppshell'))}</p>
      <h3 className="doc-example-title">{t('docs.appShell.texts.basicUsage')}</h3>
      <Code code={USO} />
      <h3 className="doc-example-title">{t('docs.appShell.texts.reactRouter')}</h3>
      <Code code={ROUTER} />
    </ComponentPage>
  );
}
