import { Codigo } from '../../Codigo';
import { PaginaComponente } from '../../PaginaDoc';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';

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
      brand={{ name: 'Gestor', subtitle: 'Gestão comercial' }}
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
      brand={{ name: 'Gestor' }}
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

export default function Pagina() {
  const { t } = useT();
  return (
    <PaginaComponente
      pagina="estrutura"
      icone="layout-grid"
      componente="AppShell"
      tipos={['NavItem', 'Brand']}
      importar={['type NavSection', 'type NavItem']}
      notas={
        <ul className="doc-lista">
          <li>{rico(t('docs.estrutura.textos.contextoRecebeUmSeletor'))}</li>
          <li>{rico(t('docs.estrutura.textos.aEstruturaNaoTroca'))}</li>
          <li>{rico(t('docs.estrutura.textos.aBuscaDoTopo'))}</li>
          <li>{rico(t('docs.estrutura.textos.oCabecalhopaginaComTrilha'))}</li>
          <li>{t('docs.estrutura.textos.noCelularOMenu')}</li>
        </ul>
      }
    >
      <p className="doc-p">{rico(t('docs.estrutura.textos.estaDocumentacaoRodaDentro'))}</p>
      <h3 className="doc-exemplo-titulo">{t('docs.estrutura.textos.usoBasico')}</h3>
      <Codigo codigo={USO} />
      <h3 className="doc-exemplo-titulo">{t('docs.estrutura.textos.comReactRouter')}</h3>
      <Codigo codigo={ROUTER} />
    </PaginaComponente>
  );
}
