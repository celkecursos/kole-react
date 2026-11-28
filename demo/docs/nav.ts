import type { ChaveMenu, ItemNavDemo, SecaoNavDemo } from '../i18n/menu';

// Data only: the visual test imports the menu in Node, without CSS or pages.
// `label` is the pt-BR text; `chave` points to the dictionary (demo/i18n).

export const GUIAS: ItemNavDemo[] = [
  { chave: 'menu.docs.guias.instalacao', route: '/docs/instalacao', label: 'Instalação', icon: 'download' },
  { chave: 'menu.docs.guias.tema', route: '/docs/tema', label: 'Tema e tokens', icon: 'palette' },
  { chave: 'menu.docs.guias.tailwind', route: '/docs/tailwind', label: 'Tailwind', icon: 'code' },
  { chave: 'menu.docs.guias.carregamento', route: '/docs/carregamento', label: 'Carregamento', icon: 'loader-circle' },
  { chave: 'menu.docs.guias.changelog', route: '/docs/changelog', label: 'Changelog', icon: 'history' },
];

export interface ComponenteDoc {
  /** End of the route: /docs/componentes/<slug>. */
  slug: string;
  /** Label key in the dictionary (`menu.docs.itens.<slug>`). */
  chave: ChaveMenu;
  label: string;
  /** One line for the component index. */
  desc: string;
}

