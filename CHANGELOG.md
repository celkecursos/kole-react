# Changelog

## 1.4.0

- `ArticleContent`: as tabelas do texto (HTML de um editor) ganham estilo
  próprio: linha de cabeçalho nas cores `--thead-*`, linha entre as linhas, e
  uma tabela larga rola de lado em vez de alargar a coluna.
- `ContentCard` no formato `row` aceita `media`: uma foto 16:9 numa primeira
  coluna, à esquerda do texto (em cima, no celular), com o `aside` ainda à
  direita.
- Ícones `book-open` e `newspaper`.
- `Form`: no celular, o menu lateral (`menu`) ocupa a largura toda, em vez de
  ficar estreito do tamanho do texto.
- `Tooltip`: perto da borda da tela, a dica não quebra mais palavra por palavra:
  usa a largura do texto (até 18rem) e desliza para dentro da tela, com a seta
  ainda apontando para o alvo.
- `FilterBar`: no celular, cada campo ocupa a linha inteira.

## 1.3.2

- `SectionHeader` com `action`: a ação encolhe até a largura disponível. Num
  celular, um `SearchInput` na ação (o campo + o botão Buscar) passava da
  borda da tela.

## 1.3.1

- `CodeBlock` dentro de uma `Message`: o código volta ao tamanho do bloco. Na
  1.3.0 a regra `.kl-message-content code` (0,92em) passou a valer sobre a do
  `CodeBlock` por causa da ordem do CSS no build; agora a regra do `CodeBlock`
  é mais específica e não depende da ordem.

## 1.3.0

- Cores do realce de sintaxe: tokens `--code-*` (claro e escuro, 4,5:1 ou
  mais sobre `--code-bg`) para as classes `.token.*` (os nomes que o Prism
  escreve), no `CodeBlock` e no código do `ArticleContent`. O kole continua
  sem colorizador: `setCodeHighlighter(fn)` registra o da aplicação (ele recebe
  cada `<code>`; registrado depois, colore os blocos que já estão na tela). Sem
  registro, o kole usa o `window.Prism.highlightElement` se o Prism estiver na
  página.
- `ArticleContent`: prop `html` para o texto salvo por um editor (já
  sanitizado pela aplicação). Cada `pre > code` do texto, em `html` ou em JSX,
  ganha o layout do `CodeBlock` (linguagem pela classe `language-*`, botão
  Copiar, rolagem); `codeBlocks={false}` desliga. Uma linha de código longa não
  alarga mais a página (o artigo encolhe com a coluna), e o `code` no meio de
  um parágrafo tem estilo próprio.
- `CodeBlock` na impressão: sem o botão Copiar, e as linhas longas quebram.
- Demo: página Bloco de código (Componentes).

## 1.2.0

- `PageHeader`: `onBack` mostra o botão redondo de voltar (seta) antes do
  ícone, como no `Form` e nas `Tabs`. O estilo do `.kl-back` passou para o
  CSS do `PageHeader`.
- `AppShell`: nome e e-mail longos no perfil da barra superior e no
  cabeçalho do menu da conta terminam em reticências (o texto inteiro fica no
  `title`); o botão do perfil tem no máximo 17rem e o menu da conta, 22rem.
  O avatar e a seta não encolhem.

## 1.1.0

Componentes para plataformas de cursos e a solução CLMS na demo.

- `AppShell` com `footer`: a página de formulário (`Form`) e as `Tabs` de
  página não rolam mais a altura do rodapé quando o conteúdo é curto. O shell
  mede o rodapé em `--footer-h` e as páginas de altura inteira o descontam.
- `VideoPlayer`: player de vídeo HTML5 com controles próprios (play, tempo,
  volume, velocidade, legendas, picture-in-picture e tela cheia), atalhos de
  teclado, retomada de onde parou e `formatVideoTime` exportado. As legendas
  sobem acima da barra de controles. Modo Vimeo (`provider="vimeo"`, ou um
  `src` do vimeo.com): o player do Vimeo no mesmo quadro, com `onEnded`,
  `onProgress`, `resumeKey` e `startAt` pelas mensagens do player (sem o SDK);
  `vimeoPlayerUrl` exportado. Cada aula escolhe se o vídeo vem do S3 ou do
  Vimeo.
- `CourseCard`: card de curso com imagem, progresso, selo e ação.
- `LessonList`: módulos e aulas com duração, aula atual, assistidas e
  progresso por módulo; `action` põe um botão próprio no fim da linha da aula
  (ex.: zerar as visualizações), só com ícone e dica.
- `QaList`: perguntas e respostas (fórum de turma) com autor, data relativa,
  anexos e resposta do instrutor em destaque; `answerAccept` permite anexar
  um arquivo à resposta (o `onAnswer` recebe o arquivo).
- `PasswordField`: `requirements` mostra a lista das regras da `policy`
  embaixo do campo, cada item acende conforme a pessoa digita. A
  `PasswordPolicy` ganha `max` (tamanho máximo) e `symbols` (os símbolos que o
  servidor aceita; com eles entra o item "Apenas alfabeto latino" e a
  validação recusa outros caracteres). `passwordRequirements` exportado.
- `VideoPlayer`: `resumeAt` (segundos) retoma de uma posição guardada pela
  aplicação (ex.: por aluno e aula no banco); vale mais que o `resumeKey` do
  navegador. "Do início" chama `onProgress(0, …)`, para a aplicação zerar a
  posição.
