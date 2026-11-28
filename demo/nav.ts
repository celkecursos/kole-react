import { NAV_DOCS } from './docs/nav';
import type { SecaoNavDemo } from './i18n/menu';
import { ROTAS as FIN } from './paginas/solucoes/financas/rotas';

/**
 * Demo menu. It's also the list of pages for the visual test (tests/visual/demo.spec.ts).
 * `label` is the pt-BR text; `chave` points to the dictionary (demo/i18n), and
 * `AppShell` gets the already translated menu (`traduzirNav`, in demo/main.tsx).
 */
export const NAV: SecaoNavDemo[] = [
  {
    items: [{ chave: 'menu.itens.painel', label: 'Painel', icon: 'house', route: '/' }],
  },
  NAV_DOCS,
  {
    chave: 'menu.secoes.paginas',
    label: 'Pages',
    items: [
      { chave: 'menu.itens.perfil', label: 'Meu perfil', icon: 'user', route: '/perfil' },
      { chave: 'menu.itens.pedidos', label: 'Pedidos', icon: 'shopping-cart', route: '/pedidos' },
      { chave: 'menu.itens.novoPedido', label: 'Novo pedido', icon: 'circle-plus', route: '/pedidos/novo' },
    ],
  },
  {
    chave: 'menu.secoes.tabelasForm',
    label: 'Tabelas / Form',
    items: [
      {
        chave: 'menu.itens.tabelas',
        label: 'Tabelas',
        icon: 'table',
        filhos: [
          { chave: 'menu.itens.categorias', label: 'Categorias', icon: 'tags', route: '/tabelas/categorias' },
          { chave: 'menu.itens.formasPagamento', label: 'Formas de pagamento', icon: 'credit-card', route: '/tabelas/pagamentos' },
          {
            chave: 'menu.itens.localidades',
            label: 'Localidades',
            icon: 'map',
            filhos: [
              { chave: 'menu.itens.estados', label: 'Estados', route: '/tabelas/estados' },
              { chave: 'menu.itens.cidades', label: 'Cidades', route: '/tabelas/cidades' },
            ],
          },
        ],
      },
      { chave: 'menu.itens.tabelaBotoes', label: 'Tabela com botões', icon: 'list', route: '/tabelas/botoes' },
    ],
  },
  {
    chave: 'menu.secoes.ui',
    label: 'UI Elements',
    items: [
      { chave: 'menu.itens.alertas', label: 'Alertas', icon: 'triangle-alert', route: '/ui/alertas' },
      { chave: 'menu.itens.badges', label: 'Badges', icon: 'tag', route: '/ui/badges' },
      { chave: 'menu.itens.trilha', label: 'Trilha de navegação', icon: 'list', route: '/ui/trilha' },
      { chave: 'menu.itens.botoes', label: 'Botões', icon: 'square-mouse-pointer', route: '/ui/botoes' },
      { chave: 'menu.itens.grupoBotoes', label: 'Grupo de botões', icon: 'layout-grid', route: '/ui/grupo-botoes' },
      { chave: 'menu.itens.cards', label: 'Cards', icon: 'layers', route: '/ui/cards' },
      { chave: 'menu.itens.menus', label: 'Menus suspensos', icon: 'chevron-down', route: '/ui/menus' },
      { chave: 'menu.itens.imagens', label: 'Imagens e figuras', icon: 'image', route: '/ui/imagens' },
      { chave: 'menu.itens.listas', label: 'Listas', icon: 'list', route: '/ui/listas' },
      { chave: 'menu.itens.abas', label: 'Abas e navegação', icon: 'panel-right', route: '/ui/abas' },
      { chave: 'menu.itens.baloes', label: 'Balões', icon: 'message-square', route: '/ui/baloes' },
      { chave: 'menu.itens.progresso', label: 'Progresso', icon: 'chart-column', route: '/ui/progresso' },
      { chave: 'menu.itens.giradores', label: 'Giradores', icon: 'loader-circle', route: '/ui/giradores' },
      { chave: 'menu.itens.dialogos', label: 'Diálogos', icon: 'app-window', route: '/ui/dialogos' },
      { chave: 'menu.itens.notificacoes', label: 'Notificações', icon: 'bell', route: '/ui/notificacoes' },
      { chave: 'menu.itens.paginacao', label: 'Paginação', icon: 'chevrons-right', route: '/ui/paginacao' },
      { chave: 'menu.itens.toasts', label: 'Toasts', icon: 'bell', route: '/ui/toasts' },
      { chave: 'menu.itens.dicas', label: 'Dicas', icon: 'circle-question-mark', route: '/ui/dicas' },
      { chave: 'menu.itens.tipografia', label: 'Tipografia', icon: 'file-type', route: '/ui/tipografia' },
    ],
  },
  {
    chave: 'menu.secoes.avancado',
    label: 'Advanced UI',
    items: [
      { chave: 'menu.itens.acordeoes', label: 'Acordeões e recolhíveis', icon: 'list', route: '/avancado/acordeoes' },
      { chave: 'menu.itens.carrossel', label: 'Carrossel', icon: 'image', route: '/avancado/carrossel' },
      { chave: 'menu.itens.cardsArrastaveis', label: 'Cards arrastáveis', icon: 'grip-vertical', route: '/avancado/cards-arrastaveis' },
      { chave: 'menu.itens.modais', label: 'Modais e fechar', icon: 'app-window', route: '/avancado/modais' },
      { chave: 'menu.itens.avaliacoes', label: 'Avaliações', icon: 'star', route: '/avancado/avaliacoes' },
      { chave: 'menu.itens.widgets', label: 'Widgets', icon: 'layout-grid', route: '/avancado/widgets' },
      { chave: 'menu.itens.graficos', label: 'Gráficos', icon: 'chart-line', route: '/avancado/graficos' },
      { chave: 'menu.itens.calendario', label: 'Calendário', icon: 'calendar', route: '/avancado/calendario' },
      { chave: 'menu.itens.conversas', label: 'Conversas', icon: 'message-square', route: '/avancado/conversas' },
      { chave: 'menu.itens.assistente', label: 'Assistente', icon: 'sparkles', route: '/avancado/assistente' },
    ],
  },
  {
    chave: 'menu.secoes.aplicativos',
    label: 'Aplicativos',
    items: [
      {
        chave: 'menu.itens.kanban',
        label: 'Kanban',
        icon: 'square-kanban',
        filhos: [
          { chave: 'menu.itens.quadros', label: 'Quadros', route: '/apps/kanban' },
          { chave: 'menu.itens.quadroLancamento', label: 'Quadro: Lançamento do site', route: '/apps/kanban/lancamento-site' },
          { chave: 'menu.itens.quadroVendas', label: 'Quadro: Funil de vendas', route: '/apps/kanban/vendas' },
        ],
      },
      { chave: 'menu.itens.tarefas', label: 'Tarefas', icon: 'list-todo', route: '/apps/tarefas' },
    ],
  },
  {
    chave: 'menu.secoes.solucoes',
    label: 'Soluções',
    items: [
      {
        chave: 'menu.itens.financas',
        label: 'Finanças',
        icon: 'wallet',
        filhos: [
          { chave: 'menu.itens.finVisaoGeral', label: 'Visão geral', route: FIN.visaoGeral },
          { chave: 'menu.itens.finLancamentos', label: 'Lançamentos', route: FIN.lancamentos },
          { chave: 'menu.itens.finContas', label: 'Contas e cartões', route: FIN.contas },
          { chave: 'menu.itens.finPagarReceber', label: 'A pagar e receber', route: FIN.pagarReceber },
          { chave: 'menu.itens.finOrcamento', label: 'Orçamento', route: FIN.orcamento },
          { chave: 'menu.itens.finMetas', label: 'Metas', route: FIN.metas },
          { chave: 'menu.itens.finFluxoCaixa', label: 'Fluxo de caixa', route: FIN.fluxoCaixa },
          { chave: 'menu.itens.finRelatorios', label: 'Relatórios e DRE', route: FIN.relatorios },
        ],
      },
    ],
  },
  {
    chave: 'menu.secoes.site',
    label: 'Site',
    items: [
      { chave: 'menu.itens.siteHome', label: 'Home do site', icon: 'app-window', route: '/site' },
      { chave: 'menu.itens.siteHomeClaro', label: 'Home com faixa clara', icon: 'sun', route: '/site/inicio-claro' },
      { chave: 'menu.itens.siteSobre', label: 'Sobre', icon: 'users', route: '/site/sobre' },
      { chave: 'menu.itens.siteServicos', label: 'Serviços e planos', icon: 'package', route: '/site/servicos' },
      { chave: 'menu.itens.siteBlog', label: 'Blog', icon: 'file-text', route: '/site/blog' },
      { chave: 'menu.itens.sitePost', label: 'Post', icon: 'file-pen', route: '/site/blog/post' },
      { chave: 'menu.itens.sitePostLateral', label: 'Post com coluna lateral', icon: 'panel-right', route: '/site/blog/post-lateral' },
      { chave: 'menu.itens.siteContato', label: 'Contato', icon: 'mail', route: '/site/contato' },
      { chave: 'menu.itens.siteTermos', label: 'Termos de uso', icon: 'file-text', route: '/site/termos' },
      { chave: 'menu.itens.sitePrivacidade', label: 'Política de Privacidade', icon: 'shield', route: '/site/privacidade' },
      { chave: 'menu.itens.siteCookies', label: 'Política de Cookies', icon: 'file-text', route: '/site/cookies' },
    ],
  },
  {
    chave: 'menu.secoes.erro',
    label: 'Error',
    items: [
      { chave: 'menu.itens.erro401', label: 'Erro 401', icon: 'lock', route: '/erro/401' },
      { chave: 'menu.itens.erro404', label: 'Erro 404', icon: 'search', route: '/erro/404' },
      { chave: 'menu.itens.erro500', label: 'Erro 500', icon: 'triangle-alert', route: '/erro/500' },
    ],
  },
  {
    chave: 'menu.secoes.designSystem',
    label: 'Design System',
    items: [
      { chave: 'menu.itens.campos', label: 'Campos e arquivos', icon: 'pencil', route: '/campos' },
      { chave: 'menu.itens.utilitarios', label: 'Utilitários', icon: 'code', route: '/utilitarios' },
      { chave: 'menu.itens.loginConteudo', label: 'Login com conteúdo', icon: 'log-in', route: '/login' },
      { chave: 'menu.itens.loginFormulario', label: 'Login só formulário', icon: 'lock', route: '/login/simples' },
    ],
  },
];
