import { NAV_DOCS } from './docs/nav';
import type { DemoNavSection } from './i18n/menu';
import { ROUTES as FIN } from './pages/solutions/finance/routes';

/**
 * Demo menu. It's also the list of pages for the visual test (tests/visual/demo.spec.ts).
 * `label` is the pt-BR text; `chave` points to the dictionary (demo/i18n), and
 * `AppShell` gets the already translated menu (`translateNav`, in demo/main.tsx).
 */
export const NAV: DemoNavSection[] = [
  {
    items: [{ key: 'menu.items.dashboard', label: 'Painel', icon: 'house', route: '/' }],
  },
  NAV_DOCS,
  {
    key: 'menu.sections.pages',
    label: 'Pages',
    items: [
      { key: 'menu.items.profile', label: 'Meu perfil', icon: 'user', route: '/profile' },
      { key: 'menu.items.orders', label: 'Pedidos', icon: 'shopping-cart', route: '/orders' },
      { key: 'menu.items.newOrder', label: 'Novo pedido', icon: 'circle-plus', route: '/orders/new' },
    ],
  },
  {
    key: 'menu.sections.tablesForm',
    label: 'Tabelas / Form',
    items: [
      {
        key: 'menu.items.tables',
        label: 'Tabelas',
        icon: 'table',
        childList: [
          { key: 'menu.items.categories', label: 'Categorias', icon: 'tags', route: '/tables/categories' },
          { key: 'menu.items.paymentMethods', label: 'Formas de pagamento', icon: 'credit-card', route: '/tables/payments' },
          {
            key: 'menu.items.locations',
            label: 'Localidades',
            icon: 'map',
            childList: [
              { key: 'menu.items.states', label: 'Estados', route: '/tables/states' },
              { key: 'menu.items.cities', label: 'Cidades', route: '/tables/cities' },
            ],
          },
        ],
      },
      { key: 'menu.items.buttonsTable', label: 'Tabela com botões', icon: 'list', route: '/tables/buttons' },
    ],
  },
  {
    key: 'menu.sections.ui',
    label: 'UI Elements',
    items: [
      { key: 'menu.items.alerts', label: 'Alertas', icon: 'triangle-alert', route: '/ui/alerts' },
      { key: 'menu.items.badges', label: 'Badges', icon: 'tag', route: '/ui/badges' },
      { key: 'menu.items.breadcrumb', label: 'Trilha de navegação', icon: 'list', route: '/ui/breadcrumb' },
      { key: 'menu.items.buttons', label: 'Botões', icon: 'square-mouse-pointer', route: '/ui/buttons' },
      { key: 'menu.items.buttonGroups', label: 'Grupo de botões', icon: 'layout-grid', route: '/ui/button-groups' },
      { key: 'menu.items.cards', label: 'Cards', icon: 'layers', route: '/ui/cards' },
      { key: 'menu.items.menus', label: 'Menus suspensos', icon: 'chevron-down', route: '/ui/menus' },
      { key: 'menu.items.images', label: 'Imagens e figuras', icon: 'image', route: '/ui/images' },
      { key: 'menu.items.lists', label: 'Listas', icon: 'list', route: '/ui/lists' },
      { key: 'menu.items.tabs', label: 'Abas e navegação', icon: 'panel-right', route: '/ui/tabs' },
      { key: 'menu.items.popovers', label: 'Balões', icon: 'message-square', route: '/ui/popovers' },
      { key: 'menu.items.progress', label: 'Progresso', icon: 'chart-column', route: '/ui/progress' },
      { key: 'menu.items.spinners', label: 'Giradores', icon: 'loader-circle', route: '/ui/spinners' },
      { key: 'menu.items.dialogs', label: 'Diálogos', icon: 'app-window', route: '/ui/dialogs' },
      { key: 'menu.items.notifications', label: 'Notificações', icon: 'bell', route: '/ui/notifications' },
      { key: 'menu.items.pagination', label: 'Paginação', icon: 'chevrons-right', route: '/ui/pagination' },
      { key: 'menu.items.toasts', label: 'Toasts', icon: 'bell', route: '/ui/toasts' },
      { key: 'menu.items.tooltips', label: 'Dicas', icon: 'circle-question-mark', route: '/ui/tooltips' },
      { key: 'menu.items.typography', label: 'Tipografia', icon: 'file-type', route: '/ui/typography' },
    ],
  },
  {
    key: 'menu.sections.advanced',
    label: 'Advanced UI',
    items: [
      { key: 'menu.items.accordions', label: 'Acordeões e recolhíveis', icon: 'list', route: '/advanced/accordions' },
      { key: 'menu.items.carousel', label: 'Carrossel', icon: 'image', route: '/advanced/carousel' },
      { key: 'menu.items.draggableCards', label: 'Cards arrastáveis', icon: 'grip-vertical', route: '/advanced/draggable-cards' },
      { key: 'menu.items.modals', label: 'Modais e fechar', icon: 'app-window', route: '/advanced/modals' },
      { key: 'menu.items.ratings', label: 'Avaliações', icon: 'star', route: '/advanced/ratings' },
      { key: 'menu.items.widgets', label: 'Widgets', icon: 'layout-grid', route: '/advanced/widgets' },
      { key: 'menu.items.charts', label: 'Gráficos', icon: 'chart-line', route: '/advanced/charts' },
      { key: 'menu.items.calendar', label: 'Calendário', icon: 'calendar', route: '/advanced/calendar' },
      { key: 'menu.items.chats', label: 'Conversas', icon: 'message-square', route: '/advanced/chats' },
      { key: 'menu.items.assistant', label: 'Assistente', icon: 'sparkles', route: '/advanced/assistant' },
    ],
  },
  {
    key: 'menu.sections.apps',
    label: 'Aplicativos',
    items: [
      {
        key: 'menu.items.kanban',
        label: 'Kanban',
        icon: 'square-kanban',
        childList: [
          { key: 'menu.items.boards', label: 'Quadros', route: '/apps/kanban' },
          { key: 'menu.items.siteLaunchBoard', label: 'Quadro: Lançamento do site', route: '/apps/kanban/site-launch' },
          { key: 'menu.items.salesBoard', label: 'Quadro: Funil de vendas', route: '/apps/kanban/sales' },
        ],
      },
      { key: 'menu.items.tasks', label: 'Tarefas', icon: 'list-todo', route: '/apps/tasks' },
    ],
  },
  {
    key: 'menu.sections.solutions',
    label: 'Soluções',
    items: [
      {
        key: 'menu.items.finance',
        label: 'Finanças',
        icon: 'wallet',
        childList: [
          { key: 'menu.items.finOverview', label: 'Visão geral', route: FIN.generalView },
          { key: 'menu.items.finEntries', label: 'Lançamentos', route: FIN.entries },
          { key: 'menu.items.finAccounts', label: 'Contas e cartões', route: FIN.accounts },
          { key: 'menu.items.finPayables', label: 'A pagar e receber', route: FIN.receivePay },
          { key: 'menu.items.finBudget', label: 'Orçamento', route: FIN.budget },
          { key: 'menu.items.finGoals', label: 'Metas', route: FIN.goals },
          { key: 'menu.items.finCashFlow', label: 'Fluxo de caixa', route: FIN.boxFlow },
          { key: 'menu.items.finReports', label: 'Relatórios e DRE', route: FIN.reports },
        ],
      },
    ],
  },
  {
    key: 'menu.sections.site',
    label: 'Site',
    items: [
      { key: 'menu.items.siteHome', label: 'Home do site', icon: 'app-window', route: '/site' },
      { key: 'menu.items.siteHomeLight', label: 'Home com faixa clara', icon: 'sun', route: '/site/home-light' },
      { key: 'menu.items.siteAbout', label: 'Sobre', icon: 'users', route: '/site/about' },
      { key: 'menu.items.siteServices', label: 'Serviços e planos', icon: 'package', route: '/site/services' },
      { key: 'menu.items.siteBlog', label: 'Blog', icon: 'file-text', route: '/site/blog' },
      { key: 'menu.items.sitePost', label: 'Post', icon: 'file-pen', route: '/site/blog/post' },
      { key: 'menu.items.sitePostSidebar', label: 'Post com coluna lateral', icon: 'panel-right', route: '/site/blog/post-sidebar' },
      { key: 'menu.items.siteContact', label: 'Contato', icon: 'mail', route: '/site/contact' },
      { key: 'menu.items.siteTerms', label: 'Termos de uso', icon: 'file-text', route: '/site/terms' },
      { key: 'menu.items.sitePrivacy', label: 'Política de Privacidade', icon: 'shield', route: '/site/privacy' },
      { key: 'menu.items.siteCookies', label: 'Política de Cookies', icon: 'file-text', route: '/site/cookies' },
    ],
  },
  {
    key: 'menu.sections.error',
    label: 'Error',
    items: [
      { key: 'menu.items.error401', label: 'Erro 401', icon: 'lock', route: '/error/401' },
      { key: 'menu.items.error404', label: 'Erro 404', icon: 'search', route: '/error/404' },
      { key: 'menu.items.error500', label: 'Erro 500', icon: 'triangle-alert', route: '/error/500' },
    ],
  },
  {
    key: 'menu.sections.designSystem',
    label: 'Design System',
    items: [
      { key: 'menu.items.fields', label: 'Campos e arquivos', icon: 'pencil', route: '/fields' },
      { key: 'menu.items.utilities', label: 'Utilitários', icon: 'code', route: '/utilities' },
      { key: 'menu.items.loginContent', label: 'Login com conteúdo', icon: 'log-in', route: '/login' },
      { key: 'menu.items.loginForm', label: 'Login só formulário', icon: 'lock', route: '/login/simple' },
    ],
  },
];