- `LoginScreen`: `beforeSubmit` põe conteúdo dentro do formulário, logo antes
  do botão Entrar (ex.: um captcha que só aparece depois de tentativas
  falhas). `codeActions` põe links abaixo do código no diálogo de verificação
  em duas etapas (ex.: "Usar um código de recuperação"), e `trustDeviceHint`
  troca a dica de "Confiar neste dispositivo" (ex.: "por 30 dias").
- `PermissionMatrix`: matriz de papéis × permissões, agrupada, com papel
  travado, marcar o grupo inteiro e `onChange` que informa o que mudou.
- `LoginScreen`:
  - `defaultUser` e `defaultPassword` deixam o formulário preenchido (contas
    de demonstração e homologação);
  - `children` troca o formulário de entrada por outro no mesmo quadro
    (cadastro, esqueci a senha, nova senha), e `onLogin` passa a ser opcional
    quando o formulário vem por `children`.
- Ícones novos: `archive`, `archive-restore`, `volume-x`, `captions`,
  `picture-in-picture-2` e `rotate-ccw`.
- Demo:
  - Soluções > CLMS: Área do aluno (meus cursos, aulas, aula com a barra
    acima do vídeo, materiais (código-fonte e links) e lista de aulas que se
    oculta, fórum, certificados, termos e
    perfil), Administrativo (dashboard, usuários com
    filtros e PDF/CSV, detalhe, cadastro, papéis, permissões e curso com
    módulos), E-mail (máquinas, sequência, contatos, tags, ações
    automatizadas e servidores), Importação (etapas com andamento) e Vídeos
    (análise, download do Vimeo e upload para o S3), com o seletor de sistema
    no topo;
  - Site: as páginas ficam em grupos (Site modelo, Blog, Cursos, Legais,
    Login e Error), com as telas de cadastro, esqueci a senha e nova senha;
  - Site > Cursos: "Curso em HTML", com e sem contador — a página de vendas
    quando cada curso tem o próprio HTML (como no site atual). O CSS usa as
    mesmas classes desse HTML (`course-wrapper`, `course-content-item`,
    `accordion-button`…), então o conteúdo já cadastrado ganha o visual novo
    sem ser reescrito; contador e perguntas frequentes sem `onclick`;
  - o login da demo usa e-mail e já vem preenchido.

## 1.0.2

- `Money`: os valores com `type="income"`/`"expense"` (ou `colorize`) voltam
  a sair em verde e vermelho. A 1.0.0 gerava as classes `kl-money--entrada` e
  `kl-money--saida`, que o CSS não tem (o CSS usa `kl-money--income` e
  `kl-money--expense`).
- `CurrencyField`: prop `currency` (código ISO 4217, padrão `BRL`) para
  dólar, euro e outras moedas. O símbolo segue o idioma (`US$` em pt-BR, `$` em en).
- `SelectField`: `withSearch="panel"` põe a busca no topo da lista aberta,
  com o trecho encontrado sublinhado (`withSearch` continua aceitando `true`).
- `Heatmap`: o texto da célula sem dado segue o idioma.
- Documentação: exemplo de real, dólar e euro na página do `Money`.

## 1.0.1

Correções da 1.0.0 e a tabela do `kole-migrate` com os nomes do
`kole-laravel` 1.0.

- `CheckboxField`: a classe da aparência `switch` é `kl-check--switch` (a
  1.0.0 saiu com `kl-check--key`, e a tabela trocava `chave` por `key`).
  `aparencia="chave"` migra para `appearance="switch"`.
- `Form`: a variável CSS do número de colunas é `--kl-columns` (tinha ficado
  `--kl-colunas`).
- `kole-migrate` em views Blade, para apps com o `kole-laravel`:
  - a tabela traz os componentes, as props e os slots que só existem no
    Laravel (`pagina` → `page`, `tabela-ordenar` → `table-sort`,
    `metodo` → `method`, `voltar` → `back`, `<x-slot:acoes>` →
    `<x-slot:actions>`…), os atributos `data-lp-*` → `data-kl-*` e as
    classes só do Blade (`lp-so-movel` → `kl-mobile-only`, `lp-colunas-N`
    → `kl-columns-N`…);
  - troca os valores e as chaves de array em props ligadas
    (`:severidade="$ativo ? 'ok' : 'neutra'"`,
    `:ambiente="['rotulo' => 'Homologação']"`), as classes de estado dentro
    de um componente do kole (`is-destaque` → `is-featured`) e o
    `</x-slot:…>` de fechamento;
  - lê atributos com `>` dentro das aspas (`:itens="['a' => 1]"`);
  - não acusa mais os componentes que não mudam de nome (`avatar`, `card`,
    `badge`, `status`, `form`, `toasts`) nem avisa que não achou o
    `@celke/kole-react` em app que só tem Blade;
  - classes do kole dentro de expressões regulares também são trocadas.
- Os guias de migração explicam como migrar um app com Inertia e Blade junto
  com o `kole-laravel` 1.0.

## 1.0.0

A API passa para o inglês: componentes, props, valores de prop, classes CSS,
tokens, arquivos, as chaves dos textos e a chave salva no navegador. O
comportamento não muda, e o visual só muda no cabeçalho das páginas de
formulário (veja abaixo). Os textos que a biblioteca mostra continuam nos três
idiomas, e o padrão segue `en`.

**Como migrar:** com o app funcionando na 0.7, numa branch limpa, rode na raiz
do app (ele lê os tipos da 0.7 para saber o que é do kole):

