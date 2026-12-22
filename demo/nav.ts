import { NAV_DOCS } from './docs/nav';
import type { DemoNavSection } from './i18n/menu';
import { ROUTES as FIN } from './pages/solutions/finance/routes';
import { CLMS } from './pages/solutions/clms/routes';
import { EXAMS } from './pages/solutions/exams/routes';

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
      {
        key: 'menu.items.clms',
        label: 'CLMS',
        icon: 'play',
        childList: [
          {
            key: 'menu.items.clmsStudent',
            label: 'Área do aluno',
            childList: [
              { key: 'menu.items.clmsMyCourses', label: 'Meus cursos', route: CLMS.student },
              { key: 'menu.items.clmsCourse', label: 'Aulas do curso', route: CLMS.course },
              { key: 'menu.items.clmsLesson', label: 'Aula', route: CLMS.lesson },
              { key: 'menu.items.clmsForum', label: 'Fórum da turma', route: CLMS.forum },
              { key: 'menu.items.clmsTopic', label: 'Tópico', route: CLMS.topic },
              { key: 'menu.items.clmsNewQuestion', label: 'Nova pergunta', route: CLMS.newQuestion },
              { key: 'menu.items.clmsCertificates', label: 'Certificados', route: CLMS.certificates },
              { key: 'menu.items.clmsCertificateData', label: 'Dados do certificado', route: CLMS.certificateData },
              { key: 'menu.items.clmsTerms', label: 'Aceite de termos', route: CLMS.terms },
              { key: 'menu.items.clmsProfile', label: 'Perfil', route: CLMS.profile },
            ],
          },
          {
            key: 'menu.items.clmsAdmin',
            label: 'Administrativo',
            childList: [
              { key: 'menu.items.clmsDashboard', label: 'Dashboard', route: CLMS.admin },
              { key: 'menu.items.clmsUsers', label: 'Usuários', route: CLMS.users },
              { key: 'menu.items.clmsUser', label: 'Detalhe do usuário', route: CLMS.user },
              { key: 'menu.items.clmsNewUser', label: 'Novo usuário', route: CLMS.newUser },
              { key: 'menu.items.clmsRoles', label: 'Papéis', route: CLMS.roles },
              { key: 'menu.items.clmsPermissions', label: 'Permissões', route: CLMS.permissions },
              { key: 'menu.items.clmsAdminCourse', label: 'Curso e módulos', route: CLMS.adminCourse },
            ],
          },
          {
            key: 'menu.items.clmsEmail',
            label: 'E-mail',
            childList: [
              { key: 'menu.items.clmsMachines', label: 'Máquinas', route: CLMS.email },
              { key: 'menu.items.clmsSequence', label: 'Sequência', route: CLMS.sequence },
              { key: 'menu.items.clmsContacts', label: 'Contatos', route: CLMS.contacts },
              { key: 'menu.items.clmsTags', label: 'Tags', route: CLMS.tags },
              { key: 'menu.items.clmsActions', label: 'Ações automatizadas', route: CLMS.actions },
              { key: 'menu.items.clmsServers', label: 'Servidores', route: CLMS.servers },
            ],
          },
          { key: 'menu.items.clmsImport', label: 'Importação', route: CLMS.import },
          {
            key: 'menu.items.clmsVideos',
            label: 'Vídeos',
            childList: [
              { key: 'menu.items.clmsAnalysis', label: 'Análise', route: CLMS.videos },
              { key: 'menu.items.clmsVimeo', label: 'Download do Vimeo', route: CLMS.vimeo },
              { key: 'menu.items.clmsS3', label: 'Upload para o S3', route: CLMS.s3 },
            ],
          },
        ],
      },
      {
        key: 'menu.items.exams',
        label: 'Concursos',
        icon: 'landmark',
        childList: [
          {
            key: 'menu.items.examsCandidate',
            label: 'Candidato',
            childList: [
              { key: 'menu.items.examsDashboard', label: 'Painel', route: EXAMS.dashboard },
              { key: 'menu.items.examsMyExams', label: 'Meus concursos', route: EXAMS.myExams },
              { key: 'menu.items.examsNewExam', label: 'Cadastrar concurso', route: EXAMS.newExam },
              { key: 'menu.items.examsAnswers', label: 'Gabarito', route: EXAMS.answers },
              { key: 'menu.items.examsRanking', label: 'Ranking do cargo', route: EXAMS.ranking },
            ],
          },
          {
            key: 'menu.items.examsFlashcards',
            label: 'Flashcards',
            childList: [
              { key: 'menu.items.examsDecks', label: 'Meus decks', route: EXAMS.decks },
              { key: 'menu.items.examsDeck', label: 'Deck', route: EXAMS.deck },
              { key: 'menu.items.examsStudy', label: 'Estudar', route: EXAMS.study },
              { key: 'menu.items.examsStatistics', label: 'Estatísticas', route: EXAMS.statistics },
            ],
          },
          {
            key: 'menu.items.examsAccount',
            label: 'Conta',
            childList: [
              { key: 'menu.items.examsClub', label: 'Clube Celke', route: EXAMS.club },
              { key: 'menu.items.examsPlan', label: 'Meu plano', route: EXAMS.plan },
              { key: 'menu.items.examsProfile', label: 'Perfil', route: EXAMS.profile },
            ],
          },
          {
            key: 'menu.items.examsManager',
            label: 'Gestão do cargo',
            childList: [
              { key: 'menu.items.examsStages', label: 'Etapas do cargo', route: EXAMS.stages },
              { key: 'menu.items.examsQuestions', label: 'Questões do caderno', route: EXAMS.questions },
            ],
          },
        ],
      },
    ],
  },
  {
    key: 'menu.sections.site',
    label: 'Site',
    items: [
      {
        key: 'menu.items.siteGroupTemplate',
        label: 'Site modelo',
        icon: 'app-window',
        childList: [
          { key: 'menu.items.siteHome', label: 'Home do site', route: '/site' },
          { key: 'menu.items.siteHomeLight', label: 'Home com faixa clara', route: '/site/home-light' },
          { key: 'menu.items.siteAbout', label: 'Sobre', route: '/site/about' },
          { key: 'menu.items.siteServices', label: 'Serviços e planos', route: '/site/services' },
          { key: 'menu.items.siteContact', label: 'Contato', route: '/site/contact' },
        ],
      },
      {
        key: 'menu.items.siteGroupBlog',
        label: 'Blog',
        icon: 'file-text',
        childList: [
          { key: 'menu.items.siteBlog', label: 'Blog', route: '/site/blog' },
          { key: 'menu.items.sitePost', label: 'Post', route: '/site/blog/post' },
          { key: 'menu.items.sitePostSidebar', label: 'Post com coluna lateral', route: '/site/blog/post-sidebar' },
        ],
      },
      {
        key: 'menu.items.siteGroupCourses',
        label: 'Cursos',
        icon: 'play',
        childList: [
          { key: 'menu.items.siteCourses', label: 'Cursos', route: '/site/courses' },
          { key: 'menu.items.siteCourse', label: 'Curso', route: '/site/courses/course' },
          { key: 'menu.items.siteCourseHtml', label: 'Curso em HTML', route: '/site/courses/course-html' },
          { key: 'menu.items.siteCourseHtmlNoTimer', label: 'Curso em HTML (sem contador)', route: '/site/courses/course-html-2' },
          { key: 'menu.items.siteFreeMaterial', label: 'Material gratuito', route: '/site/free-material' },
        ],
      },
      {
        key: 'menu.items.siteGroupExams',
        label: 'Concursos',
        icon: 'landmark',
        childList: [
          { key: 'menu.items.siteExams', label: 'Concursos', route: '/site/exams' },
          { key: 'menu.items.siteExamsNews', label: 'Notícias', route: '/site/exams/news' },
          { key: 'menu.items.siteExamsArticle', label: 'Notícia', route: '/site/exams/article' },
          { key: 'menu.items.siteExamsRanking', label: 'Ranking de cargos', route: '/site/exams/ranking' },
          { key: 'menu.items.siteExamsPosition', label: 'Ranking do cargo', route: '/site/exams/ranking-position' },
          { key: 'menu.items.siteExamsFlashcards', label: 'Flashcards', route: '/site/exams/flashcards' },
          { key: 'menu.items.siteExamsMaterial', label: 'Material de estudo', route: '/site/exams/material' },
        ],
      },
      {
        key: 'menu.items.siteGroupLegal',
        label: 'Legais',
        icon: 'shield',
        childList: [
          { key: 'menu.items.siteTerms', label: 'Termos de uso', route: '/site/terms' },
          { key: 'menu.items.sitePrivacy', label: 'Política de Privacidade', route: '/site/privacy' },
          { key: 'menu.items.siteCookies', label: 'Política de Cookies', route: '/site/cookies' },
        ],
      },
      {
        key: 'menu.items.siteGroupLogin',
        label: 'Login',
        icon: 'log-in',
        childList: [
          { key: 'menu.items.loginContent', label: 'Login com conteúdo', route: '/login' },
          { key: 'menu.items.loginForm', label: 'Login só formulário', route: '/login/simple' },
          { key: 'menu.items.signUp', label: 'Cadastro', route: '/login/register' },
          { key: 'menu.items.forgotPassword', label: 'Esqueci a senha', route: '/login/forgot-password' },
          { key: 'menu.items.resetPassword', label: 'Redefinir senha', route: '/login/reset-password' },
        ],
      },
      {
        key: 'menu.items.siteGroupError',
        label: 'Error',
        icon: 'triangle-alert',
        childList: [
          { key: 'menu.items.error401', label: 'Erro 401', route: '/error/401' },
          { key: 'menu.items.error404', label: 'Erro 404', route: '/error/404' },
          { key: 'menu.items.error500', label: 'Erro 500', route: '/error/500' },
        ],
      },
    ],
  },
  {
    key: 'menu.sections.designSystem',
    label: 'Design System',
    items: [
      { key: 'menu.items.fields', label: 'Campos e arquivos', icon: 'pencil', route: '/fields' },
      { key: 'menu.items.utilities', label: 'Utilitários', icon: 'code', route: '/utilities' },
    ],
  },
];
