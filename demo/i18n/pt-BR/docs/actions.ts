export const actionsDocs = {
  button: {
    title: 'Botão',
    texts: {
      summary: 'Dispara uma ação. Tem oito cores, seis aparências, três tamanhos, ícone, estado de carregando e modo alternância.',
      useSingleSolidPrimary: 'Use uma única ação `primary` sólida por área da tela; as demais em `outline`, `soft` ou `text`.',
      iconOnlyButtonNeeds: 'Botão só com ícone precisa de `aria-label` (o nome que o leitor de tela anuncia) e de `tooltip` (o balão para quem enxerga).',
      defaultTypeButtonInside: 'O padrão é `type="button"`: dentro de um formulário, passe `type="submit"` no botão que envia.',
      loadingButtonStaysFocusable: 'Com `loading`, o botão continua focável e recusa o clique (`aria-busy`), em vez de sumir do foco como no `disabled`.',
      standardizeSeveralButtonsOnce: 'Para padronizar vários botões de uma vez (cor, tamanho), use o `ButtonGroup`.',
      severityPropPicksColor: 'A prop `severity` escolhe a cor. O padrão é `primary`, o azul de ação.',
      appearancePropChangesVisual: 'A prop `appearance` muda o peso visual sem trocar a cor.',
      anyLucideIconName: 'Qualquer ícone do Lucide pelo nome. `highlightedIcon` coloca o ícone num segmento mais escuro.',
      description: 'Cores, aparências, ícone e carregando',
    },
    sections: {
      basic: 'Básico',
      colors: 'Cores',
      appearances: 'Aparências',
      sizesShape: 'Tamanhos e formato',
      icon: 'Com ícone',
      loadingDisabledToggle: 'Carregando, desabilitado e alternância',
    },
  },
  buttonGroup: {
    title: 'Grupo de botões',
    texts: {
      summary: 'Botões colados num bloco (ButtonGroup), alinhados numa barra (ButtonToolbar) ou funcionando como seletor (ToggleGroup).',
      alwaysPassLabelBecomes: 'Sempre passe `label`: vira o nome do grupo para leitor de tela (`role="group"`).',
      togglegroupTakesOptionsValue: '`ToggleGroup` recebe `options`, `value` e `onChange`; com `multiple`, o valor é uma lista. Cada botão marca `aria-pressed`.',
      pickOptionFormChoicegroup: 'Para escolher uma opção num formulário, a `ChoiceGroup` tem rótulo, erro e validação de campo.',
      buttonsInsideInheritSeverity: 'Os botões de dentro herdam `severity`, `appearance`, `format` e `size`, e cada um pode sobrescrever.',
      description: 'Botões colados, barra e alternância',
    },
    sections: { group: 'Grupo', toggle: 'Alternância', buttonBar: 'Barra de botões' },
  },
  dropdownMenu: {
    title: 'Menu suspenso',
    texts: {
      summary: 'Um botão que abre uma lista de ações. Aceita títulos, divisores, atalhos, links e o modo dividido.',
      opensClickEnterDown: 'Abre com clique, Enter ou seta para baixo; as setas percorrem os itens e Esc fecha devolvendo o foco ao botão.',
      itemHrefBecomesLink: 'Item com `href` vira link. `type: \'titulo\'` e `type: \'divisor\'` organizam listas longas.',
      customTriggerAvatarCard: 'Para um gatilho próprio (avatar, card), use a prop `trigger`, que recebe as props de acessibilidade para espalhar no elemento.',
      description: 'Lista de ações num botão',
    },
    sections: { basic: 'Básico', splitButton: 'Botão dividido' },
  },
  rowAction: {
    title: 'Ação de linha',
    texts: {
      summary: 'Botão só com ícone para as ações de cada linha de uma tabela ou lista: visualizar, editar, excluir.',
      useInsideActionsProp: 'Use dentro da prop `actions` da `Table`, que reserva a última coluna para elas.',
      labelRequiredBecomesAccessible: 'O `label` é obrigatório: vira o nome acessível e a dica do botão.',
      keepSameOrderColors: 'Mantenha a mesma ordem e as mesmas cores em todas as telas (ver, editar, excluir).',
      description: 'Ícone de ação em tabelas',
    },
    sections: { basic: 'Básico' },
  },
  closeButton: {
    title: 'Botão fechar',
    texts: {
      summary: 'O × padrão de diálogos, cards, alertas e painéis, com nome acessível e área de toque adequada.',
      labelDefaultFecharBecomes: 'O `label` (padrão "Fechar") vira o `aria-label`; troque quando houver mais de um na tela ("Fechar aviso").',
      dialogCardAlertAlready: '`Dialog`, `Card` e `Alert` já trazem o próprio botão: use este só em componentes do app.',
      description: 'O × de cards e painéis',
    },
    sections: { variants: 'Variantes' },
  },
};