```sh
npx -p @celke/kole-react@1 kole-migrate                 # simulação: lista o que mudaria
npx -p @celke/kole-react@1 kole-migrate --write         # aplica
npm install @celke/kole-react@1                         # só depois
npx kole-migrate --types --write                        # segunda passada, com a 1.0
```

Depois, corrija o que o script listar em "To check by hand" e rode o typecheck
e o build: o TypeScript aponta o que o script não enxerga. Opções:
`--report arquivo.json` (relatório), `--table` (outra tabela), `--quiet`.
Guia completo, com o que conferir à mão e um prompt para assistente de IA:
[MIGRACAO-1.0.md](MIGRACAO-1.0.md).

**App que também usa o `kole-laravel`** (Inertia + Blade): espere a versão do
`kole-laravel` com a mesma renomeação. Ele continua com as classes `lp-` e a
chave `lp-preferencias`, e a 1.0 do kole-react troca as classes também nos
`.blade.php` e apaga a chave antiga: as telas Blade perderiam o estilo e o tema
escolhido.

Mudanças que podem alterar quem já usa a biblioteca:

- Nomes em inglês, pela tabela `migracao/1.0/migracao-1.0.json` (a mesma que o
  `kole-migrate` usa): 494 exports (`Botao` → `Button`, `Estrutura` →
  `AppShell`, `CampoTexto` → `TextField`, `ProvedorUi` → `UiProvider`,
  `useTextos` → `useMessages`, `formatarMoeda` → `formatCurrency`…), 511 props
  e campos (`rotulo` → `label`, `aoMudar` → `onChange`, `idiomaInicial` →
  `defaultLanguage`, `textos` → `messages`…) e 206 valores de prop
  (`severity="secundario"` → `"secondary"`, `tamanho="pequeno"` →
  `size="small"`…).
- CSS: o prefixo das classes passou de `lp-` para `kl-` (1.379 classes, com
  nomes em inglês: `lp-campo` → `kl-field`), os tokens viraram inglês
  (`--pri` → `--primary`, `--graf-1` → `--chart-1`, `--site-escuro-ink` →
  `--site-dark-ink`; 175 no total) e os atributos `data-*` também
  (`data-cor` → `data-color`, `data-estado` → `data-state`, com os valores em
  inglês). As classes de estado que o kole põe ao lado das dele também
  (`is-aberto` → `is-open`, `is-ativo` → `is-active`, `tem-icone` →
  `has-icon`; 72 no total). CSS do app que mira classes ou tokens do kole
  precisa da mesma troca (o `kole-migrate` faz em `.css`, `className`, `style`
  e seletores; classe de estado só quando está junto de uma classe do kole).
- O CSS do pacote é `@celke/kole-react/styles.css`. `estilos.css` continua
  como apelido na 1.x.
- Tema, densidade e idioma ficam em `kl-preferences` (era `lp-preferencias`),
  com os valores em inglês (`{ theme: 'dark', density: 'compact', language }`);
  a sidebar recolhida, em `kl-sidebar-expanded`. Ninguém perde a escolha: a
  1.0 converte `lp-preferencias` (e apaga a chave antiga) e lê
  `lp-sidebar-expandida` enquanto a nova não existe. O script do `<head>`
  precisa ser gerado de novo com `initialThemeScript()`.
- `TextField`, `TextareaField` e `CheckboxField`: `onChange` recebe o valor
  (era `aoMudar`) e o `onChange` nativo do elemento deixou de ser aceito. Com
  react-hook-form, use `Controller` em vez de `register`. `prefix`/`suffix`
  são do campo (o atributo nativo `prefix` saiu). `CheckboxField` usa
  `appearance="box" | "switch"`.
- `key` do React não é mais usado como nome de prop: `Table` usa `getRowKey`,
  `SearchField` e `CardList` usam `getKey`, e `AmountsProvider` usa
  `storageKey`.
- Período (`Period`): `{ type, from, until }` (era `{ tipo, de, ate }`).
- Tipos de campo (`FieldType`, `FIELD_TYPES`, `validate`): `phone`,
  `licensePlate`, `chassis`, `time`, `date`, `dateTime` (eram `telefone`,
  `placa`, `chassi`, `hora`, `data`, `dataHora`). `MASKS.telefone` →
  `MASKS.phone`, `MASKS.placa` → `MASKS.licensePlate`.
- Severidades (`SEVERITIES`, `severityColor`): `primary`, `success`,
  `warning`, `danger`, `info`, `neutral`. Separadores da trilha: `bar`,
  `double`, `arrow`, `tilde`, `dot`. Cores do `ContextSwitcher`: `primary`,
  `success`… e `chart-1` a `chart-6`.
- Arquivos e pastas de `src/` em inglês (`components/Button/Button.tsx`). Só
  afeta quem importava caminhos internos do pacote.
- Textos da biblioteca (`messages`, tipo `Messages`): seções e chaves em
  inglês (`tabela.rotulo` → `table.label`, `conversa.nova` → `chat.newChat`,
  `kanban.prioridadeBaixa` → `kanban.priorityLow`), e os marcadores dos textos
  também (`{nome}` → `{name}`, `{valor}` → `{value}`). Quem passa `messages` ao
  `PreferencesProvider` ou lê `useMessages()` precisa da troca; o
  `kole-migrate` faz pelo caminho de cada chave (a mesma chave da 0.7 pode
  mudar diferente conforme a seção) e troca os marcadores nos textos que o app
  passa.
