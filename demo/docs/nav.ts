import type { MenuKey, ItemNavDemo, DemoNavSection } from '../i18n/menu';

// Data only: the visual test imports the menu in Node, without CSS or pages.
// `label` is the pt-BR text; `chave` points to the dictionary (demo/i18n).

export const GUIDES: ItemNavDemo[] = [
  { key: 'menu.docs.guides.installation', route: '/docs/installation', label: 'Instalação', icon: 'download' },
  { key: 'menu.docs.guides.theme', route: '/docs/theme', label: 'Tema e tokens', icon: 'palette' },
  { key: 'menu.docs.guides.tailwind', route: '/docs/tailwind', label: 'Tailwind', icon: 'code' },
  { key: 'menu.docs.guides.loadingGuide', route: '/docs/loading', label: 'Carregamento', icon: 'loader-circle' },
  { key: 'menu.docs.guides.changelog', route: '/docs/changelog', label: 'Changelog', icon: 'history' },
];

export interface DocComponent {
  /** End of the route: /docs/components/<slug>. */
  slug: string;
  /** Label key in the dictionary (`menu.docs.itens.<slug>`). */
  key: MenuKey;
  label: string;
  /** One line for the component index. */
  desc: string;
}

/** Documentation catalog: category → components (the menu and the index follow this list). */
export const CATEGORIES: { key: MenuKey; label: string; icon: string; items: DocComponent[] }[] = [
  {
    key: 'menu.docs.categories.actions',
    label: 'Ações',
    icon: 'square-mouse-pointer',
    items: [
      { slug: 'button', key: 'menu.docs.items.button', label: 'Botão', desc: 'Cores, aparências, ícone e carregando' },
      { slug: 'button-group', key: 'menu.docs.items.buttonGroup', label: 'Grupo de botões', desc: 'Botões colados, barra e alternância' },
      { slug: 'dropdown-menu', key: 'menu.docs.items.dropdownMenu', label: 'Menu suspenso', desc: 'Lista de ações num botão' },
      { slug: 'row-action', key: 'menu.docs.items.rowAction', label: 'Ação de linha', desc: 'Ícone de ação em tabelas' },
      { slug: 'close-button', key: 'menu.docs.items.closeButton', label: 'Botão fechar', desc: 'O × de cards e painéis' },
    ],
  },
  {
    key: 'menu.docs.categories.forms',
    label: 'Formulários',
    icon: 'pencil',
    items: [
      { slug: 'form', key: 'menu.docs.items.form', label: 'Formulário', desc: 'Página ou modal com seções e Salvar' },
      { slug: 'text-field', key: 'menu.docs.items.textField', label: 'Campo de texto', desc: 'Rótulo, máscara, prefixo e validação' },
      { slug: 'preset-fields', key: 'menu.docs.items.presetFields', label: 'Campos prontos', desc: 'CPF, CNPJ, CEP, data, moeda, placa…' },
      { slug: 'textarea-field', key: 'menu.docs.items.textareaField', label: 'Área de texto', desc: 'Texto longo com contador' },
      { slug: 'password-field', key: 'menu.docs.items.passwordField', label: 'Senha', desc: 'Revelar e medidor de força' },
      { slug: 'select-field', key: 'menu.docs.items.selectField', label: 'Seleção', desc: 'Uma ou várias opções, com busca' },
      { slug: 'search-field', key: 'menu.docs.items.searchField', label: 'Busca com sugestões', desc: 'Autocompletar vindo do servidor' },
      { slug: 'domain-fields', key: 'menu.docs.items.domainFields', label: 'UF, cidade e tipo de pessoa', desc: 'Campos de domínio prontos' },
      { slug: 'checkbox-field', key: 'menu.docs.items.checkboxField', label: 'Caixa e chave', desc: 'Sim/não: checkbox ou switch' },
      { slug: 'choice-group', key: 'menu.docs.items.choiceGroup', label: 'Escolha', desc: 'Segmentado ou rádio' },
      { slug: 'file', key: 'menu.docs.items.file', label: 'Anexos e fotos', desc: 'Upload, visualizador e foto' },
      { slug: 'picklist', key: 'menu.docs.items.picklist', label: 'Picklist', desc: 'Mover itens entre duas listas' },
      { slug: 'permission-matrix', key: 'menu.docs.items.permissionMatrix', label: 'Matriz de permissões', desc: 'Papéis × permissões' },
      { slug: 'rating', key: 'menu.docs.items.rating', label: 'Avaliação', desc: 'Estrelas ou corações' },
      { slug: 'filter-bar', key: 'menu.docs.items.filterBar', label: 'Filtros', desc: 'Barra de filtros de listagem' },
    ],
  },
  {
    key: 'menu.docs.categories.data',
    label: 'Dados',
    icon: 'table',
    items: [
      { slug: 'table', key: 'menu.docs.items.table', label: 'Tabela', desc: 'Ordenação, seleção, ações e estados' },
      { slug: 'card-list', key: 'menu.docs.items.cardList', label: 'Lista de cards', desc: 'Listagem em grade de cards' },
      { slug: 'pagination', key: 'menu.docs.items.pagination', label: 'Paginação', desc: 'Páginas e itens por página' },
      { slug: 'list', key: 'menu.docs.items.list', label: 'Lista', desc: 'Itens com ícone, marcação e links' },
      { slug: 'qa-list', key: 'menu.docs.items.qaList', label: 'Perguntas e respostas', desc: 'Dúvidas de uma aula ou fórum' },
      { slug: 'lesson-list', key: 'menu.docs.items.lessonList', label: 'Lista de aulas', desc: 'Módulos e aulas de um curso' },
      { slug: 'details', key: 'menu.docs.items.details', label: 'Detalhes', desc: 'Pares rótulo e valor' },
      { slug: 'stat', key: 'menu.docs.items.stat', label: 'Indicador', desc: 'Número de painel com variação' },
      { slug: 'course-card', key: 'menu.docs.items.courseCard', label: 'Card de curso', desc: 'Curso com capa e progresso' },
      { slug: 'charts', key: 'menu.docs.items.charts', label: 'Gráficos', desc: 'Linha, barras, rosca, dispersão e mapa de calor' },
      { slug: 'money', key: 'menu.docs.items.money', label: 'Valor e dinheiro', desc: 'Moeda com sinal, cor e ocultar valores' },
      { slug: 'period-navigator', key: 'menu.docs.items.periodNavigator', label: 'Navegador de período', desc: 'Mês a mês, atalhos e intervalo' },
      { slug: 'calendar', key: 'menu.docs.items.calendar', label: 'Calendário', desc: 'Agenda em mês, semana, dia e lista' },
      { slug: 'status', key: 'menu.docs.items.status', label: 'Status', desc: 'Situação de um registro' },
      { slug: 'badge', key: 'menu.docs.items.badge', label: 'Badge', desc: 'Etiqueta e contagem' },
      { slug: 'chip', key: 'menu.docs.items.chip', label: 'Chip', desc: 'Filtro aplicado removível' },
      { slug: 'avatar', key: 'menu.docs.items.avatar', label: 'Avatar', desc: 'Foto ou iniciais' },
      { slug: 'license-plate', key: 'menu.docs.items.licensePlate', label: 'Placa', desc: 'Placa de veículo Mercosul' },
      { slug: 'quote', key: 'menu.docs.items.quote', label: 'Citação', desc: 'Trecho destacado com autor' },
      { slug: 'code-block', key: 'menu.docs.items.codeBlock', label: 'Bloco de código', desc: 'Código com linguagem, Copiar e cores' },
      { slug: 'sources', key: 'menu.docs.items.sources', label: 'Referências', desc: 'Fontes de uma resposta' },
    ],
  },
  {
    key: 'menu.docs.categories.feedback',
    label: 'Feedback',
    icon: 'bell',
    items: [
      { slug: 'alert', key: 'menu.docs.items.alert', label: 'Alerta', desc: 'Mensagem fixa na página' },
      { slug: 'toast', key: 'menu.docs.items.toast', label: 'Toast', desc: 'Aviso passageiro' },
      { slug: 'confirm', key: 'menu.docs.items.confirm', label: 'Confirmação', desc: 'Tem certeza? e remoção' },
      { slug: 'dialog', key: 'menu.docs.items.dialog', label: 'Diálogo', desc: 'Modal central ou lateral' },
      { slug: 'tooltip', key: 'menu.docs.items.tooltip', label: 'Dica', desc: 'Balão no hover e no foco' },
      { slug: 'popover', key: 'menu.docs.items.popover', label: 'Balão', desc: 'Conteúdo flutuante no clique' },
      { slug: 'loading', key: 'menu.docs.items.loading', label: 'Carregando', desc: 'Tela ou área ocupada' },
      { slug: 'spinner', key: 'menu.docs.items.spinner', label: 'Girador', desc: 'Indicador de atividade' },
      { slug: 'skeleton', key: 'menu.docs.items.skeleton', label: 'Skeleton', desc: 'Silhueta do conteúdo' },
      { slug: 'progress', key: 'menu.docs.items.progress', label: 'Progresso', desc: 'Barra de andamento' },
      { slug: 'empty-state', key: 'menu.docs.items.emptyState', label: 'Vazio', desc: 'Nada para mostrar' },
    ],
  },
  {
    key: 'menu.docs.categories.navigation',
    label: 'Navegação e layout',
    icon: 'layout-grid',
    items: [
      { slug: 'app-shell', key: 'menu.docs.items.appShell', label: 'Estrutura', desc: 'Sidebar, topo e conteúdo do sistema' },
      { slug: 'context-switcher', key: 'menu.docs.items.contextSwitcher', label: 'Seletor de contexto', desc: 'Pessoal × empresa, filial, escola' },
      { slug: 'page-header', key: 'menu.docs.items.pageHeader', label: 'Cabeçalho de página', desc: 'Título, trilha e ações' },
      { slug: 'breadcrumb', key: 'menu.docs.items.breadcrumb', label: 'Trilha', desc: 'Caminho de navegação' },
      { slug: 'tabs', key: 'menu.docs.items.tabs', label: 'Abas', desc: 'Painéis alternados' },
      { slug: 'accordion', key: 'menu.docs.items.accordion', label: 'Acordeão', desc: 'Seções que abrem e fecham' },
      { slug: 'collapsible', key: 'menu.docs.items.collapsible', label: 'Recolhível', desc: 'Animação de abrir e fechar' },
      { slug: 'command-search', key: 'menu.docs.items.commandSearch', label: 'Busca global', desc: 'Busca do topo com Ctrl K' },
      { slug: 'card', key: 'menu.docs.items.card', label: 'Card', desc: 'Caixa de conteúdo' },
      { slug: 'image', key: 'menu.docs.items.image', label: 'Imagem e figura', desc: 'Imagem responsiva com legenda' },
      { slug: 'carousel', key: 'menu.docs.items.carousel', label: 'Carrossel', desc: 'Slides com imagens' },
      { slug: 'video-player', key: 'menu.docs.items.videoPlayer', label: 'Player de vídeo', desc: 'Aulas com velocidade e legendas' },
      { slug: 'drag-board', key: 'menu.docs.items.dragBoard', label: 'Quadro arrastável', desc: 'Colunas e itens que se arrastam' },
      { slug: 'kanban', key: 'menu.docs.items.kanban', label: 'Kanban', desc: 'Quadro com colunas, cartões e limites' },
      { slug: 'task-list', key: 'menu.docs.items.taskList', label: 'Lista de tarefas', desc: 'Concluir, prazo, prioridade e reordenar' },
      { slug: 'welcome', key: 'menu.docs.items.welcome', label: 'Boas-vindas', desc: 'Saudação do painel' },
    ],
  },
  {
    key: 'menu.docs.categories.screens',
    label: 'Telas e conversa',
    icon: 'app-window',
    items: [
      { slug: 'login-screen', key: 'menu.docs.items.loginScreen', label: 'Tela de login', desc: 'Login com dois fatores' },
      { slug: 'error-screen', key: 'menu.docs.items.errorScreen', label: 'Tela de erro', desc: '401, 404, 500' },
      { slug: 'chat', key: 'menu.docs.items.chat', label: 'Conversa', desc: 'Chat: mensagens e campo' },
      { slug: 'site', key: 'menu.docs.items.site', label: 'Site público', desc: 'Moldura e seções de site' },
      { slug: 'language', key: 'menu.docs.items.language', label: 'Idioma', desc: 'pt-BR, inglês e espanhol; seletor na topbar' },
    ],
  },
];

export const componentRoute = (slug: string) => `/docs/components/${slug}`;

/** "Documentation" section of the demo menu. */
export const NAV_DOCS: DemoNavSection = {
  key: 'menu.sections.documentation',
  label: 'Documentação',
  items: [
    ...GUIDES,
    {
      key: 'menu.docs.components',
      label: 'Componentes',
      icon: 'layers',
      childList: [
        { key: 'menu.docs.all', label: 'Todos', route: '/docs/components' },
        ...CATEGORIES.map(
          (c): ItemNavDemo => ({
            key: c.key,
            label: c.label,
            childList: c.items.map((i) => ({ key: i.key, label: i.label, route: componentRoute(i.slug) })),
          }),
        ),
      ],
    },
  ],
};