/** Documentation catalog: category → components (the menu and the index follow this list). */
export const CATEGORIAS: { chave: ChaveMenu; label: string; icone: string; items: ComponenteDoc[] }[] = [
  {
    chave: 'menu.docs.categorias.acoes',
    label: 'Ações',
    icone: 'square-mouse-pointer',
    items: [
      { slug: 'botao', chave: 'menu.docs.itens.botao', label: 'Botão', desc: 'Cores, aparências, ícone e carregando' },
      { slug: 'grupo-botoes', chave: 'menu.docs.itens.grupoBotoes', label: 'Grupo de botões', desc: 'Botões colados, barra e alternância' },
      { slug: 'menu-suspenso', chave: 'menu.docs.itens.menuSuspenso', label: 'Menu suspenso', desc: 'Lista de ações num botão' },
      { slug: 'acao-linha', chave: 'menu.docs.itens.acaoLinha', label: 'Ação de linha', desc: 'Ícone de ação em tabelas' },
      { slug: 'botao-fechar', chave: 'menu.docs.itens.botaoFechar', label: 'Botão fechar', desc: 'O × de cards e painéis' },
    ],
  },
  {
    chave: 'menu.docs.categorias.formularios',
    label: 'Formulários',
    icone: 'pencil',
    items: [
      { slug: 'form', chave: 'menu.docs.itens.form', label: 'Formulário', desc: 'Página ou modal com seções e Salvar' },
      { slug: 'campo-texto', chave: 'menu.docs.itens.campoTexto', label: 'Campo de texto', desc: 'Rótulo, máscara, prefixo e validação' },
      { slug: 'campos-prontos', chave: 'menu.docs.itens.camposProntos', label: 'Campos prontos', desc: 'CPF, CNPJ, CEP, data, moeda, placa…' },
      { slug: 'campo-textarea', chave: 'menu.docs.itens.campoTextarea', label: 'Área de texto', desc: 'Texto longo com contador' },
      { slug: 'campo-senha', chave: 'menu.docs.itens.campoSenha', label: 'Senha', desc: 'Revelar e medidor de força' },
      { slug: 'campo-select', chave: 'menu.docs.itens.campoSelect', label: 'Seleção', desc: 'Uma ou várias opções, com busca' },
      { slug: 'campo-busca', chave: 'menu.docs.itens.campoBusca', label: 'Busca com sugestões', desc: 'Autocompletar vindo do servidor' },
      { slug: 'campo-uf', chave: 'menu.docs.itens.campoUf', label: 'UF, cidade e tipo de pessoa', desc: 'Campos de domínio prontos' },
      { slug: 'campo-marcacao', chave: 'menu.docs.itens.campoMarcacao', label: 'Caixa e chave', desc: 'Sim/não: checkbox ou switch' },
      { slug: 'escolha', chave: 'menu.docs.itens.escolha', label: 'Escolha', desc: 'Segmentado ou rádio' },
      { slug: 'arquivo', chave: 'menu.docs.itens.arquivo', label: 'Anexos e fotos', desc: 'Upload, visualizador e foto' },
      { slug: 'picklist', chave: 'menu.docs.itens.picklist', label: 'Picklist', desc: 'Mover itens entre duas listas' },
      { slug: 'avaliacao', chave: 'menu.docs.itens.avaliacao', label: 'Avaliação', desc: 'Estrelas ou corações' },
      { slug: 'filtros', chave: 'menu.docs.itens.filtros', label: 'Filtros', desc: 'Barra de filtros de listagem' },
    ],
  },
  {
    chave: 'menu.docs.categorias.dados',
    label: 'Dados',
    icone: 'table',
    items: [
      { slug: 'tabela', chave: 'menu.docs.itens.tabela', label: 'Tabela', desc: 'Ordenação, seleção, ações e estados' },
      { slug: 'lista-cards', chave: 'menu.docs.itens.listaCards', label: 'Lista de cards', desc: 'Listagem em grade de cards' },
      { slug: 'paginacao', chave: 'menu.docs.itens.paginacao', label: 'Paginação', desc: 'Páginas e itens por página' },
      { slug: 'lista', chave: 'menu.docs.itens.lista', label: 'Lista', desc: 'Itens com ícone, marcação e links' },
      { slug: 'detalhes', chave: 'menu.docs.itens.detalhes', label: 'Detalhes', desc: 'Pares rótulo e valor' },
      { slug: 'indicador', chave: 'menu.docs.itens.indicador', label: 'Indicador', desc: 'Número de painel com variação' },
      { slug: 'graficos', chave: 'menu.docs.itens.graficos', label: 'Gráficos', desc: 'Linha, barras, rosca, dispersão e mapa de calor' },
      { slug: 'valor', chave: 'menu.docs.itens.valor', label: 'Valor e dinheiro', desc: 'Moeda com sinal, cor e ocultar valores' },
      { slug: 'navegador-periodo', chave: 'menu.docs.itens.navegadorPeriodo', label: 'Navegador de período', desc: 'Mês a mês, atalhos e intervalo' },
      { slug: 'calendario', chave: 'menu.docs.itens.calendario', label: 'Calendário', desc: 'Agenda em mês, semana, dia e lista' },
      { slug: 'status', chave: 'menu.docs.itens.status', label: 'Status', desc: 'Situação de um registro' },
      { slug: 'badge', chave: 'menu.docs.itens.badge', label: 'Badge', desc: 'Etiqueta e contagem' },
      { slug: 'chip', chave: 'menu.docs.itens.chip', label: 'Chip', desc: 'Filtro aplicado removível' },
      { slug: 'avatar', chave: 'menu.docs.itens.avatar', label: 'Avatar', desc: 'Foto ou iniciais' },
      { slug: 'placa', chave: 'menu.docs.itens.placa', label: 'Placa', desc: 'Placa de veículo Mercosul' },
      { slug: 'citacao', chave: 'menu.docs.itens.citacao', label: 'Citação', desc: 'Trecho destacado com autor' },
      { slug: 'referencias', chave: 'menu.docs.itens.referencias', label: 'Referências', desc: 'Fontes de uma resposta' },
    ],
  },
  {
    chave: 'menu.docs.categorias.feedback',
    label: 'Feedback',
    icone: 'bell',
    items: [
      { slug: 'alerta', chave: 'menu.docs.itens.alerta', label: 'Alerta', desc: 'Mensagem fixa na página' },
      { slug: 'toast', chave: 'menu.docs.itens.toast', label: 'Toast', desc: 'Aviso passageiro' },
      { slug: 'confirmacao', chave: 'menu.docs.itens.confirmacao', label: 'Confirmação', desc: 'Tem certeza? e remoção' },
      { slug: 'dialogo', chave: 'menu.docs.itens.dialogo', label: 'Diálogo', desc: 'Modal central ou lateral' },
      { slug: 'dica', chave: 'menu.docs.itens.dica', label: 'Dica', desc: 'Balão no hover e no foco' },
      { slug: 'balao', chave: 'menu.docs.itens.balao', label: 'Balão', desc: 'Conteúdo flutuante no clique' },
      { slug: 'carregando', chave: 'menu.docs.itens.carregando', label: 'Carregando', desc: 'Tela ou área ocupada' },
      { slug: 'girador', chave: 'menu.docs.itens.girador', label: 'Girador', desc: 'Indicador de atividade' },
      { slug: 'skeleton', chave: 'menu.docs.itens.skeleton', label: 'Skeleton', desc: 'Silhueta do conteúdo' },
      { slug: 'progresso', chave: 'menu.docs.itens.progresso', label: 'Progresso', desc: 'Barra de andamento' },
      { slug: 'vazio', chave: 'menu.docs.itens.vazio', label: 'Vazio', desc: 'Nada para mostrar' },
    ],
  },
  {
    chave: 'menu.docs.categorias.navegacao',
    label: 'Navegação e layout',
    icone: 'layout-grid',
    items: [
      { slug: 'estrutura', chave: 'menu.docs.itens.estrutura', label: 'Estrutura', desc: 'Sidebar, topo e conteúdo do sistema' },
      { slug: 'seletor-contexto', chave: 'menu.docs.itens.seletorContexto', label: 'Seletor de contexto', desc: 'Pessoal × empresa, filial, escola' },
      { slug: 'cabecalho-pagina', chave: 'menu.docs.itens.cabecalhoPagina', label: 'Cabeçalho de página', desc: 'Título, trilha e ações' },
      { slug: 'trilha', chave: 'menu.docs.itens.trilha', label: 'Trilha', desc: 'Caminho de navegação' },
      { slug: 'abas', chave: 'menu.docs.itens.abas', label: 'Abas', desc: 'Painéis alternados' },
      { slug: 'acordeao', chave: 'menu.docs.itens.acordeao', label: 'Acordeão', desc: 'Seções que abrem e fecham' },
      { slug: 'recolhivel', chave: 'menu.docs.itens.recolhivel', label: 'Recolhível', desc: 'Animação de abrir e fechar' },
      { slug: 'busca', chave: 'menu.docs.itens.busca', label: 'Busca global', desc: 'Busca do topo com Ctrl K' },
      { slug: 'card', chave: 'menu.docs.itens.card', label: 'Card', desc: 'Caixa de conteúdo' },
      { slug: 'imagem', chave: 'menu.docs.itens.imagem', label: 'Imagem e figura', desc: 'Imagem responsiva com legenda' },
      { slug: 'carrossel', chave: 'menu.docs.itens.carrossel', label: 'Carrossel', desc: 'Slides com imagens' },
      { slug: 'quadro-arrastavel', chave: 'menu.docs.itens.quadroArrastavel', label: 'Quadro arrastável', desc: 'Colunas e itens que se arrastam' },
      { slug: 'kanban', chave: 'menu.docs.itens.kanban', label: 'Kanban', desc: 'Quadro com colunas, cartões e limites' },
      { slug: 'lista-tarefas', chave: 'menu.docs.itens.listaTarefas', label: 'Lista de tarefas', desc: 'Concluir, prazo, prioridade e reordenar' },
      { slug: 'boas-vindas', chave: 'menu.docs.itens.boasVindas', label: 'Boas-vindas', desc: 'Saudação do painel' },
    ],
  },
  {
    chave: 'menu.docs.categorias.telas',
    label: 'Telas e conversa',
    icone: 'app-window',
    items: [
      { slug: 'tela-login', chave: 'menu.docs.itens.telaLogin', label: 'Tela de login', desc: 'Login com dois fatores' },
      { slug: 'tela-erro', chave: 'menu.docs.itens.telaErro', label: 'Tela de erro', desc: '401, 404, 500' },
      { slug: 'conversa', chave: 'menu.docs.itens.conversa', label: 'Conversa', desc: 'Chat: mensagens e campo' },
      { slug: 'site', chave: 'menu.docs.itens.site', label: 'Site público', desc: 'Moldura e seções de site' },
      { slug: 'idioma', chave: 'menu.docs.itens.idioma', label: 'Idioma', desc: 'pt-BR, inglês e espanhol; seletor na topbar' },
    ],
  },
];

export const rotaComponente = (slug: string) => `/docs/componentes/${slug}`;

/** "Documentation" section of the demo menu. */
export const NAV_DOCS: SecaoNavDemo = {
  chave: 'menu.secoes.documentacao',
  label: 'Documentação',
  items: [
    ...GUIAS,
    {
      chave: 'menu.docs.componentes',
      label: 'Componentes',
      icon: 'layers',
      filhos: [
        { chave: 'menu.docs.todos', label: 'Todos', route: '/docs/componentes' },
        ...CATEGORIAS.map(
          (c): ItemNavDemo => ({
            chave: c.chave,
            label: c.label,
            filhos: c.items.map((i) => ({ chave: i.chave, label: i.label, route: rotaComponente(i.slug) })),
          }),
        ),
      ],
    },
  ],
};