- Retornos de hooks: `useHiddenAmounts()` devolve `{ hidden, toggle, set }`
  (era `{ ocultos, alternar, definir }`), `useFieldValidation()` devolve
  `onInteract`/`onLeave` (eram `aoInteragir`/`aoSair`) e `useAsyncSearch()`
  devolve `{ term, setTerm, results, loading }`. `periodLabel(p, { short })`
  (era `curto`).
- Nomes de parâmetros e de componentes internos também em inglês: o
  autocompletar do editor mostra `onChange?: (value: string) => void` e o React
  DevTools mostra `Button`, `TextField` (antes `valor`, `Botao`, `CampoTexto`).
- Cabeçalho das páginas de `Form` e de `Tabs` com `page`: o mesmo cartão do
  `PageHeader` das listagens (ícone em quadrado, título, trilha), em vez da faixa
  fixa no topo. O título virou `<h1>`. O cabeçalho rola junto com a página, e o
  menu lateral do formulário fica preso no topo.

O que o `kole-migrate` não resolve sozinho (confira à mão):

- `onChange` nativo junto com `aoMudar` num `CampoTexto`/`CampoTextarea`: depois
  da troca, os dois viram `onChange`. Fique com um só.
- Acessos por `dataset` (`el.dataset.cor`) e classes montadas em tempo de
  execução (`'lp-btn--' + cor`): o script avisa, mas o valor depende do app.
- Valores guardados em variável solta, sem tipo do kole: o typecheck da 1.0
  aponta.
- Marcadores (`{nome}`) em textos que não passam direto por `messages` (montados
  em outro lugar e repassados depois).

Novidades:

- `kole-migrate` no pacote (`bin`), com simulação, relatório em JSON e lista
  do que conferir à mão. A segunda passada (`--types`, com a 1.0 instalada)
  usa os erros do typecheck para trocar o que o app monta por conta própria e
  só depois passa ao kole: listas e objetos sem tipo, `.map`, leituras dessas
  chaves e os tipos próprios do app.
- Comentários e JSDoc do código em inglês. As tabelas de props da
  documentação leem o JSDoc em inglês e trazem pt-BR e espanhol
  (`demo/docs/props.pt-BR.json` e `props.es.json`, pelo texto em inglês;
  `props.en.json` saiu).
- Demo e documentação com nomes em inglês: rotas (`#/ui/botoes` →
  `#/ui/buttons`, `#/docs/componentes/botao` → `#/docs/components/button`),
  pastas e arquivos (`demo/pages`, `demo/docs/examples`), chaves dos
  dicionários da demo e scripts. Comandos: `npm run docs:check` (era
  `docs:conferir`), `npm run visual:reference` (era `visual:referencia`) e
  `npm run test:migrate` (era `test:migrar`). Os textos dos exemplos seguem em
  português.
- Demo: corrigidas colunas vazias nas tabelas dos exemplos e o agrupamento por
  data da lista de conversas do assistente.

## 0.7.0

Mudanças que podem alterar quem já usa a biblioteca:

- O idioma padrão passou de `pt-BR` para `en`. Sem escolha salva e sem
  `idiomaInicial`, os textos da biblioteca saem em inglês (rótulos, listas
  vazias, validações, datas e números). **Para continuar em português, passe
  `idiomaInicial="pt-BR"` ao `ProvedorUi` (ou `ProvedorPreferencias`)** e, se
  usar o script do `<head>`, a `scriptTemaInicial({ idiomaInicial: 'pt-BR' })`.
  Quem já escolheu um idioma no seletor continua nele.
- Os utilitários chamados sem `idioma` (`formatarMoeda`, `formatarNumero`,
  `formatarPercentual`, `rotuloPeriodo`, `dataCurta`, `tempoRelativo`,
  `situacaoPrazo`, `validar`, `validarTelefone`, `validarSenha`,
  `saudacaoPorHora`, `listaPorExtenso`, `tituloDeEntidade` e `textosDe`)
  passam a usar o idioma ativo do app: o do provedor e, fora dele, `en`. Com
  `idiomaInicial="pt-BR"`, continuam em português. A moeda não muda:
  `formatarMoeda` continua em real (BRL) até o app passar `moeda`. Chamadas
  no nível do módulo (fora de componente, antes de o provedor montar) saem
  em `en`: passe o `idioma` ou faça a chamada dentro do componente.
- Componentes fora do provedor saem em inglês, e um idioma acrescentado por
  `textos` usa o inglês no que faltar (antes, o português).

Novidades:

- `IDIOMA_INICIAL` (`'en'`) e `idiomaAtivo()` (o idioma do provedor, que os
  utilitários usam como padrão) exportados.
- Demo: abre em inglês (`lang="en"`); o seletor da topbar troca para português
  ou espanhol. Datas e valores das páginas seguem o idioma (`R$1,234.50` em
  inglês), com a moeda em real.
- Teste visual: as telas da demo saem em inglês, e o projeto `en` virou
  `pt-BR`, com as telas de texto da biblioteca em português.

## 0.6.0

Novidades:

- Multi-idioma: os textos da própria biblioteca (rótulos padrão, listas vazias,
  `aria-label`s, validações, anúncios de arraste, datas e números) em
  português do Brasil, inglês ou espanhol. O padrão continua `pt-BR` e nada
  muda sem ação do sistema: o idioma do navegador não é consultado.
- `ProvedorPreferencias` (e `ProvedorUi`): `idioma` e `definirIdioma` no
  contexto; props `idiomaInicial`, `aoMudarIdioma` (ao montar e a cada troca,
  para sincronizar o i18n do sistema) e `textos` (troca textos ou acrescenta um
  idioma). A escolha fica em `lp-preferencias`, junto com tema e densidade, e
  atualiza o `<html lang>`.
- `scriptTemaInicial({ idiomaInicial })` também define o `lang` antes da
  primeira pintura (só com idioma salvo ou `idiomaInicial`).
- `Estrutura`: prop `idiomas` liga o seletor de idioma na topbar, ao lado do
  tema (sem a prop, nada aparece). `SeletorIdioma` avulso (aparência `icone` ou
  `botao`, para a tela de login) e `Bandeira` (Brasil, EUA e Espanha em SVG
  próprio).
- Dicionários exportados (`textosPtBR`, `textosEn`, `textosEs`, tipo `Textos`,
  organizados por componente), `useTextos`, `useIdioma`, `textosDe`,
  `interpolar`, `pluralizar` (`Intl.PluralRules`) e formatadores com cache por
  idioma (`formatoNumero`, `formatoData`, `formatoLista`, `diasDaSemana`,
  `mesesDoAno`).
- Utilitários com idioma opcional (padrão `pt-BR`, assinatura antiga mantida):
  `formatarNumero`, `formatarMoeda`, `formatarPercentual`, `rotuloPeriodo`,
  `dataCurta`, `tempoRelativo`, `situacaoPrazo`, `validar`, `validarTelefone`,
  `validarSenha`, `saudacaoPorHora`, `listaPorExtenso` e `tituloDeEntidade`.
  Regras brasileiras (máscaras, CPF, CNPJ, CEP, telefone, UFs, valores por
  extenso) não mudam; a moeda continua vindo de `moeda`.
- Demo: seletor de idioma na topbar e página Idioma na documentação (como ligar,
  o que muda, sincronização com react-i18next e com Laravel `users.locale`).
- Demo: menu, títulos, legendas e cards em pt-BR, inglês e espanhol. Dicionário
  próprio da demo em `demo/i18n` (pt-BR é a fonte; `en` e `es` parciais, com
  o que faltar em português), hook `useT()` sobre o `useIdioma()` e o
  `interpolar`/`pluralizar` da biblioteca, e teste de tipos que acusa chave
  usada sem texto em pt-BR. Trocar o idioma traduz o menu, a trilha, a busca
  Ctrl K, os títulos das páginas e da documentação, as legendas de `FormSecao`
  e os títulos de `Card`, sem recarregar; o português não muda.
- Demo: textos corridos em inglês e espanhol, página por página: blocos de
  exemplo, parágrafos, rótulos, mensagens e toasts das telas da demo, do site
  público e das telas de erro, e os textos da documentação (resumos, notas,
  descrições dos exemplos e o cabeçalho da tabela de props). O dicionário fica
  dividido por área (`demo/i18n/<idioma>/menu`, `paginas/<grupo>`,
  `docs/<categoria>`), e os parágrafos com destaque usam `rico()` (crases e
  `<strong>`/`<em>`/`<code>` na própria string). Fica em português o código
  dos exemplos.
- Demo: os textos de interface guardados em listas e constantes das páginas
  (opções, colunas de tabela, nomes de cores e posições, cards, FAQ, planos e
  posts do site, tabelas do guia de Tema e de Carregamento) também saem no
  idioma escolhido: cada constante virou uma função que recebe o `t`. Datas
  relativas, porcentagens, valores e saudações da demo passam o idioma aos
  utilitários da biblioteca (`tempoRelativo`, `formatarMoeda`,
  `formatarPercentual`, `rotuloPeriodo`…).
- Demo: os dados de exemplo também saem no idioma escolhido (produtos,
  categorias, formas de pagamento, tarefas e quadros, agenda do calendário,
  lançamentos das finanças, respostas do assistente e do chat, textos de cards
  e listas). A tradução sai de uma tabela pelo próprio texto em pt-BR
  (`demo/i18n/<idioma>/conteudo.ts`), com o `tc()` do `useT()` na hora de
  mostrar: os dados continuam em pt-BR e com os mesmos tipos. Nomes de pessoas,
  empresas, cidades e estados ficam como estão.
- Demo: o CHANGELOG também em inglês e espanhol (`CHANGELOG.en.md` e
  `CHANGELOG.es.md`); a página Changelog mostra o do idioma escolhido.
- Documentação: as descrições das props (JSDoc) em inglês e espanhol, em
  `demo/docs/props.en.json` e `props.es.json`, com o texto pt-BR do JSDoc como
  chave. `npm run docs:conferir` falha se uma descrição ficar sem tradução ou
  se sobrar tradução de texto que saiu do JSDoc (`npm run docs:props` limpa as
  que sobram); sem tradução, a descrição aparece em pt-BR. A conferência deixa
  de acusar o `props.gerado.json` como desatualizado só por fim de linha CRLF.
- Teste visual: projeto `en` com as telas de texto da biblioteca (tabela vazia,
  paginação, calendário e o seletor aberto) e com a moldura traduzida da demo
  (documentação, formulário e cards); nas referências antigas, o seletor fica
  escondido.

- Finanças: `Valor` (dinheiro com sinal e cor de entrada e saída, tamanhos,
  riscado, compacto), `ProvedorValores` e `BotaoOcultarValores` (o "ocultar
  valores", lembrado no navegador com `chave`) e `useValoresOcultos`.
- `formatarMoeda` (sinal de menos tipográfico, `sinal`, `compacto`, `moeda`,
  sem `−0,00`), `formatarPercentual`, `variacaoPercentual`,
  `dividirEmParcelas` (centavos exatos) e `somarMoeda` (soma em centavos).
- `GraficoRosca`: participação de cada parte, com a fatia ativa no meio do anel,
  legenda com valor e porcentagem (esconde fatias), `maxFatias` ("Outros"),
  `aoEscolher` no clique ou Enter, teclado, "Ver dados" e entrada animada.
- `NavegadorPeriodo`: "‹ Novembro de 2026 ›" com atalhos (este mês, mês
  passado, trimestre, ano) e intervalo livre; utilitários `periodoDe`,
  `moverPeriodo`, `noPeriodo`, `rotuloPeriodo`, `mesesDoPeriodo` e `dataIso`.
- `SeletorContexto`: troca pessoal × empresa, filial ou escola; nova prop
  `contexto` na `Estrutura`, à esquerda do topo e visível também no celular.
- Ícones `arrow-left-right`, `banknote`, `calendar-range`, `chart-pie`,
  `landmark`, `piggy-bank`, `receipt`, `repeat`, `target`, `trending-down` e
  `trending-up`.
- Demo: seção Soluções › Finanças, para finanças pessoais e da empresa (o
  seletor do topo troca entre as duas): visão geral, lançamentos (filtros,
  seleção em massa, parcelado e repetição mensal), contas e cartões (fatura e
  limite), contas a pagar e receber, orçamento por categoria, metas, fluxo de
  caixa projetado e relatórios (DRE na empresa, com exportação CSV).
  Documentação: páginas Valor e dinheiro, Navegador de período e Seletor de
  contexto; rosca na página de Gráficos.

- `Kanban`: quadro com colunas (cor, contagem, `limite` de cartões, menu de
  renomear, recolher e excluir, `acoesColuna`), cartões que se arrastam entre
  colunas, "Adicionar cartão" na coluna, "Adicionar coluna", colunas
  arrastáveis (`aoSoltarColuna`), `filtro` com contagem "2 de 5", `altura` fixa
  com rolagem por coluna e tela vazia.
- `CartaoKanban`: capa, etiquetas, título, descrição, prioridade, vencimento,
  progresso das subtarefas, anexos, comentários, responsáveis e o espaço livre
  `extra` (ex.: valor e empresa num funil de vendas); com `aoAbrir`, o cartão
  inteiro abre o detalhe.
- `ListaTarefas`: linhas com marcar como feita, situação, prioridade, prazo,
  etiquetas, subtarefas e responsáveis; reordena arrastando (`aoReordenar`) e
  faz visões com `filtro` sem perder a ordem das tarefas escondidas.
- `SeloPrioridade`, `SeloPrazo` e `Etiqueta`, com `PRIORIDADES` e
  `SITUACOES_TAREFA` para montar selects.
- `GrupoAvatares`: avatares sobrepostos com "+N" e todos os nomes para o leitor
  de tela.
- `tempoRelativo` ("há 5 min", "ontem", "em 3 dias"), `situacaoPrazo`
  (atrasado, hoje, em breve, no prazo), `diasEntre`, `dataCurta` e `paraData`
  (`AAAA-MM-DD` no fuso local).
- `QuadroArrastavel`: `aoSoltar` (item, de onde saiu e para onde foi, uma vez
  ao soltar), `podeSoltar` (regra de destino; no teclado, as setas pulam as
  colunas recusadas), `visivel` (esconde itens sem tirá-los do lugar),
  `layout="faixa"` com `larguraColuna`, `cabecalhoColuna`, `rodapeColuna`,
  `fim`, `classeColuna`, colunas arrastáveis (`colunasArrastaveis` e
  `aoSoltarColuna`), colunas `recolhida`, rolagem automática perto das bordas e
  Esc também no arraste com o mouse.
- Ícones `flag`, `list-checks`, `list-todo` e `square-kanban`.
- Demo: seção Aplicativos com a listagem de quadros (favoritos e todos, busca,
  criar quadro), o quadro com filtros e detalhe do cartão em diálogo (inclusive
  um funil de vendas) e a tela de Tarefas (visões, listas e etiquetas na lateral,
  filtros de prazo e painel de detalhe). Documentação: páginas Kanban e Lista de
  tarefas, exemplos novos no Quadro arrastável e no Avatar.
- Assistente de IA: `ListaConversas` (histórico agrupado por data, com busca,
  renomear, fixar e excluir), `InicioConversa` (saudação e sugestões, em cartões
  ou pílulas), `BlocoCodigo` (código com a linguagem e o botão de copiar) e
  `ChatFlutuante` (atendimento de site: botão fixo no canto e painel com a
  conversa; tela cheia no celular).
- `CampoMensagem`: `anexos` em chips (com progresso e erro), `aoRemoverAnexo` e
  `aoAdicionarArquivos` (arrastar para o campo ou colar). Com anexos, envia sem
  texto; enquanto um anexo sobe, o Enviar espera.
- `Mensagem`: estilos para o Markdown renderizado pelo app (títulos, listas,
  tabelas que rolam dentro da bolha, citações e código em linha).
- Ícones: `thumbs-up`, `thumbs-down`, `square-pen`, `globe`, `wrench`,
  `sparkles`, `bot`, `message-circle`, `panel-left`, `file-search` e `pin`.
- Demo: página modelo Assistente (Advanced UI) e o chat de atendimento nas
  páginas modelo do site.
- `Calendario`: visões mês, semana, dia e lista; eventos com cor pelos tokens,
  "+N mais" por dia, faixa de horários com eventos lado a lado quando se
  sobrepõem e linha do "agora"; `aoMudarPeriodo`, `aoClicarDia`,
  `aoClicarEvento` e `aoClicarHorario`; semana começando no domingo ou na
  segunda e navegação pelo teclado em todas as visões (na semana e no dia, um
  cursor de 30 minutos). Demo: página Calendário.
- `Calendario.aoAlterarEvento`: arrastar o evento para outro dia ou horário (de
  15 em 15 minutos) e esticar a duração pela borda de baixo do bloco; no toque,
  segurar antes de arrastar; pelo teclado, Alt+setas e Alt+Shift+↑↓. Campos novos
  em `EventoCalendario`: `fixo`, `repete` e `serie`. Prop `data` leva o
  calendário até um dia.
- `MiniCalendario`: mês pequeno para a coluna lateral, com dia escolhido, dias
  marcados e faixa destacada (a semana visível).
- `Calendario.aoSelecionarHorario`: na semana e no dia, arrastar sobre horários
  vazios escolhe um intervalo (de 15 em 15 minutos); clique e Enter escolhem a
  meia hora, e Shift+↑↓ no cursor aumentam o intervalo. `Calendario.rascunho`:
  evento provisório tracejado (ex.: enquanto o formulário de novo evento está
  aberto). Demo e documentação: cadastro e edição de evento em diálogo, com o
  campo "Repete".
- `repetirEvento(base, regra, periodo)`: ocorrências de uma série diária,
  semanal, mensal ou anual no período, com `intervalo`, `ate`, `vezes` e
  `excecoes`.
- Demo: seção Documentação com Instalação, Tema e tokens, Tailwind,
  Carregamento (qual loading usar em cada situação), Changelog e 60 páginas de
  componente em seis categorias (exemplos ao vivo, código e tabela de props
  gerada dos tipos por `npm run docs:props`).
- Demo: o rodapé da barra lateral mostra a versão do pacote (lida do
  `package.json`), no lugar do `v0.1.0` fixo.
- CI: actions atualizadas para versões em Node 24 (`checkout@v6`,
  `upload-artifact@v6`, `setup-node@v6`); a publicação passa a usar o Node 26 (LTS).

Correções:

- `GraficoCombinado`: o eixo direito só aparece quando alguma série está nele
  (antes, uma linha com `eixo: 'esquerdo'` deixava um eixo direito vazio de 0 a 1
  e "(eixo esquerdo)" em todas as legendas).
- `CabecalhoPagina`: sem espaço, as ações descem para a linha de baixo, em vez
  de espremer o título (o título fica com pelo menos 12rem).
- `QuadroArrastavel`: `aoMudar` passa a ser chamado uma vez, ao soltar (antes, a
  cada troca de posição durante o arraste); a prévia do movimento fica no
  próprio quadro.
- `Dialogo` (e o `Form` em modal): ao fechar, o foco volta a quem abriu também
  quando um campo do diálogo tem `autoFocus`; antes, ficava perdido na página.
- Demo estática (`npm run build:demo`): o CSS saía sem os tokens de cor, sem o
  `base.css` e sem os seletores de tema, porque o `sideEffects` do pacote fazia
  o bundler pular os imports de CSS do `src/index.ts`. A demo importa os dois
  arquivos direto, e o build falha se o CSS sair sem os tokens.

## 0.5.0

Novidades:

- Componentes de site público: `EstruturaSite` (barra de aviso, cabeçalho fixo
  com marca, menu horizontal, botão de tema e ações; no celular, menu em painel),
  `RodapeSite` (colunas, newsletter e redes), `SecaoSite`, `DestaqueSite` (faixa
  de abertura escura ou clara, com título em realce), `CabecalhoSecao`,
  `CampoPesquisa`, `CardConteudo` (vertical, destaque, horizontal, compacto e
  linha), `CardRecurso`, `CardDepoimento`, `CardPlano`, `FaixaNumeros`,
  `FaixaChamada`, `ListaNumerada`, `FiltroPilulas`, `ConteudoArtigo`,
  `SumarioPagina` e `Newsletter`. Links de verdade, que dentro da `EstruturaSite` navegam pelo
  `aoNavegar`/`renderLink` do app e abrem em nova aba com Ctrl+clique.
- Tokens do site: `--site-largura`, `--r-site`, `--r-site-2`, `--sombra-site`,
  `--fs-site-hero`, `--fs-site-titulo`, `--fs-site-secao` e `--site-escuro-*`.
- `tailwind.css`: utilitários do site (`max-w-site`, `rounded-site`,
  `shadow-site`, `text-site-hero`, `text-site-escuro-t3`…).
- Demo: menu Site com as páginas modelo de um site genérico (Home com faixa
  escura e clara, Sobre, Serviços e planos, Blog, Post sem e com coluna
  lateral, Contato, Termos de uso,
  Política de Privacidade e Política de Cookies).

## 0.4.1

Correções:

- `CampoSelect`, `CampoSelectMultiplo` e os campos feitos com eles (`CampoUf`,
  `CampoUfMultiplo`, `CampoTipoPessoa`…): cursor de mão em todo o campo, inclusive
  com `comBusca`, que mostrava o cursor de texto. Com busca, o cursor de texto só
  aparece com a lista aberta, para digitar o filtro. Clicar na borda interna do
  campo também abre e fecha a lista. O `CampoBusca` continua com o cursor de texto.

## 0.4.0

Novidades:

- Gráficos em SVG próprio, sem dependência nova: `GraficoLinha`
  (área, faixas sombreadas no eixo X, linhas de referência, séries tracejadas),
  `GraficoBarras` (agrupadas, divergentes, horizontais para ranking, valores nas
  barras), `GraficoCombinado` (barras e linhas com dois eixos Y, com o eixo de
  cada série na legenda), `GraficoDispersao` (reta de regressão com `r`, `r²` e
  `n`, pontos destacados, `nota`) e `MapaCalor` (grade com escala sequencial,
  célula sem dado hachurada, rolagem vertical com as colunas presas no topo).
  Comum a todos: largura do container, legenda que esconde séries, caixa de
  detalhes pelo mouse, toque e setas do teclado, "Ver dados" em `Tabela`,
  `carregando` e `textoVazio`. `null` é sem dado, nunca zero.
- `animacao` em todos os gráficos e no `Indicador` (minigráfico), padrão
  `false`: entrada animada só em CSS (linhas se desenham, barras crescem a
  partir do zero, pontos e células surgem), uma vez só, quando o gráfico
  aparece. Desligada com `prefers-reduced-motion`.
- `regressaoLinear(pontos)`: `{ inclinacao, intercepto, r, r2, n }` ou `null`
  com menos de 3 pontos ou variância zero.
- `Indicador.tendencia`: minigráfico abaixo do valor, na cor do `cor`. Sem a
  prop, o indicador fica como antes. O desenho também é exportado como
  `Minigrafico`.
- Tokens `--graf-1` a `--graf-6`, `--graf-pos`, `--graf-neg`, `--graf-seq-1` a
  `--graf-seq-5`, `--graf-grade`, `--graf-eixo`, `--graf-texto` e `--graf-faixa`,
  nos temas claro e escuro.
- Demo: página Gráficos (Advanced UI) com cada componente e variação, e um
  bloco Animação com o botão de repetir a entrada.

## 0.3.0

Novidades:

- `ItemNav.recarregar` e `Marca.recarregar`: a página marcada abre com recarga
  completa. O link vira um `<a>` comum, sem passar por `renderLink` nem
  `aoNavegar`, no menu, na busca do menu (`ItemBusca.recarregar`) e na trilha.
  Serve para app com páginas fora do React, como um Laravel com Inertia e
  Blade (veja "Páginas fora do React no mesmo app" no README). Sem o campo,
  nada muda.

## 0.2.0

Mudanças que podem alterar a aparência de quem já usa a biblioteca:

- O CSS (`estilos.css` e `tokens.css`) agora fica na camada `@layer kole`. CSS
  fora de camada sempre vence CSS em camada, então **qualquer regra do app
  passa a vencer o kole**, mesmo com especificidade menor e em qualquer ordem
  de import. Confira regras globais de elemento no app (`a { color }`,
  `h1 { font-size }`, `button {…}`, `:focus-visible {…}`): antes perdiam para as
  classes `lp-*`, agora se aplicam também aos componentes. Os `@font-face` da
  Inter ficam fora da camada.
- O token `--font-mono` virou `--lp-font-mono`: o nome antigo é o mesmo do
  Tailwind e um sobrescrevia o outro. Se o app usa `var(--font-mono)` esperando
  a fonte do kole, troque para `var(--lp-font-mono)`.
- O tipo `Tema` ganhou `'sistema'`. Código do app com `switch` exaustivo ou
  `Record<Tema, …>` precisa tratar o valor novo.
- Sem escolha salva e sem `temaInicial`, o tema padrão agora é `sistema`. Antes,
  o tema do sistema operacional era lido na primeira visita e salvo como
  claro/escuro, e o app parava de acompanhar se o sistema mudasse depois. Quem
  já tem uma escolha salva (inclusive a salva sozinha pela versão anterior)
  continua nela; para o comportamento antigo, passe `temaInicial="claro"`.

Novidades:

- Tema `sistema` (`<html data-theme="system">`): segue o modo do sistema
  operacional, inclusive se ele mudar com a página aberta. Funciona também só
  com o `tokens.css`, sem React. No `ProvedorUi`: `temaInicial="sistema"` ou
  `definirTema('sistema')`; `escuro` diz o que está na tela, e
  `alternarTema()` sai do `sistema` para o oposto do atual.
- `scriptTemaInicial()`: script para o `<head>` que aplica tema e densidade
  antes da primeira pintura (sem o clarão branco de quem usa o tema escuro).
  O README traz a versão pronta para o `index.html`.
- `@celke/kole-react/tailwind.css` (opcional): o `dark:` do Tailwind segue o
  tema do kole, e os tokens viram utilitários (`bg-surface`, `text-ink`,
  `border-border`, `rounded-card`…).
- Com Tailwind 4, declare a ordem das camadas antes de tudo (veja "Com
  Tailwind 4" no README): os utilitários (`mt-4`) passam a valer em
  componentes do kole, e o preflight não desfaz o estilo deles.

Desenvolvimento:

- A demo usa a mesma cascata do pacote (camada `kole` e tema `sistema` no dev).
- Teste visual da demo com Playwright (`npm run visual:referencia` /
  `npm run visual`), com as páginas lidas do menu da demo (`demo/nav.ts`).
- CI do teste visual em todo PR e na `main`, contra a referência de Linux
  guardada no git (`.github/workflows/visual.yml`).

## 0.1.0

- Primeira versão publicada.
