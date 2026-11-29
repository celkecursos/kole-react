# Tabela de nomes da 1.0 — revisão

Gerado por `node scripts/name-inventory.mjs && node scripts/compose-names.mjs`, a partir do código. Não edite este arquivo:
corrija nos `.tsv` desta pasta e gere de novo. A tabela final, que o script de migração vai ler, é `migracao-1.0.json`.

## Como revisar

1. Comece pelas **decisões** logo abaixo (marcadas com `?`): são os nomes com mais de uma opção boa.
2. Depois passe os olhos nas tabelas completas, sobretudo **componentes** e **props**, que é o que quem usa a biblioteca escreve.
3. Para mudar um nome, edite o `.tsv` indicado em cada seção (`pt<TAB>en<TAB>nota`) e rode o comando de novo.

| Arquivo | O que define |
|---|---|
| `exports.tsv` | componentes, tipos, funções e constantes (os `…Props` saem do componente) |
| `campos.tsv` | props e campos de tipo com nome à mão (o resto sai do dicionário) |
| `literais.tsv` | valores de prop (`tamanho="pequeno"` → `size="small"`) |
| `palavras-*.tsv` | dicionário palavra a palavra, base de tudo o que não está à mão |
| `blocos-css.tsv` | o bloco de cada classe (`lp-cartao` → `kl-kanban-card`) |
| `tokens.tsv` | tokens CSS com nome à mão |
| `arquivos.tsv` | pastas e arquivos que não são nome de export |

## Regras usadas

- Prefixo `lp-` → `kl-` (classes e tokens `--lp-*`); chave do navegador `lp-preferencias` → `kl-preferences` (a 1.0 lê a antiga).
- Eventos no padrão do React: `ao` + verbo + nome → `on` + nome + verbo (`aoMudarAberto` → `onOpenChange`, `aoClicarDia` → `onDayClick`).
- `…Inicial` → `default…` (`abertoInicial` → `defaultOpen`), como o `defaultValue` do React.
- Nomes compostos invertem para a ordem do inglês (`rotuloBotao` → `buttonLabel`); verbo ou modificador na frente mantém a ordem (`mostrarRotulo` → `showLabel`, `maxCaracteres` → `maxChars`).
- Modificador de classe montado do valor da prop usa o mesmo mapa dos valores (`lp-btn--secundario` → `kl-btn--secondary`).
- Severidades iguais em props, classes e tokens: `pri` → `primary`, `destaque` → `accent`, `err` → `danger`, `ok` → `success`, `warn` → `warning`.
- Siglas brasileiras ficam (CPF, CNPJ, CEP, CNH, RENAVAM); UF vira *state* nos nomes de componente e função.
- O arquivo publicado `estilos.css` vira `styles.css`; a 1.0 mantém `./estilos.css` como apelido por uma versão.

## Totais

| Tipo | Nomes que mudam |
|---|---|
| exports | 494 |
| campos | 537 |
| literais | 207 |
| classes | 1398 |
| tokens | 175 |
| dataAttr | 65 |
| arquivos | 269 |

Conflitos (dois nomes antigos virando o mesmo novo): exports 0, campos no mesmo tipo 0, classes 0, tokens 0.

## Decisões para você

### Componentes, tipos e funções (`exports.tsv`)

| Hoje | Proposta | Por quê |
|---|---|---|
| `Busca` | `CommandSearch` | busca do menu (Ctrl K) |
| `CampoMarcacao` | `CheckboxField` | marcação = checkbox ou switch |
| `CampoPesquisa` | `SearchInput` | campo de pesquisa do site |
| `CampoUf` | `StateField` | UF brasileira |
| `CampoUfMultiplo` | `MultiStateField` | UF brasileira |
| `Conversa` | `Chat` | ou Conversation |
| `Detalhes` | `Details` | lista de rótulo/valor (DescriptionList?) |
| `Escolha` | `ChoiceGroup` | radios/checkboxes em lista |
| `Estrutura` | `AppShell` | moldura do app (sidebar + topbar) |
| `Imagem` | `Image` | colide com o Image do DOM em alguns contextos |
| `Indicador` | `Stat` | KPI; alternativa: Metric |
| `ProvedorValores` | `AmountsProvider` | “ocultar valores” |
| `QuadroArrastavel` | `DragBoard` | ou SortableBoard |
| `Referencias` | `Sources` | fontes citadas pela IA |
| `Valor` | `Money` | valor em dinheiro; alternativa: Amount |
| `Idioma` | `Language` | ou Locale |
| `Textos` | `Messages` | dicionário de textos da biblioteca |
| `Coluna` | `Column` | coluna de Tabela: TableColumn |
| `Municipio` | `City` | município do IBGE |
| `Notificacao` | `Notification` | colide com o Notification do DOM |
| `Uf` | `BrState` | UF brasileira |
| `nomeDeArquivo` | `fileName` | alternativa: safeFileName |
| `numeroPorExtenso` | `numberToWords` | por extenso em português |
| `valorMonetarioPorExtenso` | `currencyToWords` | por extenso em português |
| `TIPOS_DE_CAMPO` | `FIELD_TYPE_LIST` | hoje existem TIPOS_CAMPO e TIPOS_DE_CAMPO |

### Props e campos (`campos.tsv` ou dicionário)

| Hoje | Proposta | Onde | Nota |
|---|---|---|---|
| `abertoInicial` | `defaultOpen` | ChatFlutuanteProps, ReferenciasProps | palavra em decisão: inicial |
| `alinhamento` | `align` | AbasProps, CabecalhoSecaoProps, CardProps | palavra em decisão: alinhamento |
| `alinhamentoLegenda` | `legendAlign` | FiguraProps | palavra em decisão: alinhamento, legenda |
| `alinhamentoTelaGrande` | `largeScreenAlign` | MenuSuspensoProps | palavra em decisão: alinhamento, tela |
| `aoAdicionarCartao` | `onCardAdd` | KanbanProps | palavra em decisão: cartao |
| `aoClicarHorario` | `onTimeClick` | CalendarioProps | palavra em decisão: horario |
| `aoClicarLinha` | `onRowClick` | TabelaProps | palavra em decisão: linha |
| `aoConsultar` | `onSearch` | FiltrosProps | palavra em decisão: consultar |
| `aoEscolher` | `onSelect` | GraficoRoscaProps, InicioConversaProps, ListaConversasProps | palavra em decisão: escolher |
| `aoEscolherAcao` | `onActionSelect` | SeletorContextoProps | palavra em decisão: escolher |
| `aoEscolherAcaoColuna` | `onColumnActionSelect` | KanbanProps | palavra em decisão: escolher |
| `aoEscolherMenu` | `onMenuSelect` | FormProps | palavra em decisão: escolher |
| `aoEscolherMenuDesenvolvimento` | `onDevMenuSelect` | EstruturaProps | palavra em decisão: escolher, desenvolvimento |
| `aoEscolherMenuUsuario` | `onUserMenuSelect` | EstruturaProps | palavra em decisão: escolher |
| `aoEscolherNotificacao` | `onNotificationSelect` | EstruturaProps | palavra em decisão: escolher |
| `aoMudarIdioma` | `onLanguageChange` | ProvedorPreferenciasProps | palavra em decisão: idioma |
| `aoPassar` | `onHover` | AvaliacaoProps | palavra em decisão: passar |
| `aoSelecionarHorario` | `onTimeSelect` | CalendarioProps | palavra em decisão: horario |
| `aparencia` | `appearance` | AlertaProps, BadgeProps, BalaoProps | palavra em decisão: aparencia |
| `arquivoDe` | `getFile` | CampoAnexoRef | CampoAnexoRef: devolve o arquivo de um anexo |
| `atraso` | `delay` | CampoBuscaProps, DicaProps, OpcoesBuscaAssincrona | palavra em decisão: atraso |
| `automatico` | `autoplay` | CarrosselProps | palavra em decisão: automatico |
| `aviso` | `warning` | CampoAnexoProps, CampoBaseProps, CampoBuscaProps | palavra em decisão: aviso |
| `barras` | `bars` | GraficoCombinadoProps | palavra em decisão: barras |
| `cantos` | `corners` | FiguraProps, ImagemProps | palavra em decisão: cantos |
| `chamada` | `tagline` | ApresentacaoLogin | ApresentacaoLogin: frase de chamada |
| `chaveDestaque` | `accentKey` | GraficoDispersaoProps | palavra em decisão: destaque |
| `chaveValor` | `valueKey` | GraficoRoscaProps | palavra em decisão: valor |
| `confirmacao` | `confirm` | Textos, TextosParciais | palavra em decisão: confirmacao |
| `data` | `date` | CalendarioProps, ItemConversa | palavra em decisão: data |
| `definirIdioma` | `setLanguage` | Preferencias | palavra em decisão: idioma |
| `densidadeInicial` | `defaultDensity` | ProvedorPreferenciasProps | palavra em decisão: inicial |
| `destaque` | `featured` | CardPlanoProps, Coluna, MiniCalendarioProps | CardPlano.destaque (plano em destaque); Coluna.destaque (coluna principal) |
| `entrada` | `animateIn` | ProgressoProps | Progresso.entrada: barra anima ao aparecer |
| `err` | `danger` | ApiToast | palavra em decisão: err |
| `espaco` | `spacing` | SecaoSiteProps | palavra em decisão: espaco |
| `hora` | `time` | MensagemProps | palavra em decisão: hora |
| `horaFim` | `endTime` | CalendarioProps | palavra em decisão: hora |
| `horaInicio` | `startTime` | CalendarioProps | palavra em decisão: hora, inicio |
| `identidade` | `brand` | AbasProps, FormProps | Abas/Form: identidade visual (ícone e título) |
| `idioma` | `language` | OpcoesMoeda, OpcoesPercentual, Preferencias | palavra em decisão: idioma |
| `idiomaInicial` | `defaultLanguage` | ProvedorPreferenciasProps | palavra em decisão: idioma, inicial |
| `inicioSemana` | `weekStart` | CalendarioProps, MiniCalendarioProps | palavra em decisão: inicio |
| `intervalo` | `range` | CarrosselProps, RegraRepeticao, SlideCarrossel | palavra em decisão: intervalo |
| `lateral` | `aside` | CardConteudoProps, DestaqueSiteProps | CardConteudo/DestaqueSite: conteúdo lateral |
| `legenda` | `legend` | FiguraProps, FormSecaoProps, GraficoBarrasProps | palavra em decisão: legenda |
| `legendaEscala` | `scaleLegend` | MapaCalorProps | palavra em decisão: legenda |
| `linha` | `row` | CelulaMapaCalor | palavra em decisão: linha |
| `linhas` | `rows` | GraficoCombinadoProps, MapaCalorProps | palavra em decisão: linhas |
| `linhasMaximas` | `maxRows` | CampoMensagemProps | palavra em decisão: linhas |
| `marcacao` | `checkbox` | ItemListaProps | ItemLista: marcação (checkbox) no item |
| `maxPorDia` | `maxPerDay` | CalendarioProps | palavra em decisão: por |
| `menuDesenvolvimento` | `devMenu` | EstruturaProps | palavra em decisão: desenvolvimento |
| `modelo` | `variant` | TelaLoginProps, ToastProps | TelaLogin.modelo / Toast.modelo (modelo visual) |
| `modeloTrilha` | `breadcrumbTemplate` | EstruturaProps | palavra em decisão: modelo |
| `mostrarValor` | `showValue` | ProgressoProps | palavra em decisão: valor |
| `nota` | `rating` | CardDepoimentoProps, GraficoDispersaoProps | CardDepoimento.nota (estrelas); GraficoDispersao.nota = note (decidir separado) |
| `ok` | `success` | ApiToast | palavra em decisão: ok |
| `paraDetalhe` | `toDetail` | CampoBuscaProps | CampoBusca: item → texto de detalhe |
| `paraRotulo` | `toLabel` | CampoBuscaProps, PicklistProps | CampoBusca/Picklist: item → rótulo |
| `pendencias` | `pendingCount` | FormProps, ItemMenuForm | Form: número de pendências |
| `pendentes` | `pendingCount` | AbaProps | Aba: número de pendências |
| `pontos` | `points` | GraficoCombinadoProps, GraficoLinhaProps | palavra em decisão: pontos |
| `posicaoLegenda` | `legendPosition` | GraficoRoscaProps | palavra em decisão: legenda |
| `quadro` | `board` | Textos, TextosParciais | palavra em decisão: quadro |
| `redes` | `social` | RodapeSiteProps | palavra em decisão: redes |
| `referencias` | `references` | GraficoBarrasProps, GraficoCombinadoProps, GraficoLinhaProps | palavra em decisão: referencias |
| `repete` | `recurrence` | EventoCalendario | EventoCalendario.repete (rótulo da série) |
| `rotuloDestaque` | `accentLabel` | CardPlanoProps, GraficoDispersaoProps | palavra em decisão: destaque |
| `rotuloLinhas` | `rowsLabel` | MapaCalorProps | palavra em decisão: linhas |
| `rotuloPontos` | `pointsLabel` | GraficoDispersaoProps | palavra em decisão: pontos |
| `selo` | `eyebrowBadge` | DestaqueSiteProps | DestaqueSite.selo (selo acima do título) |
| `severidade` | `severity` | AcaoLinhaProps, AlertaProps, BotaoOcultarValoresProps | palavra em decisão: severidade |
| `tela` | `fullScreen` | TelaErroProps | TelaErro.tela: ocupa a tela inteira (boolean) |
| `temaInicial` | `defaultTheme` | ProvedorPreferenciasProps | palavra em decisão: inicial |
| `textoVazio` | `emptyText` | CalendarioProps, GraficoBarrasProps, GraficoBaseProps | palavra em decisão: vazio |
| `uf` | `uf` | CampoCidadeProps, PlacaProps, Uf | palavra em decisão: uf |
| `valor` | `value` | AbaProps, AvaliacaoProps, CampoAnexoProps | palavra em decisão: valor |
| `valores` | `values` | MapaCalorProps, MinigraficoProps | palavra em decisão: valores |
| `variacao` | `change` | IndicadorProps | palavra em decisão: variacao |
| `variacaoBoa` | `goodChange` | IndicadorProps | Indicador: variação positiva é boa |
| `vazio` | `empty` | ConversaProps | palavra em decisão: vazio |
| `vezes` | `times` | RegraRepeticao | palavra em decisão: vezes |
| `visaoInicial` | `defaultView` | CalendarioProps | palavra em decisão: inicial |
| `warn` | `warning` | ApiToast | palavra em decisão: warn |

### Valores de prop (`literais.tsv`)

| Hoje | Proposta | Nota |
|---|---|---|
| `alta` | `high` |  |
| `cartao` | `card` |  |
| `err` | `danger` | severidade de erro: `err` → `danger` (ou manter `error`) |
| `faixa` | `band` |  |
| `girar-baixo` | `flip-up` | animação do diálogo |
| `graf-1` | `chart-1` |  |
| `graf-2` | `chart-2` |  |
| `graf-3` | `chart-3` |  |
| `graf-4` | `chart-4` |  |
| `graf-5` | `chart-5` |  |
| `graf-6` | `chart-6` |  |
| `inicio` | `start` |  |
| `leitura` | `view` | modo da Entidade: leitura → view |
| `linha` | `row` |  |
| `novo` | `create` | modo da Entidade: novo → create |
| `ok` | `success` | severidade de sucesso |
| `receita` | `income` |  |
| `sigla` | `abbr` |  |
| `warn` | `warning` | severidade de atenção |

### Palavras do dicionário com dúvida (`palavras-*.tsv`)

| Palavra | Proposta |
|---|---|
| `alinhamento` | `align` |
| `alta` | `high` |
| `andamento` | `inProgress` |
| `aparencia` | `appearance` |
| `arranjo` | `layout` |
| `atraso` | `delay` |
| `automatico` | `autoplay` |
| `aviso` | `warning` |
| `baixo` | `down` |
| `barras` | `bars` |
| `br` | `br` |
| `cantos` | `corners` |
| `cartao` | `card` |
| `chassi` | `chassis` |
| `cima` | `up` |
| `confirmacao` | `confirm` |
| `consultar` | `search` |
| `conversa` | `chat` |
| `dado` | `data` |
| `data` | `date` |
| `desenvolvimento` | `dev` |
| `destaque` | `accent` |
| `disposicao` | `layout` |
| `entrada` | `income` |
| `err` | `danger` |
| `escolha` | `choice` |
| `escolher` | `select` |
| `espaco` | `spacing` |
| `estrutura` | `layout` |
| `extenso` | `words` |
| `faixa` | `band` |
| `fechamento` | `closing` |
| `graf` | `chart` |
| `hora` | `time` |
| `horario` | `time` |
| `idioma` | `language` |
| `indicador` | `indicator` |
| `inicial` | `initial` |
| `inicio` | `start` |
| `inteiro` | `whole` |
| `intervalo` | `range` |
| `legenda` | `legend` |
| `linha` | `row` |
| `linhas` | `rows` |
| `livre` | `custom` |
| `marcacao` | `check` |
| `media` | `medium` |
| `menos` | `minus` |
| `meta` | `meta` |
| `modelo` | `template` |
| `municipio` | `municipality` |
| `nota` | `note` |
| `numeros` | `numbers` |
| `ok` | `success` |
| `passar` | `hover` |
| `pesquisa` | `search` |
| `placa` | `plate` |
| `pontos` | `points` |
| `por` | `per` |
| `prazo` | `due` |
| `pri` | `primary` |
| `quadro` | `board` |
| `receita` | `income` |
| `redes` | `social` |
| `referencias` | `references` |
| `reto` | `square` |
| `saida` | `expense` |
| `seletor` | `picker` |
| `selo` | `badge` |
| `severidade` | `severity` |
| `sigla` | `abbr` |
| `sobre` | `over` |
| `tela` | `screen` |
| `textos` | `texts` |
| `uf` | `uf` |
| `valor` | `value` |
| `valores` | `values` |
| `variacao` | `change` |
| `vazio` | `empty` |
| `vezes` | `times` |
| `warn` | `warning` |

## Tabelas completas

### Componentes

| Hoje | 1.0 |
|---|---|
| `Aba` | `Tab` |
| `Abas` | `Tabs` |
| `AcaoLinha` | `RowAction` |
| `Acordeao` | `Accordion` |
| `Alerta` | `Alert` |
| `Avaliacao` | `Rating` |
| `Avatar` | `Avatar` |
| `Badge` | `Badge` |
| `Balao` | `Popover` |
| `Bandeira` | `Flag` |
| `BarraBotoes` | `ButtonToolbar` |
| `BlocoCodigo` | `CodeBlock` |
| `BoasVindas` | `Welcome` |
| `Botao` | `Button` |
| `BotaoFechar` | `CloseButton` |
| `BotaoOcultarValores` | `HideAmountsButton` |
| `Busca` | `CommandSearch` |
| `CabecalhoPagina` | `PageHeader` |
| `CabecalhoSecao` | `SectionHeader` |
| `Calendario` | `Calendar` |
| `Campo` | `Field` |
| `CampoAnexo` | `AttachmentField` |
| `CampoBusca` | `SearchField` |
| `CampoCep` | `CepField` |
| `CampoChassi` | `ChassisField` |
| `CampoCidade` | `CityField` |
| `CampoCnh` | `CnhField` |
| `CampoCnpj` | `CnpjField` |
| `CampoCpf` | `CpfField` |
| `CampoCpfCnpj` | `CpfCnpjField` |
| `CampoData` | `DateField` |
| `CampoDataHora` | `DateTimeField` |
| `CampoEmail` | `EmailField` |
| `CampoHora` | `TimeField` |
| `CampoImei` | `ImeiField` |
| `CampoInteiro` | `IntegerField` |
| `CampoMarcacao` | `CheckboxField` |
| `CampoMensagem` | `MessageInput` |
| `CampoMoeda` | `CurrencyField` |
| `CampoPesquisa` | `SearchInput` |
| `CampoPlaca` | `LicensePlateField` |
| `CampoRenavam` | `RenavamField` |
| `CampoSelect` | `SelectField` |
| `CampoSelectMultiplo` | `MultiSelectField` |
| `CampoSenha` | `PasswordField` |
| `CampoTelefone` | `PhoneField` |
| `CampoTextarea` | `TextareaField` |
| `CampoTexto` | `TextField` |
| `CampoTipoPessoa` | `PersonTypeField` |
| `CampoUf` | `StateField` |
| `CampoUfMultiplo` | `MultiStateField` |
| `Card` | `Card` |
| `CardConteudo` | `ContentCard` |
| `CardDepoimento` | `TestimonialCard` |
| `CardPlano` | `PricingCard` |
| `CardRecurso` | `FeatureCard` |
| `Carregando` | `Loading` |
| `Carrossel` | `Carousel` |
| `CartaoKanban` | `KanbanCard` |
| `ChatFlutuante` | `ChatWidget` |
| `Chip` | `Chip` |
| `Citacao` | `Quote` |
| `ComBadge` | `WithBadge` |
| `ConteudoArtigo` | `ArticleContent` |
| `Conversa` | `Chat` |
| `DestaqueSite` | `HeroSection` |
| `Detalhes` | `Details` |
| `Dialogo` | `Dialog` |
| `DialogoArquivo` | `FileDialog` |
| `Dica` | `Tooltip` |
| `Escolha` | `ChoiceGroup` |
| `Estrutura` | `AppShell` |
| `EstruturaSite` | `SiteShell` |
| `Etiqueta` | `Tag` |
| `FaixaChamada` | `CtaBanner` |
| `FaixaNumeros` | `StatsBar` |
| `Figura` | `Figure` |
| `FiltroPilulas` | `PillFilter` |
| `Filtros` | `FilterBar` |
| `Form` | `Form` |
| `FormSecao` | `FormSection` |
| `Foto` | `Photo` |
| `Girador` | `Spinner` |
| `GraficoBarras` | `BarChart` |
| `GraficoCombinado` | `ComboChart` |
| `GraficoDispersao` | `ScatterChart` |
| `GraficoLinha` | `LineChart` |
| `GraficoRosca` | `DonutChart` |
| `GrupoAlternancia` | `ToggleGroup` |
| `GrupoAvatares` | `AvatarGroup` |
| `GrupoBotoes` | `ButtonGroup` |
| `GrupoCards` | `CardGroup` |
| `Icone` | `Icon` |
| `Imagem` | `Image` |
| `Indicador` | `Stat` |
| `Indicadores` | `StatGroup` |
| `InicioConversa` | `ChatWelcome` |
| `ItemAcordeao` | `AccordionItem` |
| `ItemLista` | `ListItem` |
| `Kanban` | `Kanban` |
| `Lista` | `List` |
| `ListaCards` | `CardList` |
| `ListaConversas` | `ChatList` |
| `ListaNumerada` | `NumberedList` |
| `ListaTarefas` | `TaskList` |
| `MapaCalor` | `Heatmap` |
| `Mensagem` | `Message` |
| `MenuSuspenso` | `DropdownMenu` |
| `MiniCalendario` | `MiniCalendar` |
| `Minigrafico` | `Sparkline` |
| `NavegadorPeriodo` | `PeriodNavigator` |
| `Newsletter` | `Newsletter` |
| `Paginacao` | `Pagination` |
| `Picklist` | `Picklist` |
| `Placa` | `LicensePlate` |
| `Progresso` | `Progress` |
| `ProvedorConfirmacao` | `ConfirmProvider` |
| `ProvedorPreferencias` | `PreferencesProvider` |
| `ProvedorToast` | `ToastProvider` |
| `ProvedorUi` | `UiProvider` |
| `ProvedorValores` | `AmountsProvider` |
| `QuadroArrastavel` | `DragBoard` |
| `Recolhivel` | `Collapsible` |
| `Referencias` | `Sources` |
| `RevelarCamposCtx` | `RevealFieldsCtx` |
| `RodapeSite` | `SiteFooter` |
| `SecaoSite` | `SiteSection` |
| `SeletorContexto` | `ContextSwitcher` |
| `SeletorIdioma` | `LanguagePicker` |
| `SeloPrazo` | `DueBadge` |
| `SeloPrioridade` | `PriorityBadge` |
| `Skeleton` | `Skeleton` |
| `Status` | `Status` |
| `SumarioPagina` | `TableOfContents` |
| `Tabela` | `Table` |
| `TelaErro` | `ErrorScreen` |
| `TelaLogin` | `LoginScreen` |
| `Toast` | `Toast` |
| `Trilha` | `Breadcrumb` |
| `Valor` | `Money` |
| `Vazio` | `EmptyState` |
| `VisualizadorArquivo` | `FileViewer` |

### Tipos, interfaces, funções e constantes

| Hoje | 1.0 | Tipo |
|---|---|---|
| `AlinhamentoAbas` | `TabsAlign` | tipo |
| `AlinhamentoImagem` | `ImageAlign` | tipo |
| `AlinhamentoMenu` | `MenuAlign` | tipo |
| `Anexo` | `Attachment` | interface |
| `AnexoMensagem` | `MessageAttachment` | interface |
| `AnimacaoDialogo` | `DialogAnimation` | tipo |
| `AparenciaAlerta` | `AlertAppearance` | tipo |
| `AparenciaBalao` | `PopoverAppearance` | tipo |
| `AparenciaBotao` | `ButtonAppearance` | tipo |
| `AparenciaToast` | `ToastAppearance` | tipo |
| `apiDefinida` | `isApiDefined` | funcao |
| `ApiToast` | `ToastApi` | interface |
| `aplicarMascara` | `applyMask` | funcao |
| `ApresentacaoLogin` | `LoginIntro` | interface |
| `AtalhoPeriodo` | `PeriodShortcut` | interface |
| `ATALHOS_PERIODO` | `PERIOD_SHORTCUTS` | constante |
| `AutorMensagem` | `MessageAuthor` | tipo |
| `BUSCA_ATRASO_MS` | `SEARCH_DELAY_MS` | constante |
| `caminhoNoMenu` | `menuPath` | funcao |
| `CampoAnexoRef` | `AttachmentFieldRef` | interface |
| `CampoBaseProps` | `FieldBaseProps` | interface |
| `CantosImagem` | `ImageCorners` | tipo |
| `CelulaMapaCalor` | `HeatmapCell` | interface |
| `Coluna` | `Column` | interface |
| `ColunaArrastavel` | `DragColumn` | interface |
| `ColunaKanban` | `KanbanColumn` | interface |
| `ColunaRodape` | `FooterColumn` | interface |
| `Confirmar` | `ConfirmFn` | interface |
| `ContagemSubtarefas` | `SubtaskCount` | interface |
| `CorAcordeao` | `AccordionColor` | tipo |
| `CorAlerta` | `AlertColor` | tipo |
| `CorBadge` | `BadgeColor` | tipo |
| `CorBalao` | `PopoverColor` | tipo |
| `CorCard` | `CardColor` | tipo |
| `CorCitacao` | `QuoteColor` | tipo |
| `CorDica` | `TooltipColor` | tipo |
| `CorEvento` | `EventColor` | tipo |
| `CorGirador` | `SpinnerColor` | tipo |
| `CorItemLista` | `ListItemColor` | tipo |
| `CorKanban` | `KanbanColor` | tipo |
| `CorProgresso` | `ProgressColor` | tipo |
| `CorToast` | `ToastColor` | tipo |
| `CredenciaisLogin` | `LoginCredentials` | interface |
| `cx` | `cx` | funcao |
| `DadoGrafico` | `ChartDatum` | tipo |
| `dataBrParaIso` | `brDateToIso` | funcao |
| `dataCurta` | `shortDate` | funcao |
| `dataIso` | `isoDate` | funcao |
| `decodificarJwt` | `decodeJwt` | funcao |
| `Densidade` | `Density` | tipo |
| `diasDaSemana` | `weekdayNames` | funcao |
| `diasEntre` | `daysBetween` | funcao |
| `DICIONARIOS` | `DICTIONARIES` | constante |
| `DirecaoMenu` | `MenuDirection` | tipo |
| `dividirEmParcelas` | `splitInstallments` | funcao |
| `ehSeveridade` | `isSeverity` | funcao |
| `EixoGrafico` | `ChartAxis` | interface |
| `EixoXGrafico` | `ChartXAxis` | interface |
| `Entidade` | `Entity` | interface |
| `EntradaFoto` | `PhotoInput` | tipo |
| `EstadoMensagem` | `MessageState` | tipo |
| `ESTADOS` | `BR_STATES` | constante |
| `EtiquetaKanban` | `KanbanTag` | interface |
| `EventoCalendario` | `CalendarEvent` | interface |
| `expiracaoJwt` | `jwtExpiration` | funcao |
| `FaixaGrafico` | `ChartBand` | interface |
| `FechamentoMenu` | `MenuCloseOn` | tipo |
| `filtrarItens` | `filterItems` | funcao |
| `FiltroAplicado` | `AppliedFilter` | interface |
| `forcaSenha` | `passwordStrength` | funcao |
| `ForcaSenha` | `PasswordStrength` | interface |
| `formatarMoeda` | `formatCurrency` | funcao |
| `formatarNumero` | `formatNumber` | funcao |
| `formatarPercentual` | `formatPercent` | funcao |
| `formatBytes` | `formatBytes` | funcao |
| `formatCpfCnpj` | `formatCpfCnpj` | funcao |
| `formatDataBr` | `formatBrDate` | funcao |
| `formatDataHoraBr` | `formatBrDateTime` | funcao |
| `formatHoraBr` | `formatBrTime` | funcao |
| `formatoData` | `dateFormat` | funcao |
| `formatoLista` | `listFormat` | funcao |
| `formatoNumero` | `numberFormat` | funcao |
| `GatilhoBalao` | `PopoverTrigger` | tipo |
| `GraficoBaseProps` | `ChartBaseProps` | interface |
| `iconeArquivo` | `fileIcon` | funcao |
| `IconeProp` | `IconProp` | tipo |
| `Idioma` | `Language` | tipo |
| `IDIOMA_INICIAL` | `DEFAULT_LANGUAGE` | constante |
| `idiomaAtivo` | `activeLanguage` | funcao |
| `IdiomaPadrao` | `BuiltinLanguage` | tipo |
| `IDIOMAS_PADRAO` | `BUILTIN_LANGUAGES` | constante |
| `iniciais` | `initials` | funcao |
| `interpolar` | `interpolate` | funcao |
| `IntervaloHorario` | `TimeRange` | interface |
| `isCep` | `isCep` | funcao |
| `isChassi` | `isChassis` | funcao |
| `isCnh` | `isCnh` | funcao |
| `isCnpj` | `isCnpj` | funcao |
| `isCpf` | `isCpf` | funcao |
| `isCpfCnpj` | `isCpfCnpj` | funcao |
| `isData` | `isDate` | funcao |
| `isDataHora` | `isDateTime` | funcao |
| `isEmail` | `isEmail` | funcao |
| `isHora` | `isTime` | funcao |
| `isImei` | `isImei` | funcao |
| `isoParaDataBr` | `isoToBrDate` | funcao |
| `isPlaca` | `isLicensePlate` | funcao |
| `isRenavam` | `isRenavam` | funcao |
| `isTelefone` | `isPhone` | funcao |
| `ItemBusca` | `SearchItem` | interface |
| `ItemConversa` | `ChatItem` | interface |
| `ItemListaNumerada` | `NumberedListItem` | interface |
| `ItemMenu` | `MenuItem` | interface |
| `ItemMenuForm` | `FormMenuItem` | interface |
| `ItemMenuSuspenso` | `DropdownMenuItem` | interface |
| `ItemNav` | `NavItem` | interface |
| `ItemReferencia` | `SourceItem` | interface |
| `ItemSite` | `SiteNavItem` | interface |
| `ItemSumario` | `TocItem` | interface |
| `ItemTrilha` | `BreadcrumbItem` | interface |
| `jwtExpirado` | `isJwtExpired` | funcao |
| `lerCampo` | `readField` | funcao |
| `LinkRodape` | `FooterLink` | interface |
| `listaPorExtenso` | `joinList` | funcao |
| `localeDe` | `localeOf` | funcao |
| `Marca` | `Brand` | interface |
| `margemRefreshJwt` | `jwtRefreshMargin` | funcao |
| `Mascara` | `Mask` | tipo |
| `MASCARAS` | `MASKS` | constante |
| `MENOS` | `MINUS_SIGN` | constante |
| `mesesDoAno` | `monthNames` | funcao |
| `mesesDoPeriodo` | `monthsInPeriod` | funcao |
| `MetaTipoCampo` | `FieldTypeMeta` | interface |
| `ModeloTrilha` | `BreadcrumbStyle` | interface |
| `Modo` | `Mode` | tipo |
| `moverParaAlvo` | `moveToTarget` | funcao |
| `moverParaFonte` | `moveToSource` | funcao |
| `moverPeriodo` | `shiftPeriod` | funcao |
| `moverTudoParaAlvo` | `moveAllToTarget` | funcao |
| `moverTudoParaFonte` | `moveAllToSource` | funcao |
| `MSG_OBRIGATORIO` | `REQUIRED_MESSAGE` | constante |
| `MudancaEvento` | `EventChange` | interface |
| `Municipio` | `City` | interface |
| `NivelForcaSenha` | `PasswordStrengthLevel` | tipo |
| `nomeCurto` | `shortName` | funcao |
| `nomeDeArquivo` | `fileName` | funcao |
| `NomeIcone` | `IconName` | tipo |
| `nomeProprio` | `properName` | funcao |
| `noPeriodo` | `inPeriod` | funcao |
| `normalizar` | `normalize` | funcao |
| `normalizarPicklistValor` | `normalizePicklistValue` | funcao |
| `Notificacao` | `Notification` | interface |
| `numeroPorExtenso` | `numberToWords` | funcao |
| `NumeroSite` | `SiteStat` | interface |
| `Opcao` | `Option` | interface |
| `OpcaoAlternancia` | `ToggleOption` | interface |
| `OpcaoContexto` | `ContextOption` | interface |
| `OpcaoFiltroPilulas` | `PillFilterOption` | interface |
| `OPCOES_ESTADOS` | `BR_STATE_OPTIONS` | constante |
| `OpcoesAviso` | `NoticeOptions` | tipo |
| `OpcoesBuscaAssincrona` | `AsyncSearchOptions` | interface |
| `OpcoesConfirmacao` | `ConfirmOptions` | interface |
| `OpcoesMoeda` | `CurrencyOptions` | interface |
| `OpcoesPercentual` | `PercentOptions` | interface |
| `OpcoesRemocao` | `RemoveOptions` | tipo |
| `OpcoesToast` | `ToastOptions` | interface |
| `Ordenacao` | `Sort` | interface |
| `PadroesBotao` | `ButtonDefaults` | interface |
| `paraData` | `toDate` | funcao |
| `parseDataBr` | `parseBrDate` | funcao |
| `parseDataHoraBr` | `parseBrDateTime` | funcao |
| `parseHoraBr` | `parseBrTime` | funcao |
| `Periodo` | `Period` | interface |
| `PeriodoCalendario` | `CalendarPeriod` | interface |
| `periodoDe` | `periodOf` | funcao |
| `PessoaAvatar` | `AvatarPerson` | interface |
| `PICKLIST_VAZIO` | `EMPTY_PICKLIST` | constante |
| `PicklistValor` | `PicklistValue` | interface |
| `Plural` | `Plural` | interface |
| `pluralizar` | `pluralize` | funcao |
| `POLITICA_PADRAO` | `DEFAULT_PASSWORD_POLICY` | constante |
| `PoliticaSenha` | `PasswordPolicy` | interface |
| `PosicaoBalao` | `PopoverPlacement` | tipo |
| `PosicaoDica` | `TooltipPlacement` | tipo |
| `PosicaoQuadro` | `BoardPosition` | interface |
| `PosicaoToast` | `ToastPosition` | tipo |
| `Prazo` | `DueInfo` | interface |
| `Preferencias` | `Preferences` | interface |
| `Prioridade` | `Priority` | tipo |
| `PRIORIDADES` | `PRIORITIES` | constante |
| `PropsGatilhoMenu` | `MenuTriggerProps` | interface |
| `PropsLink` | `LinkProps` | interface |
| `RascunhoCalendario` | `CalendarDraft` | interface |
| `ReferenciaGrafico` | `ChartReference` | interface |
| `registrarIcones` | `registerIcons` | funcao |
| `RegraRepeticao` | `RecurrenceRule` | interface |
| `regressaoLinear` | `linearRegression` | funcao |
| `RegressaoLinear` | `LinearRegression` | interface |
| `reordenarLista` | `reorderList` | funcao |
| `ReordenarTarefa` | `TaskReorder` | interface |
| `repetirEvento` | `expandRecurrence` | funcao |
| `ResultadoLogin` | `LoginResult` | tipo |
| `rotuloPeriodo` | `periodLabel` | funcao |
| `saudacaoPorHora` | `greetingByHour` | funcao |
| `scriptTemaInicial` | `initialThemeScript` | funcao |
| `SecaoNav` | `NavSection` | interface |
| `SegmentoProgresso` | `ProgressSegment` | interface |
| `semMascara` | `unmask` | funcao |
| `senhasIguais` | `passwordsMatch` | funcao |
| `SeparadorTrilha` | `BreadcrumbSeparator` | tipo |
| `SerieGrafico` | `ChartSeries` | interface |
| `Severidade` | `Severity` | tipo |
| `SeveridadeBotao` | `ButtonSeverity` | tipo |
| `SeveridadeCompleta` | `FullSeverity` | tipo |
| `severidadeCor` | `severityColor` | funcao |
| `SEVERIDADES` | `SEVERITIES` | constante |
| `situacaoPrazo` | `dueStatus` | funcao |
| `SituacaoPrazo` | `DueStatus` | tipo |
| `SituacaoTarefa` | `TaskStatus` | tipo |
| `SITUACOES_TAREFA` | `TASK_STATUSES` | constante |
| `SlideCarrossel` | `CarouselSlide` | interface |
| `SoltarColuna` | `ColumnDrop` | interface |
| `SoltarItem` | `ItemDrop` | interface |
| `somarMoeda` | `sumCurrency` | funcao |
| `SugestaoConversa` | `ChatSuggestion` | interface |
| `TamanhoDialogo` | `DialogSize` | tipo |
| `TarefaLista` | `TaskItem` | interface |
| `Tema` | `Theme` | tipo |
| `tempoRelativo` | `relativeTime` | funcao |
| `Textos` | `Messages` | tipo |
| `textosDe` | `getMessages` | funcao |
| `textosEn` | `messagesEn` | variavel |
| `textosEs` | `messagesEs` | variavel |
| `TextosParciais` | `PartialMessages` | tipo |
| `textosPtBR` | `messagesPtBR` | variavel |
| `TipoArquivo` | `FileKind` | tipo |
| `tipoDeArquivo` | `fileKind` | funcao |
| `TipoDeCampo` | `FieldType` | tipo |
| `TipoPeriodo` | `PeriodType` | tipo |
| `TIPOS_CAMPO` | `FIELD_TYPES` | constante |
| `TIPOS_DE_CAMPO` | `FIELD_TYPE_LIST` | constante |
| `TIPOS_PESSOA` | `PERSON_TYPES` | constante |
| `tituloDeEntidade` | `entityTitle` | funcao |
| `Uf` | `BrState` | interface |
| `UF_SIGLAS` | `BR_STATE_CODES` | constante |
| `useBuscaAssincrona` | `useAsyncSearch` | funcao |
| `useCampoIds` | `useFieldIds` | funcao |
| `useConfirmacao` | `useConfirm` | funcao |
| `useIdioma` | `useLanguage` | funcao |
| `usePreferencias` | `usePreferences` | funcao |
| `usePreferenciasOpcional` | `useOptionalPreferences` | funcao |
| `useTextos` | `useMessages` | funcao |
| `useToast` | `useToast` | funcao |
| `useTrilha` | `useBreadcrumb` | funcao |
| `useValidacaoCampo` | `useFieldValidation` | funcao |
| `useValoresOcultos` | `useHiddenAmounts` | funcao |
| `UsuarioEstrutura` | `ShellUser` | interface |
| `validar` | `validate` | funcao |
| `validarSenha` | `validatePassword` | funcao |
| `validarTelefone` | `validatePhone` | funcao |
| `valorDoCampo` | `fieldValue` | variavel |
| `ValorGrafico` | `ChartValue` | tipo |
| `valorMonetarioPorExtenso` | `currencyToWords` | funcao |
| `variacaoPercentual` | `percentChange` | funcao |
| `VarianteAbas` | `TabsVariant` | tipo |
| `VarianteAcordeao` | `AccordionVariant` | tipo |
| `VisaoCalendario` | `CalendarView` | tipo |

### Props e campos

| Hoje | 1.0 | Onde (até 3) |
|---|---|---|
| `abas` | `tabs` | Textos, TextosParciais |
| `aberto` | `open` | ChatFlutuanteProps, DialogoArquivoProps, DialogoProps |
| `abertoInicial` | `defaultOpen` | ChatFlutuanteProps, ReferenciasProps |
| `abertos` | `open` | AcordeaoProps |
| `acao` | `action` | CabecalhoSecaoProps, CardPlanoProps, CardRecursoProps |
| `acoes` | `actions` | AbasProps, AlertaProps, CabecalhoPaginaProps |
| `acoesColuna` | `columnActions` | KanbanProps |
| `acoesExtras` | `extraActions` | CampoMensagemProps |
| `acoesPadrao` | `defaultActions` | FormProps |
| `agora` | `now` | CalendarioProps, CartaoKanbanProps, ListaTarefasProps |
| `alca` | `handle` | CartaoKanbanProps |
| `alerta` | `alert` | Textos, TextosParciais |
| `alinhamento` | `align` | AbasProps, CabecalhoSecaoProps, CardProps |
| `alinhamentoLegenda` | `legendAlign` | FiguraProps |
| `alinhamentoTelaGrande` | `largeScreenAlign` | MenuSuspensoProps |
| `alterado` | `changed` | FiltrosProps |
| `alternarTema` | `toggleTheme` | EstruturaSiteProps, Preferencias |
| `altura` | `height` | FotoProps, GraficoBarrasProps, GraficoBaseProps |
| `alturaCard` | `cardHeight` | ListaCardsProps |
| `alturaLista` | `listHeight` | PicklistProps |
| `alvo` | `target` | PicklistValor |
| `ambiente` | `environment` | EstruturaProps, TelaLoginProps |
| `ampliavel` | `zoomable` | FotoProps |
| `anexo` | `attachment` | Textos, TextosParciais |
| `anexos` | `attachments` | CampoMensagemProps, CartaoKanbanProps |
| `animacao` | `animation` | DialogoProps, GraficoBarrasProps, GraficoBaseProps |
| `animado` | `animated` | ProgressoProps |
| `aoAbrir` | `onOpen` | CartaoKanbanProps, ListaTarefasProps |
| `aoAdicionarArquivos` | `onFilesAdd` | CampoMensagemProps |
| `aoAdicionarCartao` | `onCardAdd` | KanbanProps |
| `aoAdicionarColuna` | `onColumnAdd` | KanbanProps |
| `aoAlterarEvento` | `onEventChange` | CalendarioProps |
| `aoAmpliar` | `onZoom` | FotoProps |
| `aoBuscar` | `onSearch` | BuscaProps, EstruturaProps |
| `aoCancelar` | `onCancel` | FormProps |
| `aoClicar` | `onClick` | CardConteudoProps, CardProps, IndicadorProps |
| `aoClicarDia` | `onDayClick` | CalendarioProps |
| `aoClicarEvento` | `onEventClick` | CalendarioProps |
| `aoClicarHorario` | `onTimeClick` | CalendarioProps |
| `aoClicarLinha` | `onRowClick` | TabelaProps |
| `aoClicarPrincipal` | `onMainClick` | MenuSuspensoProps |
| `aoConcluir` | `onComplete` | ListaTarefasProps |
| `aoConfirmarCodigo` | `onCodeConfirm` | TelaLoginProps |
| `aoConsultar` | `onSearch` | FiltrosProps |
| `aoEntrar` | `onLogin` | TelaLoginProps |
| `aoEnviar` | `onSend` | CampoMensagemProps |
| `aoEscolher` | `onSelect` | GraficoRoscaProps, InicioConversaProps, ListaConversasProps |
| `aoEscolherAcao` | `onActionSelect` | SeletorContextoProps |
| `aoEscolherAcaoColuna` | `onColumnActionSelect` | KanbanProps |
| `aoEscolherMenu` | `onMenuSelect` | FormProps |
| `aoEscolherMenuDesenvolvimento` | `onDevMenuSelect` | EstruturaProps |
| `aoEscolherMenuUsuario` | `onUserMenuSelect` | EstruturaProps |
| `aoEscolherNotificacao` | `onNotificationSelect` | EstruturaProps |
| `aoExcluir` | `onDelete` | ListaConversasProps |
| `aoExcluirColuna` | `onColumnDelete` | KanbanProps |
| `aoFalhar` | `onFail` | VisualizadorArquivoProps |
| `aoFechar` | `onClose` | AlertaProps, CardProps, DialogoArquivoProps |
| `aoFixar` | `onPin` | ListaConversasProps |
| `aoInscrever` | `onSubscribe` | NewsletterProps |
| `aoLimpar` | `onClear` | FiltrosProps |
| `aoMarcar` | `onCheck` | ItemListaProps |
| `aoMudar` | `onChange` | AbasProps, AcordeaoProps, AvaliacaoProps |
| `aoMudarAberto` | `onOpenChange` | ChatFlutuanteProps |
| `aoMudarIdioma` | `onLanguageChange` | ProvedorPreferenciasProps |
| `aoMudarIndice` | `onIndexChange` | DialogoArquivoProps, FotoProps |
| `aoMudarMes` | `onMonthChange` | MiniCalendarioProps |
| `aoMudarPagina` | `onPageChange` | PaginacaoProps |
| `aoMudarPeriodo` | `onPeriodChange` | CalendarioProps |
| `aoMudarSelecao` | `onSelectionChange` | TabelaProps |
| `aoMudarTamanho` | `onSizeChange` | PaginacaoProps |
| `aoMudarTermo` | `onTermChange` | BuscaProps |
| `aoNavegar` | `onNavigate` | BuscaProps, EstruturaProps, EstruturaSiteProps |
| `aoNova` | `onNew` | ListaConversasProps |
| `aoOrdenar` | `onSort` | TabelaProps |
| `aoParar` | `onStop` | CampoMensagemProps |
| `aoPassar` | `onHover` | AvaliacaoProps |
| `aoPesquisar` | `onSearch` | CampoPesquisaProps |
| `aoRecarregar` | `onReload` | ListaCardsProps, TabelaProps |
| `aoRecolherColuna` | `onColumnCollapse` | KanbanProps |
| `aoRemover` | `onRemove` | ChipProps, FiltroAplicado |
| `aoRemoverAnexo` | `onAttachmentRemove` | CampoMensagemProps |
| `aoRenomear` | `onRename` | ListaConversasProps |
| `aoRenomearColuna` | `onColumnRename` | KanbanProps |
| `aoReordenar` | `onReorder` | ListaTarefasProps |
| `aoSalvar` | `onSave` | FormProps |
| `aoSelecionarHorario` | `onTimeSelect` | CalendarioProps |
| `aoSoltar` | `onDrop` | KanbanProps, QuadroArrastavelProps |
| `aoSoltarColuna` | `onColumnDrop` | KanbanProps, QuadroArrastavelProps |
| `aoTentarNovamente` | `onRetry` | MensagemProps |
| `aoVoltar` | `onBack` | AbasProps |
| `aparencia` | `appearance` | AlertaProps, BadgeProps, BalaoProps |
| `aplicados` | `applied` | FiltrosProps |
| `apresentacao` | `intro` | TelaLoginProps |
| `arquivo` | `file` | VisualizadorArquivoProps |
| `arquivoDe` | `getFile` | CampoAnexoRef |
| `arquivos` | `files` | DialogoArquivoProps |
| `arranjo` | `layout` | FormProps |
| `arrastar` | `drag` | CarrosselProps |
| `atalho` | `shortcut` | BuscaProps |
| `atalhos` | `shortcuts` | NavegadorPeriodoProps |
| `ate` | `until` | FaixaGrafico, Periodo, RegraRepeticao |
| `ativa` | `active` | AbasProps, ListaConversasProps |
| `ativo` | `active` | ItemListaProps, ItemMenuSuspenso, OpcoesBuscaAssincrona |
| `atraso` | `delay` | CampoBuscaProps, DicaProps, OpcoesBuscaAssincrona |
| `atualizando` | `refreshing` | ListaCardsProps, TabelaProps |
| `automatico` | `autoplay` | CarrosselProps |
| `autor` | `author` | CitacaoProps, MensagemProps |
| `avaliacao` | `rating` | Textos, TextosParciais |
| `avatares` | `avatars` | Textos, TextosParciais |
| `avisar` | `notify` | Confirmar |
| `aviso` | `warning` | CampoAnexoProps, CampoBaseProps, CampoBuscaProps |
| `avisoLateral` | `sidebarNotice` | EstruturaSiteProps |
| `barras` | `bars` | GraficoCombinadoProps |
| `bloco` | `block` | BotaoOcultarValoresProps, BotaoProps |
| `bloqueante` | `blocking` | CarregandoProps |
| `boasVindas` | `welcome` | Textos, TextosParciais |
| `borda` | `border` | CardProps |
| `botaoFechar` | `closeButton` | AlertaProps |
| `botaoLimpar` | `clearButton` | CampoSelectMultiploProps, CampoSelectProps, CampoTipoPessoaProps |
| `busca` | `search` | EstruturaProps, ListaConversasProps, Textos |
| `buscar` | `search` | CampoBuscaProps, OpcoesBuscaAssincrona |
| `buscarPorUf` | `searchByState` | CampoCidadeProps |
| `cabecalho` | `header` | AbasProps |
| `cabecalhoColuna` | `columnHeader` | QuadroArrastavelProps |
| `caixaAlta` | `uppercase` | MetaTipoCampo |
| `calendario` | `calendar` | Textos, TextosParciais |
| `campo` | `field` | ChipProps, Coluna, ConversaProps |
| `campos` | `fields` | Textos, TextosParciais |
| `cantos` | `corners` | FiguraProps, ImagemProps |
| `capa` | `cover` | CartaoKanbanProps |
| `cargo` | `role` | BoasVindasProps, CardDepoimentoProps, UsuarioEstrutura |
| `carregando` | `loading` | AcaoLinhaProps, BotaoOcultarValoresProps, BotaoProps |
| `carrossel` | `carousel` | Textos, TextosParciais |
| `casas` | `decimals` | OpcoesPercentual |
| `categoria` | `category` | CabecalhoPaginaProps, EventoCalendario |
| `centavos` | `cents` | OpcoesMoeda, ValorProps |
| `centro` | `center` | GraficoRoscaProps |
| `chamada` | `tagline` | ApresentacaoLogin |
| `chat` | `chatWidget` | Textos, TextosParciais |
| `chave` | `key` | CampoBuscaProps, EixoXGrafico, ListaCardsProps |
| `chaveCor` | `colorKey` | GraficoRoscaProps |
| `chaveDestaque` | `accentKey` | GraficoDispersaoProps |
| `chaveRotulo` | `labelKey` | GraficoDispersaoProps, GraficoRoscaProps |
| `chaveValor` | `valueKey` | GraficoRoscaProps |
| `chaveX` | `xKey` | GraficoDispersaoProps |
| `chaveY` | `yKey` | GraficoDispersaoProps |
| `cidade` | `city` | Textos, TextosParciais |
| `citacao` | `quote` | Textos, TextosParciais |
| `classeColuna` | `columnClass` | QuadroArrastavelProps |
| `codigo` | `code` | BlocoCodigoProps, TelaErroProps, Textos |
| `colorir` | `colorize` | ValorProps |
| `coluna` | `column` | CelulaMapaCalor, PosicaoQuadro, SoltarColuna |
| `colunas` | `columns` | FormSecaoProps, KanbanProps, MapaCalorProps |
| `colunasArrastaveis` | `draggableColumns` | QuadroArrastavelProps |
| `comBusca` | `withSearch` | CampoSelectMultiploProps, CampoSelectProps, CampoTipoPessoaProps |
| `comentarios` | `comments` | CartaoKanbanProps |
| `compacto` | `compact` | OpcoesMoeda, SeletorContextoProps, SeloPrioridadeProps |
| `complementosTopbar` | `topbarExtras` | EstruturaProps |
| `comum` | `common` | Textos, TextosParciais |
| `concluida` | `done` | TarefaLista |
| `concluido` | `done` | CartaoKanbanProps, SeloPrazoProps |
| `confiarDispositivo` | `trustDevice` | TelaLoginProps |
| `confirmacao` | `confirm` | Textos, TextosParciais |
| `consultando` | `searching` | FiltrosProps |
| `contador` | `counter` | CampoTextareaProps |
| `conteudo` | `content` | BalaoProps, ComBadgeProps |
| `contexto` | `context` | EstruturaProps, Textos, TextosParciais |
| `controles` | `controls` | CarrosselProps |
| `conversa` | `chat` | Textos, TextosParciais |
| `copiavel` | `copyable` | BlocoCodigoProps, MensagemProps |
| `cor` | `color` | AcordeaoProps, BadgeProps, BalaoProps |
| `corpoSemEspaco` | `noBodyPadding` | CardProps |
| `dados` | `data` | GraficoBarrasProps, GraficoCombinadoProps, GraficoDispersaoProps |
| `data` | `date` | CalendarioProps, ItemConversa |
| `dataInicial` | `defaultDate` | CalendarioProps |
| `de` | `from` | FaixaGrafico, Periodo, ReordenarTarefa |
| `definirDensidade` | `setDensity` | Preferencias |
| `definirIdioma` | `setLanguage` | Preferencias |
| `definirTema` | `setTheme` | Preferencias |
| `densidade` | `density` | Preferencias |
| `densidadeInicial` | `defaultDensity` | ProvedorPreferenciasProps |
| `desabilitada` | `disabled` | AbaProps, Opcao, OpcaoAlternancia |
| `desabilitado` | `disabled` | CampoMensagemProps, ItemAcordeaoProps, ItemListaProps |
| `descricao` | `description` | ApresentacaoLogin, CabecalhoSecaoProps, CardPlanoProps |
| `deslocamento` | `offset` | MenuSuspensoProps |
| `destaque` | `featured` | CardPlanoProps, Coluna, MiniCalendarioProps |
| `destaques` | `highlights` | ApresentacaoLogin |
| `destrutivo` | `destructive` | ItemMenu, ItemMenuSuspenso |
| `detalhe` | `detail` | ItemListaNumerada, ItemReferencia, OpcoesToast |
| `detalhes` | `details` | CardProps |
| `diaInteiro` | `allDay` | EventoCalendario, RascunhoCalendario |
| `dias` | `days` | Prazo |
| `diasSemana` | `weekdays` | RegraRepeticao |
| `dica` | `tooltip` | BotaoOcultarValoresProps, BotaoProps, CampoAnexoProps |
| `direcao` | `direction` | MenuSuspensoProps, Ordenacao |
| `dispensavel` | `dismissible` | AlertaProps, CardProps, DialogoProps |
| `disposicao` | `layout` | DetalhesProps, FiltroPilulasProps |
| `distribuicao` | `distribution` | BarraBotoesProps |
| `divergente` | `diverging` | GraficoBarrasProps |
| `dividido` | `split` | MenuSuspensoProps |
| `divisorAntes` | `dividerBefore` | ItemMenu |
| `duracao` | `duration` | OpcoesToast |
| `editar` | `edit` | Entidade |
| `eixo` | `axis` | ReferenciaGrafico, SerieGrafico |
| `eixoX` | `xAxis` | GraficoBarrasProps, GraficoCombinadoProps, GraficoDispersaoProps |
| `eixoY` | `yAxis` | GraficoBarrasProps, GraficoCombinadoProps, GraficoDispersaoProps |
| `eixoYDireito` | `rightYAxis` | GraficoCombinadoProps |
| `emBreve` | `soonDays` | SeloPrazoProps |
| `embutida` | `embedded` | PaginacaoProps |
| `entidade` | `entity` | FormProps, Textos, TextosParciais |
| `entrada` | `animateIn` | ProgressoProps |
| `err` | `danger` | ApiToast |
| `erro` | `error` | AnexoMensagem, CampoAnexoProps, CampoBaseProps |
| `escuro` | `dark` | CarrosselProps, MenuSuspensoProps, Preferencias |
| `espaco` | `spacing` | SecaoSiteProps |
| `espessura` | `thickness` | GraficoRoscaProps |
| `estado` | `state` | MensagemProps |
| `estados` | `states` | Textos, TextosParciais |
| `estrutura` | `shell` | Textos, TextosParciais |
| `etiqueta` | `tag` | ProgressoProps |
| `etiquetas` | `tags` | CardConteudoProps, CartaoKanbanProps, TarefaLista |
| `eventos` | `events` | CalendarioProps |
| `excecoes` | `exceptions` | RegraRepeticao |
| `exibicao` | `display` | CampoUfMultiploProps, CampoUfProps |
| `exigirDigito` | `requireDigit` | PoliticaSenha |
| `exigirMaiuscula` | `requireUppercase` | PoliticaSenha |
| `exigirMinuscula` | `requireLowercase` | PoliticaSenha |
| `exigirSimbolo` | `requireSymbol` | PoliticaSenha |
| `faixas` | `bands` | GraficoLinhaProps |
| `fechamento` | `closeOn` | MenuSuspensoProps |
| `fechar` | `close` | ApiToast |
| `feitas` | `done` | ContagemSubtarefas |
| `ferramentas` | `tools` | CardProps |
| `filhos` | `children` | ItemNav |
| `filtro` | `filter` | KanbanProps, ListaTarefasProps, PicklistProps |
| `filtros` | `filters` | Textos, TextosParciais |
| `fim` | `end` | EventoCalendario, IntervaloHorario, ItemListaProps |
| `fixada` | `pinned` | ItemConversa |
| `fixo` | `fixed` | EventoCalendario |
| `focavel` | `focusable` | ChipProps |
| `fonte` | `source` | CitacaoProps, PicklistValor |
| `forca` | `strength` | CampoSenhaProps |
| `formatar` | `format` | EixoGrafico, EixoXGrafico, GraficoRoscaProps |
| `formato` | `format` | AlertaProps, AvatarProps, BadgeProps |
| `forte` | `strong` | ValorProps |
| `foto` | `photo` | AvatarProps, BoasVindasProps, CardDepoimentoProps |
| `fotos` | `photos` | FotoProps |
| `fracao` | `fraction` | OpcoesPercentual |
| `frequencia` | `frequency` | RegraRepeticao |
| `fundo` | `background` | SecaoSiteProps |
| `gatilho` | `trigger` | BalaoProps, MenuSuspensoProps |
| `gerando` | `generating` | CampoMensagemProps |
| `girar` | `rotate` | IconeProps |
| `grafico` | `chart` | Textos, TextosParciais |
| `grupo` | `group` | AbaProps |
| `hoje` | `today` | CalendarioProps, ListaConversasProps, MiniCalendarioProps |
| `hora` | `time` | MensagemProps |
| `horaFim` | `endTime` | CalendarioProps |
| `horaInicio` | `startTime` | CalendarioProps |
| `icone` | `icon` | AbaProps, AcaoLinhaProps, AcordeaoProps |
| `iconeAceitar` | `acceptIcon` | OpcoesAviso, OpcoesConfirmacao |
| `iconeAcima` | `iconOnTop` | AbasProps |
| `iconeDestacado` | `highlightedIcon` | BotaoOcultarValoresProps, BotaoProps |
| `icones` | `icons` | ModeloTrilha, TrilhaProps |
| `identidade` | `brand` | AbasProps, FormProps |
| `identificador` | `identifier` | TelaLoginProps |
| `idioma` | `language` | OpcoesMoeda, OpcoesPercentual, Preferencias |
| `idiomaInicial` | `defaultLanguage` | ProvedorPreferenciasProps |
| `idiomas` | `languages` | EstruturaProps, SeletorIdiomaProps |
| `imagem` | `image` | SlideCarrossel |
| `inclinacao` | `slope` | RegressaoLinear |
| `indicadores` | `indicators` | CarrosselProps |
| `indice` | `index` | DialogoArquivoProps, FotoProps, PosicaoQuadro |
| `iniciais` | `initials` | AvatarProps, UsuarioEstrutura |
| `inicio` | `start` | EventoCalendario, IntervaloHorario, ItemListaProps |
| `inicioSemana` | `weekStart` | CalendarioProps, MiniCalendarioProps |
| `instrucaoCodigo` | `codeInstruction` | TelaLoginProps |
| `intercepto` | `intercept` | RegressaoLinear |
| `intervalo` | `range` | CarrosselProps, RegraRepeticao, SlideCarrossel |
| `itens` | `items` | CardPlanoProps, ColunaArrastavel, ColunaKanban |
| `itensMenu` | `menuItems` | BuscaProps |
| `lado` | `side` | ChatFlutuanteProps |
| `largura` | `width` | BalaoProps, Coluna, FiguraProps |
| `larguraColuna` | `columnWidth` | KanbanProps, QuadroArrastavelProps |
| `larguraMaxima` | `maxWidth` | ConversaProps |
| `larguraMenu` | `menuWidth` | MenuSuspensoProps |
| `larguraMin` | `minWidth` | ListaCardsProps |
| `lateral` | `aside` | CardConteudoProps, DestaqueSiteProps |
| `legenda` | `legend` | FiguraProps, FormSecaoProps, GraficoBarrasProps |
| `legendaEscala` | `scaleLegend` | MapaCalorProps |
| `leitura` | `readOnly` | Entidade |
| `limite` | `limit` | ColunaKanban |
| `limpavel` | `clearable` | AvaliacaoProps |
| `linguagem` | `language` | BlocoCodigoProps |
| `linha` | `row` | CelulaMapaCalor |
| `linhas` | `rows` | GraficoCombinadoProps, MapaCalorProps |
| `linhasMaximas` | `maxRows` | CampoMensagemProps |
| `linkSenha` | `passwordLink` | TelaLoginProps |
| `listaTarefas` | `taskList` | Textos, TextosParciais |
| `maiuscula` | `uppercase` | CampoTelefoneProps, CampoTextoProps, Coluna |
| `marca` | `brand` | EstruturaProps, EstruturaSiteProps, TelaErroProps |
| `marcacao` | `checkbox` | ItemListaProps |
| `marcado` | `checked` | ItemListaProps |
| `marcador` | `marker` | ProgressoProps |
| `marcados` | `checked` | MiniCalendarioProps |
| `marcos` | `milestones` | ProgressoProps |
| `mascara` | `mask` | CampoTextoProps, MetaTipoCampo |
| `maxCaracteres` | `maxChars` | CampoMensagemProps |
| `maxFatias` | `maxSlices` | GraficoRoscaProps |
| `maximo` | `max` | EixoGrafico, MapaCalorProps |
| `maxPorDia` | `maxPerDay` | CalendarioProps |
| `maxTamanho` | `maxSize` | CampoAnexoProps |
| `mensagem` | `message` | AlertaProps, CarregandoProps, OpcoesAviso |
| `mensagemSucesso` | `successMessage` | NewsletterProps |
| `mensagens` | `messages` | AvaliacaoProps |
| `menuAtivo` | `activeMenu` | FormProps |
| `menuDesenvolvimento` | `devMenu` | EstruturaProps |
| `menuTitulo` | `menuTitle` | FormProps |
| `menuUsuario` | `userMenu` | EstruturaProps |
| `midia` | `media` | AlertaProps, CardConteudoProps, CardProps |
| `miniatura` | `thumbnail` | Anexo, EntradaFoto, FiguraProps |
| `minimo` | `min` | CampoAnexoProps, CampoBuscaProps, EixoGrafico |
| `modelo` | `variant` | TelaLoginProps, ToastProps |
| `modeloTrilha` | `breadcrumbTemplate` | EstruturaProps |
| `modo` | `mode` | FormProps |
| `moeda` | `currency` | CardPlanoProps, OpcoesMoeda, ValorProps |
| `mostrar` | `show` | ApiToast |
| `mostrarRotulo` | `showLabel` | GiradorProps |
| `mostrarUnico` | `showSingle` | TrilhaProps |
| `mostrarValor` | `showValue` | ProgressoProps |
| `msgId` | `messageId` | CampoProps |
| `multiplo` | `multiple` | AcordeaoProps, GrupoAlternanciaProps |
| `naoLida` | `unread` | Notificacao |
| `naoLidas` | `unread` | ChatFlutuanteProps |
| `nivel` | `level` | CabecalhoSecaoProps, CardConteudoProps, CardRecursoProps |
| `nome` | `name` | Anexo, AnexoMensagem, AvatarProps |
| `nomeItem` | `itemName` | KanbanProps, QuadroArrastavelProps |
| `nota` | `rating` | CardDepoimentoProps, GraficoDispersaoProps |
| `notificacoes` | `notifications` | EstruturaProps |
| `novo` | `new` | Entidade |
| `numerada` | `numbered` | ListaProps |
| `numero` | `number` | CardRecursoProps, PlacaProps |
| `obrigatorio` | `required` | CampoBaseProps, CampoBuscaProps, CampoCidadeProps |
| `oculto` | `hidden` | ValorProps |
| `ocultosInicial` | `defaultHidden` | ProvedorValoresProps |
| `ocupado` | `busy` | BuscaProps |
| `ok` | `success` | ApiToast |
| `opcoes` | `options` | CampoSelectMultiploProps, CampoSelectProps, EscolhaProps |
| `ordenacao` | `sort` | TabelaProps |
| `ordenavel` | `sortable` | Coluna |
| `orientacao` | `orientation` | AbasProps, GraficoBarrasProps, GrupoAlternanciaProps |
| `padraoAbertos` | `defaultOpenItems` | AcordeaoProps |
| `pagina` | `page` | PaginacaoProps |
| `paginacao` | `pagination` | ListaCardsProps, TabelaProps, Textos |
| `painel` | `panel` | AbasProps |
| `para` | `to` | ReordenarTarefa, SoltarColuna, SoltarItem |
| `paraDetalhe` | `toDetail` | CampoBuscaProps |
| `paraRotulo` | `toLabel` | CampoBuscaProps, PicklistProps |
| `passo` | `step` | AvaliacaoProps |
| `pendencias` | `pendingCount` | FormProps, ItemMenuForm |
| `pendentes` | `pendingCount` | AbaProps |
| `periodo` | `period` | AtalhoPeriodo, CardPlanoProps, Textos |
| `personalizado` | `custom` | NavegadorPeriodoProps |
| `pessoas` | `people` | GrupoAvataresProps |
| `placeholderBusca` | `searchPlaceholder` | EstruturaProps |
| `podeSoltar` | `canDrop` | KanbanProps, QuadroArrastavelProps |
| `politica` | `policy` | CampoSenhaProps |
| `ponto` | `dot` | ComBadgeProps |
| `pontos` | `points` | GraficoCombinadoProps, GraficoLinhaProps |
| `posicao` | `position` | BalaoProps, ComBadgeProps, DialogoProps |
| `posicaoAcoes` | `actionsPosition` | AlertaProps, FormProps |
| `posicaoBarra` | `barPosition` | AbasProps |
| `posicaoIcone` | `iconPosition` | AcordeaoProps, BotaoOcultarValoresProps, BotaoProps |
| `posicaoLegenda` | `legendPosition` | GraficoRoscaProps |
| `posicaoMidia` | `mediaPosition` | CardProps |
| `preco` | `price` | CardPlanoProps |
| `prefixo` | `prefix` | CampoTelefoneProps, CampoTextoProps |
| `pressionado` | `pressed` | BotaoProps |
| `prioridade` | `priority` | CartaoKanbanProps, SeloPrioridadeProps, TarefaLista |
| `progresso` | `progress` | AnexoMensagem |
| `proporcao` | `ratio` | CarrosselProps, FiguraProps, ImagemProps |
| `quadro` | `board` | Textos, TextosParciais |
| `quebrarLinhas` | `wrapLines` | BlocoCodigoProps |
| `rascunho` | `draft` | CalendarioProps |
| `realce` | `highlight` | DestaqueSiteProps |
| `recarregar` | `reload` | ItemBusca, ItemNav, Marca |
| `recolhida` | `collapsed` | ColunaArrastavel, ColunaKanban |
| `recolhidoInicial` | `defaultCollapsed` | CardProps |
| `recolhivel` | `collapsible` | CardProps |
| `redes` | `social` | RodapeSiteProps |
| `referencia` | `reference` | MenuSuspensoProps |
| `referencias` | `references` | GraficoBarrasProps, GraficoCombinadoProps, GraficoLinhaProps |
| `registros` | `rows` | TabelaProps |
| `regressao` | `regression` | GraficoDispersaoProps |
| `remover` | `remove` | Confirmar |
| `renderCartao` | `renderCard` | KanbanProps |
| `reordenar` | `reorder` | PicklistProps |
| `repete` | `recurrence` | EventoCalendario |
| `responsaveis` | `assignees` | CartaoKanbanProps, TarefaLista |
| `responsiva` | `responsive` | ImagemProps |
| `resumo` | `summary` | CardConteudoProps |
| `revelavel` | `revealable` | CampoSenhaProps |
| `riscado` | `strikethrough` | ValorProps |
| `rodape` | `footer` | CardConteudoProps, CardProps, DialogoProps |
| `rodapeColuna` | `columnFooter` | QuadroArrastavelProps |
| `rodapeSidebar` | `sidebarFooter` | EstruturaProps |
| `rolagem` | `scroll` | DialogoProps |
| `rota` | `route` | ItemBusca, ItemNav, ItemSite |
| `rotaAtual` | `currentRoute` | EstruturaProps, EstruturaSiteProps |
| `rotulo` | `label` | AbaProps, AbasProps, AcaoLinhaProps |
| `rotuloAceitar` | `acceptLabel` | OpcoesAviso, OpcoesConfirmacao, OpcoesRemocao |
| `rotuloAlvo` | `targetLabel` | PicklistProps |
| `rotuloBotao` | `buttonLabel` | CampoPesquisaProps, ChatFlutuanteProps, NewsletterProps |
| `rotuloCopiar` | `copyLabel` | MensagemProps |
| `rotuloDestaque` | `accentLabel` | CardPlanoProps, GraficoDispersaoProps |
| `rotuloEnviando` | `sendingLabel` | MensagemProps |
| `rotuloEnviar` | `sendLabel` | CampoMensagemProps |
| `rotuloFonte` | `sourceLabel` | PicklistProps |
| `rotuloGerando` | `generatingLabel` | MensagemProps |
| `rotuloIrParaFim` | `goToEndLabel` | ConversaProps |
| `rotuloLinhas` | `rowsLabel` | MapaCalorProps |
| `rotuloMostrarMais` | `showMoreLabel` | ReferenciasProps |
| `rotuloMostrarMenos` | `showLessLabel` | ReferenciasProps |
| `rotuloNova` | `newLabel` | ListaConversasProps |
| `rotuloOutros` | `othersLabel` | GraficoRoscaProps |
| `rotuloParar` | `stopLabel` | CampoMensagemProps |
| `rotuloPontos` | `pointsLabel` | GraficoDispersaoProps |
| `rotuloRecusar` | `rejectLabel` | OpcoesConfirmacao, OpcoesRemocao |
| `rotuloRegressao` | `regressionLabel` | GraficoDispersaoProps |
| `rotuloSalvar` | `saveLabel` | FormProps |
| `rotulosNasBarras` | `labelsOnBars` | GraficoBarrasProps |
| `rotuloTentarNovamente` | `retryLabel` | MensagemProps |
| `salvando` | `saving` | FormProps |
| `segmentos` | `segments` | ProgressoProps |
| `selecao` | `selection` | TabelaProps |
| `selecionada` | `selected` | ListaTarefasProps |
| `selecionados` | `selected` | TabelaProps |
| `selo` | `eyebrowBadge` | DestaqueSiteProps |
| `semFoto` | `noPhoto` | FotoProps |
| `semSeta` | `noArrow` | MenuSuspensoProps |
| `semSimbolo` | `noSymbol` | OpcoesMoeda, ValorProps |
| `senha` | `password` | CredenciaisLogin, Textos, TextosParciais |
| `separado` | `separated` | AcordeaoProps |
| `separador` | `separator` | ModeloTrilha, TrilhaProps |
| `serie` | `series` | EventoCalendario |
| `severidade` | `severity` | AcaoLinhaProps, AlertaProps, BotaoOcultarValoresProps |
| `sigla` | `initials` | BoasVindasProps |
| `sinal` | `sign` | OpcoesMoeda, OpcoesPercentual, ValorProps |
| `situacao` | `status` | Prazo, TarefaLista |
| `sobreposto` | `overlay` | FotoProps |
| `sobretitulo` | `eyebrow` | CabecalhoSecaoProps, CardRecursoProps, DestaqueSiteProps |
| `solido` | `solid` | ItemListaProps |
| `sombra` | `shadow` | AlertaProps, BotaoOcultarValoresProps, BotaoProps |
| `somenteLeitura` | `readOnly` | AvaliacaoProps |
| `somenteOk` | `okOnly` | OpcoesConfirmacao |
| `subtarefas` | `subtasks` | CartaoKanbanProps, TarefaLista |
| `subtitulo` | `subtitle` | CardProps, ChatFlutuanteProps, DialogoProps |
| `sufixo` | `suffix` | CampoTelefoneProps, CampoTextoProps, NumeroSite |
| `sugestoes` | `suggestions` | InicioConversaProps |
| `tabela` | `table` | Textos, TextosParciais |
| `tamanho` | `size` | Anexo, AnexoMensagem, AvaliacaoProps |
| `tamanhoOpcoes` | `optionsSize` | PaginacaoProps |
| `tarefa` | `task` | ReordenarTarefa |
| `tarefas` | `tasks` | ListaTarefasProps |
| `tela` | `fullScreen` | TelaErroProps |
| `telaCheia` | `fullScreen` | CardProps |
| `telaCheiaAbaixo` | `fullScreenBelow` | DialogoProps |
| `tema` | `theme` | Preferencias |
| `temaInicial` | `defaultTheme` | ProvedorPreferenciasProps |
| `tempo` | `time` | Notificacao, Textos, TextosParciais |
| `tendencia` | `trend` | IndicadorProps |
| `texto` | `text` | CardDepoimentoProps, DicaProps, SugestaoConversa |
| `textoCopia` | `copyText` | MensagemProps |
| `textoOcupado` | `busyText` | AvaliacaoProps |
| `textos` | `messages` | ProvedorPreferenciasProps |
| `textoVazio` | `emptyText` | CalendarioProps, GraficoBarrasProps, GraficoBaseProps |
| `tipo` | `type` | Anexo, AnexoMensagem, CampoTelefoneProps |
| `titulo` | `title` | AbasProps, AlertaProps, ApresentacaoLogin |
| `tom` | `tone` | AvatarProps, DialogoProps |
| `topo` | `top` | DestaqueSiteProps |
| `tracejada` | `dashed` | SerieGrafico |
| `transicao` | `transition` | CarrosselProps |
| `trecho` | `excerpt` | ItemReferencia |
| `trilha` | `breadcrumb` | CabecalhoPaginaProps, FormProps, ItemBusca |
| `trilhaColorida` | `coloredTrack` | ProgressoProps |
| `ultimoAcesso` | `lastAccess` | BoasVindasProps |
| `unidade` | `unit` | EixoGrafico, MapaCalorProps |
| `usuario` | `user` | CredenciaisLogin, EstruturaProps |
| `validacao` | `validation` | Textos, TextosParciais |
| `validar` | `validate` | CampoSenhaProps, CampoTelefoneProps, CampoTextoProps |
| `valor` | `value` | AbaProps, AvaliacaoProps, CampoAnexoProps |
| `valores` | `values` | MapaCalorProps, MinigraficoProps |
| `variacao` | `change` | IndicadorProps |
| `variacaoBoa` | `goodChange` | IndicadorProps |
| `variante` | `variant` | AbasProps, AcordeaoProps, BotaoFecharProps |
| `vazio` | `empty` | ConversaProps |
| `vazioAcoes` | `emptyActions` | ListaCardsProps, ListaTarefasProps, TabelaProps |
| `vazioDescricao` | `emptyDescription` | KanbanProps, ListaCardsProps, ListaTarefasProps |
| `vazioIcone` | `emptyIcon` | ListaCardsProps, TabelaProps |
| `vazioTexto` | `emptyText` | CampoBuscaProps |
| `vazioTitulo` | `emptyTitle` | KanbanProps, ListaCardsProps, ListaTarefasProps |
| `vencimento` | `dueDate` | CartaoKanbanProps, SeloPrazoProps, TarefaLista |
| `verDados` | `viewData` | GraficoBarrasProps, GraficoBaseProps, GraficoCombinadoProps |
| `versao` | `version` | EstruturaProps |
| `vezes` | `times` | RegraRepeticao |
| `visao` | `view` | PeriodoCalendario |
| `visaoInicial` | `defaultView` | CalendarioProps |
| `visivel` | `visible` | QuadroArrastavelProps |
| `visoes` | `views` | CalendarioProps |
| `warn` | `warning` | ApiToast |
| `telefone` | `phone` |  |
| `placa` | `licensePlate` |  |
| `ocultos` | `hidden` |  |
| `alternar` | `toggle` |  |
| `definir` | `set` |  |
| `aoInteragir` | `onInteract` |  |
| `aoSair` | `onLeave` |  |
| `termo` | `term` |  |
| `setTermo` | `setTerm` |  |
| `resultados` | `results` |  |
| `curto` | `short` |  |
| `metodo` | `method` |  |
| `confirmar` | `confirm` |  |
| `valorMarcado` | `checkedValue` |  |
| `desmarcado` | `uncheckedValue` |  |
| `acaoBusca` | `searchAction` |  |
| `nomeBusca` | `searchName` |  |
| `preferencias` | `preferences` |  |
| `voltar` | `back` |  |
| `porPagina` | `perPage` |  |
| `parametroPorPagina` | `perPageParam` |  |
| `parametro` | `param` |  |
| `parametroDirecao` | `directionParam` |  |
| `paginador` | `paginator` |  |
| `nomeUsuario` | `identifierName` |  |
| `nomeSenha` | `passwordName` |  |
| `lembrar` | `remember` |  |

### Valores de prop

| Hoje | 1.0 |
|---|---|
| `abaixo` | `below` |
| `aberta` | `open` |
| `alta` | `high` |
| `alvo` | `target` |
| `amplo` | `wide` |
| `andamento` | `in-progress` |
| `anel` | `ring` |
| `ano` | `year` |
| `anual` | `yearly` |
| `arredondado` | `rounded` |
| `assistente` | `assistant` |
| `atrasado` | `overdue` |
| `atual` | `current` |
| `baixa` | `low` |
| `baixo` | `bottom` |
| `balao` | `popover` |
| `barra` | `bar` |
| `base-centro` | `bottom-center` |
| `base-direita` | `bottom-right` |
| `base-esquerda` | `bottom-left` |
| `blocos` | `blocks` |
| `bloqueada` | `locked` |
| `botao` | `button` |
| `cabecalho` | `header` |
| `caixa` | `box` |
| `campo` | `field` |
| `cartao` | `card` |
| `cartoes` | `cards` |
| `categoria` | `category` |
| `celular` | `mobile` |
| `centro` | `center` |
| `chassi` | `chassis` |
| `chave` | `switch` |
| `cheia` | `full` |
| `cima` | `top` |
| `circulo` | `circle` |
| `claro` | `light` |
| `classica` | `classic` |
| `clique` | `click` |
| `codigo` | `code` |
| `coluna` | `column` |
| `compacta` | `compact` |
| `compacto` | `compact` |
| `completo` | `full` |
| `concluida` | `done` |
| `confortavel` | `comfortable` |
| `conteudo` | `content` |
| `contida` | `contained` |
| `contorno` | `outline` |
| `corpo` | `body` |
| `critica` | `critical` |
| `data` | `date` |
| `dataHora` | `dateTime` |
| `dentro` | `inside` |
| `deslizar` | `slide` |
| `deslizar-baixo` | `slide-up` |
| `deslizar-direita` | `slide-right` |
| `despesa` | `expense` |
| `destaque` | `accent` |
| `dia` | `day` |
| `diaria` | `daily` |
| `direita` | `right` |
| `direito` | `right` |
| `divisor` | `divider` |
| `editar` | `edit` |
| `elevado` | `raised` |
| `em-breve` | `soon` |
| `entre` | `between` |
| `enviando` | `sending` |
| `err` | `danger` |
| `erro` | `error` |
| `escala` | `scale` |
| `escuro` | `dark` |
| `esmaecer` | `fade` |
| `espacosa` | `spacious` |
| `esquerda` | `left` |
| `esquerdo` | `left` |
| `esticar` | `resize` |
| `estreita` | `narrow` |
| `exigirDigito` | `requireDigit` |
| `exigirMaiuscula` | `requireUppercase` |
| `exigirMinuscula` | `requireLowercase` |
| `exigirSimbolo` | `requireSymbol` |
| `extragrande` | `xlarge` |
| `faixa` | `band` |
| `fantasma` | `ghost` |
| `fim` | `end` |
| `fixo` | `fixed` |
| `foco` | `focus` |
| `fonte` | `source` |
| `fora` | `outside` |
| `formulario` | `form` |
| `forte` | `strong` |
| `fraca` | `weak` |
| `fundo` | `background` |
| `gatilho` | `trigger` |
| `gerando` | `generating` |
| `girar-baixo` | `flip-up` |
| `girar-esquerda` | `rotate-left` |
| `girar-horizontal` | `rotate-horizontal` |
| `girar-vertical` | `rotate-vertical` |
| `grade` | `grid` |
| `gradiente` | `gradient` |
| `graf-1` | `chart-1` |
| `graf-2` | `chart-2` |
| `graf-3` | `chart-3` |
| `graf-4` | `chart-4` |
| `graf-5` | `chart-5` |
| `graf-6` | `chart-6` |
| `grande` | `large` |
| `herdar` | `inherit` |
| `hoje` | `today` |
| `hora` | `time` |
| `icone` | `icon` |
| `imagem` | `image` |
| `inferior-direita` | `bottom-right` |
| `inferior-esquerda` | `bottom-left` |
| `inicio` | `start` |
| `inverso` | `inverse` |
| `jornal` | `newspaper` |
| `justificado` | `justified` |
| `lado` | `side` |
| `lateral` | `side` |
| `leitura` | `view` |
| `linha` | `row` |
| `lista` | `list` |
| `listrada` | `striped` |
| `listrado` | `striped` |
| `livre` | `custom` |
| `mais` | `more` |
| `media` | `medium` |
| `medio` | `medium` |
| `meio-centro` | `middle-center` |
| `meio-direita` | `middle-right` |
| `meio-esquerda` | `middle-left` |
| `mensal` | `monthly` |
| `mes` | `month` |
| `minimo` | `min` |
| `mover` | `move` |
| `multipla` | `multiple` |
| `nenhum` | `none` |
| `neutra` | `neutral` |
| `neutro` | `neutral` |
| `no-prazo` | `on-time` |
| `novo` | `create` |
| `numero` | `number` |
| `ok` | `success` |
| `outro` | `other` |
| `padrao` | `default` |
| `pagina` | `page` |
| `pai` | `parent` |
| `passar` | `hover` |
| `passos` | `steps` |
| `pequena` | `small` |
| `pequeno` | `small` |
| `personalizado` | `custom` |
| `pilula` | `pill` |
| `pilulas` | `pills` |
| `placa` | `licensePlate` |
| `pontos` | `dots` |
| `preencher` | `fill` |
| `pri` | `primary` |
| `pulso` | `pulse` |
| `quadrado` | `square` |
| `quebrar` | `wrap` |
| `queda` | `fall` |
| `receita` | `income` |
| `responsiva` | `responsive` |
| `retangulo` | `rectangle` |
| `reto` | `square` |
| `rolar` | `scroll` |
| `secao` | `section` |
| `secundario` | `secondary` |
| `segmentado` | `segmented` |
| `sem-borda` | `no-border` |
| `semana` | `week` |
| `semanal` | `weekly` |
| `sempre` | `always` |
| `seta` | `arrow` |
| `sigla` | `abbr` |
| `simples` | `simple` |
| `sistema` | `system` |
| `solido` | `solid` |
| `suave` | `soft` |
| `sublinhado` | `underline` |
| `super-escala` | `super-scale` |
| `superficie` | `surface` |
| `superior-direita` | `top-right` |
| `superior-esquerda` | `top-left` |
| `telefone` | `phone` |
| `texto` | `text` |
| `titulo` | `title` |
| `todos` | `all` |
| `topo` | `top` |
| `topo-centro` | `top-center` |
| `topo-direita` | `top-right` |
| `topo-esquerda` | `top-left` |
| `translucido` | `translucent` |
| `trimestre` | `quarter` |
| `unica` | `single` |
| `usuario` | `user` |
| `vazia` | `empty` |
| `warn` | `warning` |
| `duplo` | `double` |
| `til` | `tilde` |
| `ponto` | `dot` |
| `linhas` | `striped` |

### Blocos de classe CSS

Cada classe é `kl-` + bloco + o resto traduzido palavra a palavra (a lista das 1.326 está em `migracao-1.0.json`).

| Hoje | 1.0 | Nota |
|---|---|---|
| `lp-abas` | `kl-tabs` |  |
| `lp-acao` | `kl-row-action` |  |
| `lp-acord` | `kl-accordion` |  |
| `lp-active` | `kl-active` |  |
| `lp-alerta` | `kl-alert` |  |
| `lp-amb` | `kl-env` |  |
| `lp-anexo` | `kl-attachment` |  |
| `lp-artigo` | `kl-article` |  |
| `lp-aside` | `kl-aside` |  |
| `lp-av` | `kl-avatar` |  |
| `lp-aval` | `kl-rating` |  |
| `lp-avatar` | `kl-user-avatar` | avatar do usuário na topbar (lp-av é o Avatar) |
| `lp-badge` | `kl-badge` |  |
| `lp-balao` | `kl-popover` |  |
| `lp-bandeira` | `kl-flag` |  |
| `lp-barra-btn` | `kl-toolbar-btn` |  |
| `lp-bell` | `kl-bell` |  |
| `lp-bloco-codigo` | `kl-code-block` |  |
| `lp-brand` | `kl-brand` |  |
| `lp-btn` | `kl-btn` |  |
| `lp-busca` | `kl-search` | CampoBusca (busca do campo) |
| `lp-busca-campo` | `kl-search-field` |  |
| `lp-bv` | `kl-welcome` |  |
| `lp-cab` | `kl-header` | CabecalhoPagina/CabecalhoSecao |
| `lp-cal` | `kl-calendar` |  |
| `lp-campo` | `kl-field` |  |
| `lp-campo-mensagem` | `kl-message-input` |  |
| `lp-card` | `kl-card` |  |
| `lp-cards` | `kl-card-list` | ListaCards |
| `lp-caret` | `kl-caret` |  |
| `lp-carr` | `kl-loading` | Carregando (não é carrossel) |
| `lp-carrossel` | `kl-carousel` |  |
| `lp-cartao` | `kl-kanban-card` | CartaoKanban |
| `lp-cc` | `kl-content-card` |  |
| `lp-chatf` | `kl-chat-widget` |  |
| `lp-chip` | `kl-chip` |  |
| `lp-citacao` | `kl-quote` |  |
| `lp-cm-search` | `kl-cmd-search` |  |
| `lp-col` | `kl-col` |  |
| `lp-com-badge` | `kl-with-badge` |  |
| `lp-conf` | `kl-confirm` |  |
| `lp-contador` | `kl-counter` |  |
| `lp-content` | `kl-content` |  |
| `lp-conversa` | `kl-chat` |  |
| `lp-conversa-lista` | `kl-chat-messages` |  |
| `lp-ctl` | `kl-ctl` |  |
| `lp-ctx` | `kl-context` |  |
| `lp-danger` | `kl-danger` |  |
| `lp-depo` | `kl-testimonial` |  |
| `lp-destaque` | `kl-hero` | DestaqueSite |
| `lp-det` | `kl-details` |  |
| `lp-dica` | `kl-tooltip` |  |
| `lp-dlg` | `kl-dialog` |  |
| `lp-erro` | `kl-error-screen` | TelaErro |
| `lp-esc` | `kl-choice` |  |
| `lp-escolha` | `kl-choice` |  |
| `lp-estrutura` | `kl-shell` |  |
| `lp-etiqueta` | `kl-tag` |  |
| `lp-faixa-cta` | `kl-cta-banner` |  |
| `lp-fb` | `kl-filter-bar` |  |
| `lp-fechar` | `kl-close` |  |
| `lp-ff` | `kl-filter-field` |  |
| `lp-figura` | `kl-figure` |  |
| `lp-filtros` | `kl-filters` |  |
| `lp-form` | `kl-form` |  |
| `lp-foto` | `kl-photo` |  |
| `lp-fsec` | `kl-form-section` |  |
| `lp-girador` | `kl-spinner` |  |
| `lp-graf` | `kl-chart` |  |
| `lp-grupo` | `kl-group` |  |
| `lp-grupo-btn` | `kl-btn-group` |  |
| `lp-ham` | `kl-ham` |  |
| `lp-has` | `kl-has` |  |
| `lp-ic` | `kl-ic` |  |
| `lp-icone` | `kl-icon` |  |
| `lp-idioma` | `kl-language` |  |
| `lp-img` | `kl-img` |  |
| `lp-ind` | `kl-stat` | Indicador |
| `lp-inds` | `kl-stats` |  |
| `lp-inicio-conv` | `kl-chat-welcome` |  |
| `lp-input` | `kl-input` |  |
| `lp-is` | `kl-is` |  |
| `lp-kanban` | `kl-kanban` |  |
| `lp-kb` | `kl-kanban` |  |
| `lp-layout` | `kl-layout` |  |
| `lp-lconv` | `kl-chat-list` |  |
| `lp-lista` | `kl-list` |  |
| `lp-lnum` | `kl-numbered-list` |  |
| `lp-login` | `kl-login` |  |
| `lp-main` | `kl-main` |  |
| `lp-marc` | `kl-check` |  |
| `lp-mensagem` | `kl-message` |  |
| `lp-menu` | `kl-menu` |  |
| `lp-menu-sus` | `kl-dropdown` |  |
| `lp-minical` | `kl-minical` |  |
| `lp-nav` | `kl-nav` |  |
| `lp-news` | `kl-newsletter` |  |
| `lp-no` | `kl-no` |  |
| `lp-notif` | `kl-notif` |  |
| `lp-numeros` | `kl-stats-bar` |  |
| `lp-ocultar` | `kl-hide` |  |
| `lp-pag` | `kl-pagination` |  |
| `lp-pb` | `kl-cmd-palette` | Busca (Ctrl K) |
| `lp-periodo` | `kl-period` |  |
| `lp-pesquisa` | `kl-search-input` | CampoPesquisa (site) |
| `lp-pick` | `kl-picklist` |  |
| `lp-pilula` | `kl-pill` |  |
| `lp-pilulas` | `kl-pills` |  |
| `lp-placa` | `kl-plate` |  |
| `lp-plano` | `kl-pricing` |  |
| `lp-prioridade` | `kl-priority` |  |
| `lp-profile` | `kl-profile` |  |
| `lp-prog` | `kl-progress` |  |
| `lp-quadro` | `kl-board` |  |
| `lp-recolhivel` | `kl-collapsible` |  |
| `lp-recurso` | `kl-feature` |  |
| `lp-referencias` | `kl-sources` |  |
| `lp-rodape` | `kl-footer` |  |
| `lp-rosca` | `kl-donut` |  |
| `lp-sel` | `kl-select` |  |
| `lp-senha` | `kl-password` |  |
| `lp-sidebar` | `kl-sidebar` |  |
| `lp-site` | `kl-site` |  |
| `lp-skel` | `kl-skeleton` |  |
| `lp-skip` | `kl-skip` |  |
| `lp-sobre` | `kl-overlay` | Dialogo (sobreposição) |
| `lp-sr` | `kl-sr` |  |
| `lp-status` | `kl-status` |  |
| `lp-sub` | `kl-sub` |  |
| `lp-sumario` | `kl-toc` |  |
| `lp-ta` | `kl-textarea` |  |
| `lp-tarefa` | `kl-task` |  |
| `lp-tarefas` | `kl-tasks` |  |
| `lp-tb` | `kl-tb` |  |
| `lp-tbl` | `kl-table` |  |
| `lp-toast` | `kl-toast` |  |
| `lp-toasts` | `kl-toasts` |  |
| `lp-topbar` | `kl-topbar` |  |
| `lp-trilha` | `kl-breadcrumb` |  |
| `lp-unread` | `kl-unread` |  |
| `lp-valor` | `kl-money` |  |
| `lp-vazio` | `kl-empty` |  |
| `lp-versao` | `kl-version` |  |
| `lp-visu` | `kl-viewer` |  |
| `lp-voltar` | `kl-back` |  |
| `lp-vp` | `kl-vp` |  |
| `lp-marc--chave` | `kl-check--switch` |  |

### Tokens CSS

| Hoje | 1.0 |
|---|---|
| `--ac-cor` | `--ac-color` |
| `--ac-solido` | `--ac-solid` |
| `--ac-tinta` | `--ac-tint` |
| `--acao` | `--action` |
| `--acento` | `--brand` |
| `--acento-borda` | `--brand-border` |
| `--acento-claro` | `--brand-light` |
| `--acento-suave` | `--brand-soft` |
| `--acento-tint` | `--brand-tint` |
| `--acionavel` | `--actionable` |
| `--alerta-linha` | `--alert-row` |
| `--av-fs` | `--avatar-fs` |
| `--av-obj` | `--avatar-obj` |
| `--aval-cor` | `--rating-color` |
| `--aval-tam` | `--rating-size` |
| `--aval-vazia` | `--rating-empty` |
| `--baixo` | `--down` |
| `--barra-base` | `--bar-base` |
| `--bl-borda` | `--bl-border` |
| `--bl-cor` | `--bl-color` |
| `--bl-fundo` | `--bl-background` |
| `--bl-seta` | `--bl-arrow` |
| `--bl-texto` | `--bl-text` |
| `--bl-tinta` | `--bl-tint` |
| `--btn-borda` | `--btn-border` |
| `--btn-fundo` | `--btn-background` |
| `--btn-fundo-hover` | `--btn-background-hover` |
| `--btn-tinta` | `--btn-tint` |
| `--btn-tinta-solida` | `--btn-tint-solid` |
| `--cal-escala` | `--cal-scale` |
| `--cal-hora` | `--cal-time` |
| `--cartao` | `--card` |
| `--chatf-margem` | `--chat-widget-margin` |
| `--cima` | `--up` |
| `--circulo` | `--circle` |
| `--claro` | `--light` |
| `--clicavel` | `--clickable` |
| `--color-acento` | `--color-brand` |
| `--color-destaque-fg` | `--color-accent-fg` |
| `--color-destaque-ink` | `--color-accent-ink` |
| `--color-err-bd` | `--color-danger-bd` |
| `--color-err-bg` | `--color-danger-bg` |
| `--color-err-fg` | `--color-danger-fg` |
| `--color-err-solid` | `--color-danger-solid` |
| `--color-ok-bd` | `--color-success-bd` |
| `--color-ok-bg` | `--color-success-bg` |
| `--color-ok-fg` | `--color-success-fg` |
| `--color-ok-solid` | `--color-success-solid` |
| `--color-on-pri` | `--color-on-primary` |
| `--color-pri` | `--color-primary` |
| `--color-pri-bd` | `--color-primary-bd` |
| `--color-pri-bg` | `--color-primary-bg` |
| `--color-pri-ink` | `--color-primary-ink` |
| `--color-site-escuro-ink` | `--color-site-dark-ink` |
| `--color-site-escuro-t2` | `--color-site-dark-t2` |
| `--color-site-escuro-t3` | `--color-site-dark-t3` |
| `--color-site-escuro-t4` | `--color-site-dark-t4` |
| `--color-warn-bd` | `--color-warning-bd` |
| `--color-warn-bg` | `--color-warning-bg` |
| `--color-warn-fg` | `--color-warning-fg` |
| `--color-warn-solid` | `--color-warning-solid` |
| `--contorno` | `--outline` |
| `--conversa-largura` | `--chat-width` |
| `--cor` | `--color` |
| `--cor-bd` | `--tone-bd` |
| `--cor-bg` | `--tone-bg` |
| `--cor-fg` | `--tone-fg` |
| `--cor-ink` | `--tone-ink` |
| `--cor-solid` | `--tone-solid` |
| `--cr-controle` | `--cr-control` |
| `--cr-sombra` | `--cr-shadow` |
| `--ct-cor` | `--ct-color` |
| `--dc-borda` | `--dc-border` |
| `--destaque` | `--accent` |
| `--destaque-fg` | `--accent-fg` |
| `--destaque-ink` | `--accent-ink` |
| `--dica-bg` | `--tooltip-bg` |
| `--dica-edge` | `--tooltip-edge` |
| `--dica-ink` | `--tooltip-ink` |
| `--direita` | `--right` |
| `--er-cor` | `--er-color` |
| `--er-cor-2` | `--er-color-2` |
| `--err-bd` | `--danger-bd` |
| `--err-bg` | `--danger-bg` |
| `--err-fg` | `--danger-fg` |
| `--err-solid` | `--danger-solid` |
| `--err-solid-hover` | `--danger-solid-hover` |
| `--escuro` | `--dark` |
| `--esquerda` | `--left` |
| `--ev-cor` | `--ev-color` |
| `--fantasma` | `--ghost` |
| `--fs-corpo` | `--fs-body` |
| `--fs-corpo-2` | `--fs-body-2` |
| `--fs-site-secao` | `--fs-site-section` |
| `--fs-site-titulo` | `--fs-site-title` |
| `--fs-titulo` | `--fs-title` |
| `--fs-titulo-secao` | `--fs-title-section` |
| `--gir-cor` | `--spinner-color` |
| `--grade` | `--grid` |
| `--gradiente` | `--gradient` |
| `--graf-1` | `--chart-1` |
| `--graf-2` | `--chart-2` |
| `--graf-3` | `--chart-3` |
| `--graf-4` | `--chart-4` |
| `--graf-5` | `--chart-5` |
| `--graf-6` | `--chart-6` |
| `--graf-eixo` | `--chart-axis` |
| `--graf-faixa` | `--chart-band` |
| `--graf-grade` | `--chart-grid` |
| `--graf-neg` | `--chart-neg` |
| `--graf-pos` | `--chart-pos` |
| `--graf-seq-1` | `--chart-seq-1` |
| `--graf-seq-2` | `--chart-seq-2` |
| `--graf-seq-3` | `--chart-seq-3` |
| `--graf-seq-4` | `--chart-seq-4` |
| `--graf-seq-5` | `--chart-seq-5` |
| `--graf-texto` | `--chart-text` |
| `--ink-on-err` | `--ink-on-danger` |
| `--ink-on-ok` | `--ink-on-success` |
| `--ink-on-warn` | `--ink-on-warning` |
| `--interativo` | `--interactive` |
| `--kb-cor` | `--kanban-color` |
| `--li-cor` | `--li-color` |
| `--li-fundo` | `--li-background` |
| `--li-tinta` | `--li-tint` |
| `--lp-cab-h` | `--kl-head-h` |
| `--lp-font-mono` | `--kl-font-mono` |
| `--lp-menu-w` | `--kl-menu-w` |
| `--lp-senha-cor` | `--kl-password-color` |
| `--midia-fundo` | `--media-background` |
| `--miniatura` | `--thumbnail` |
| `--mn-cor` | `--mn-color` |
| `--mn-desliza` | `--mn-slide` |
| `--mn-fundo` | `--mn-background` |
| `--mn-tinta` | `--mn-tint` |
| `--msg-borda` | `--msg-border` |
| `--msg-raio` | `--msg-radius` |
| `--ok-bd` | `--success-bd` |
| `--ok-bg` | `--success-bg` |
| `--ok-fg` | `--success-fg` |
| `--ok-solid` | `--success-solid` |
| `--ok-solid-hover` | `--success-solid-hover` |
| `--on-pri` | `--on-primary` |
| `--pg-cor` | `--pg-color` |
| `--pg-fundo` | `--pg-background` |
| `--pg-tinta` | `--pg-tint` |
| `--pri` | `--primary` |
| `--pri-bd` | `--primary-bd` |
| `--pri-bg` | `--primary-bg` |
| `--pri-ink` | `--primary-ink` |
| `--sidebar-grp-line` | `--sidebar-group-line` |
| `--site-brilho` | `--site-glow` |
| `--site-escuro-borda` | `--site-dark-border` |
| `--site-escuro-ink` | `--site-dark-ink` |
| `--site-escuro-superficie` | `--site-dark-surface` |
| `--site-escuro-t2` | `--site-dark-t2` |
| `--site-escuro-t3` | `--site-dark-t3` |
| `--site-escuro-t4` | `--site-dark-t4` |
| `--site-largura` | `--site-width` |
| `--solido` | `--solid` |
| `--sombra-elevado` | `--shadow-raised` |
| `--sombra-site` | `--site-shadow` |
| `--suave` | `--soft` |
| `--text-site-secao` | `--text-site-section` |
| `--text-site-titulo` | `--text-site-title` |
| `--texto` | `--text` |
| `--thead-divisor` | `--thead-divider` |
| `--ts-cor` | `--ts-color` |
| `--ts-solido` | `--ts-solid` |
| `--ts-tinta` | `--ts-tint` |
| `--warn-bd` | `--warning-bd` |
| `--warn-bg` | `--warning-bg` |
| `--warn-fg` | `--warning-fg` |
| `--warn-solid` | `--warning-solid` |
| `--warn-solid-hover` | `--warning-solid-hover` |

### Atributos `data-*`

| Hoje | 1.0 |
|---|---|
| `data-aceitar` | `data-accept` |
| `data-ativo` | `data-active` |
| `data-busca-opcao` | `data-search-option` |
| `data-cor` | `data-color` |
| `data-dia` | `data-day` |
| `data-estado` | `data-state` |
| `data-linguagem` | `data-language` |
| `data-nivel` | `data-level` |
| `data-quadro-coluna` | `data-board-column` |
| `data-quadro-item` | `data-board-item` |
| `data-sev-conf` | `data-sev-confirm` |

### Classes montadas no código

O script de migração avisa estas, em vez de trocar sozinho: o nome depende do valor da prop.

- `src/components/Abas/Abas.tsx: `lp-abas--${variante}``
- `src/components/Abas/Abas.tsx: `lp-abas--alinha-${alinha}``
- `src/components/Abas/Abas.tsx: `lp-abas--${orientacao}``
- `src/components/AcaoLinha/AcaoLinha.tsx: `lp-acao--${severidade}``
- `src/components/Acordeao/Acordeao.tsx: `lp-acord--${variante}``
- `src/components/Acordeao/Acordeao.tsx: `lp-acord--${cor}``
- `src/components/Alerta/Alerta.tsx: `lp-alerta--${aparencia}``
- `src/components/Alerta/Alerta.tsx: `lp-alerta--sombra-${sombra}``
- `src/components/Arquivo/Foto.tsx: `lp-foto--${tamanho}``
- `src/components/Avaliacao/Avaliacao.tsx: `lp-aval--${tamanho}``
- `src/components/Avatar/Avatar.tsx: `lp-av--${formato}``
- `src/components/Avatar/Avatar.tsx: `lp-av--${tom}``
- `src/components/Badge/Badge.tsx: `lp-badge--${aparencia}``
- `src/components/Badge/Badge.tsx: `lp-badge--${tamanho}``
- `src/components/Balao/Balao.tsx: `lp-balao--${cor}``
- `src/components/Balao/Balao.tsx: `lp-balao--${aparencia}``
- `src/components/Balao/Balao.tsx: `lp-balao--${pos.lado}``
- `src/components/Botao/Botao.tsx: `lp-btn--${aparencia}``
- `src/components/Botao/Botao.tsx: `lp-btn--${severidade}``
- `src/components/Botao/Botao.tsx: `lp-btn--${tamanho}``
- `src/components/Botao/Botao.tsx: `lp-btn--sombra-${sombra}``
- `src/components/Calendario/Calendario.tsx: `lp-cal-evento--${ev.cor ?? 'pri'}``
- `src/components/Calendario/Calendario.tsx: `lp-cal-ajuda-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}``
- `src/components/Calendario/Calendario.tsx: `lp-cal-evento--${it.ev.cor ?? 'pri'}``
- `src/components/Campo/Campo.tsx: `lp-${gerado.replace(/:/g, '')}``
- `src/components/Card/Card.tsx: `lp-card--midia-${posicaoMidia}``
- `src/components/Card/Card.tsx: `lp-card--${alinhamento}``
- `src/components/Carrossel/Carrossel.tsx: `lp-carrossel--${transicao}``
- `src/components/ChatFlutuante/ChatFlutuante.tsx: `lp-chatf--${lado}``
- `src/components/Citacao/Citacao.tsx: `lp-citacao--${cor}``
- `src/components/Citacao/Citacao.tsx: `lp-citacao--${aparencia}``
- `src/components/Citacao/Citacao.tsx: `lp-citacao--${alinhamento}``
- `src/components/Dialogo/Dialogo.tsx: `lp-sobre--cheia-${telaCheiaAbaixo}``
- `src/components/Dialogo/Dialogo.tsx: `lp-dlg--${lateral && tamanho === 'full' ? 'grande' : tamanho}``
- `src/components/Dialogo/Dialogo.tsx: `lp-dlg--anim-${animacao}``
- `src/components/Dialogo/Dialogo.tsx: `lp-dlg--cheia-${telaCheiaAbaixo}``
- `src/components/Dica/Dica.tsx: `lp-dica--${pos.lado}``
- `src/components/Dica/Dica.tsx: `lp-dica--${cor}``
- `src/components/Estrutura/Estrutura.tsx: `lp-conteudo-${useId().replace(/:/g, '')}``
- `src/components/Form/Form.tsx: `lp-form-${useId().replace(/:/g, '')}``
- `src/components/Form/Form.tsx: `lp-sec-${useId().replace(/:/g, '')}``
- `src/components/Girador/Girador.tsx: `lp-girador--${tipo}``
- `src/components/Girador/Girador.tsx: `lp-girador--${cor}``
- `src/components/Grafico/Minigrafico.tsx: `lp-graf-mini-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}``
- `src/components/Grafico/MolduraGrafico.tsx: `lp-graf-rev-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}``
- `src/components/Imagem/Imagem.tsx: `lp-img--${cantos}``
- `src/components/Imagem/Imagem.tsx: `lp-img--${alinhamento}``
- `src/components/Imagem/Imagem.tsx: `lp-figura--${alinhamento}``
- `src/components/Imagem/Imagem.tsx: `lp-figura-legenda--${alinhamentoLegenda}``
- `src/components/InicioConversa/InicioConversa.tsx: `lp-inicio-conv--${aparencia}``
- `src/components/Kanban/CartaoKanban.tsx: `lp-cartao--cor lp-kb-cor--${cor}``
- `src/components/Kanban/Kanban.tsx: `lp-kb-coluna--cor lp-kb-cor--${c.cor}``
- `src/components/Kanban/Pecas.tsx: `lp-kb-cor--${cor}``
- `src/components/Lista/Lista.tsx: `lp-lista--horizontal-${horizontal}``
- `src/components/Lista/Lista.tsx: `lp-lista-it--${cor}``
- `src/components/Mensagem/Mensagem.tsx: `lp-mensagem--${autor}``
- `src/components/MenuSuspenso/MenuSuspenso.tsx: `lp-menu-sus-painel--${cor}``
- `src/components/MenuSuspenso/MenuSuspenso.tsx: `lp-menu-sus-painel--${pos.direcao}``
- `src/components/Progresso/Progresso.tsx: `lp-prog--${c}``
- `src/components/Progresso/Progresso.tsx: `lp-prog-barra--${aparencia}``
- `src/components/Progresso/Progresso.tsx: `lp-prog--${cor}``
- `src/components/Progresso/Progresso.tsx: `lp-prog--${altura}``
- `src/components/QuadroArrastavel/QuadroArrastavel.tsx: `lp-quadro--${layout}``
- `src/components/SeletorIdioma/SeletorIdioma.tsx: `lp-idioma--${aparencia}``
- `src/components/Site/CabecalhoSecao.tsx: `lp-cab-secao--${tamanho}``
- `src/components/Site/CampoPesquisa.tsx: `lp-pesquisa--${aparencia}``
- `src/components/Site/CardConteudo.tsx: `lp-cc--${formato}``
- `src/components/Site/CardRecurso.tsx: `lp-recurso--${formato}``
- `src/components/Site/FaixaChamada.tsx: `lp-faixa-cta--${cor}``
- `src/components/Site/FaixaNumeros.tsx: `lp-numeros--${aparencia}``
- `src/components/Site/FiltroPilulas.tsx: `lp-pilulas--${disposicao}``
- `src/components/Site/FiltroPilulas.tsx: `lp-pilulas--${alinhamento}``
- `src/components/Site/ListaNumerada.tsx: `lp-lnum--${tamanho}``
- `src/components/Site/Newsletter.tsx: `lp-news--${aparencia}``
- `src/components/Site/SecaoSite.tsx: `lp-site-secao--${fundo}``
- `src/components/Site/SecaoSite.tsx: `lp-site-secao--${espaco}``
- `src/components/TelaErro/TelaErro.tsx: `lp-erro--${tela}``
- `src/components/TelaErro/TelaErro.tsx: `lp-erro--${cor}``
- `src/components/Toast/Toast.tsx: `lp-toast--${tom}``
- `src/components/Toast/Toast.tsx: `lp-toast--${aparencia}``
- `src/components/Toast/Toast.tsx: `lp-toasts--${pos}``
- `src/components/Trilha/Trilha.tsx: `lp-trilha--${aparenciaFinal}``
- `src/components/Valor/Valor.tsx: `lp-valor--${tamanho}``
- `src/components/Valor/Valor.tsx: `lp-valor--${sentido}``

### Arquivos e pastas

| Hoje | 1.0 |
|---|---|
| `src/components/Abas/` | `src/components/Tabs/` |
| `src/components/Abas/Abas.css` | `src/components/Tabs/Tabs.css` |
| `src/components/Abas/Abas.tsx` | `src/components/Tabs/Tabs.tsx` |
| `src/components/AcaoLinha/` | `src/components/RowAction/` |
| `src/components/AcaoLinha/AcaoLinha.css` | `src/components/RowAction/RowAction.css` |
| `src/components/AcaoLinha/AcaoLinha.tsx` | `src/components/RowAction/RowAction.tsx` |
| `src/components/Acordeao/` | `src/components/Accordion/` |
| `src/components/Acordeao/Acordeao.css` | `src/components/Accordion/Accordion.css` |
| `src/components/Acordeao/Acordeao.tsx` | `src/components/Accordion/Accordion.tsx` |
| `src/components/Alerta/` | `src/components/Alert/` |
| `src/components/Alerta/Alerta.css` | `src/components/Alert/Alert.css` |
| `src/components/Alerta/Alerta.tsx` | `src/components/Alert/Alert.tsx` |
| `src/components/Arquivo/` | `src/components/File/` |
| `src/components/Arquivo/Arquivo.css` | `src/components/File/File.css` |
| `src/components/Arquivo/CampoAnexo.tsx` | `src/components/File/AttachmentField.tsx` |
| `src/components/Arquivo/DialogoArquivo.tsx` | `src/components/File/FileDialog.tsx` |
| `src/components/Arquivo/Foto.tsx` | `src/components/File/Photo.tsx` |
| `src/components/Arquivo/VisualizadorArquivo.tsx` | `src/components/File/FileViewer.tsx` |
| `src/components/Avaliacao/` | `src/components/Rating/` |
| `src/components/Avaliacao/Avaliacao.css` | `src/components/Rating/Rating.css` |
| `src/components/Avaliacao/Avaliacao.tsx` | `src/components/Rating/Rating.tsx` |
| `src/components/Avatar/GrupoAvatares.tsx` | `src/components/Avatar/AvatarGroup.tsx` |
| `src/components/Balao/` | `src/components/Popover/` |
| `src/components/Balao/Balao.css` | `src/components/Popover/Popover.css` |
| `src/components/Balao/Balao.tsx` | `src/components/Popover/Popover.tsx` |
| `src/components/BlocoCodigo/` | `src/components/CodeBlock/` |
| `src/components/BlocoCodigo/BlocoCodigo.css` | `src/components/CodeBlock/CodeBlock.css` |
| `src/components/BlocoCodigo/BlocoCodigo.tsx` | `src/components/CodeBlock/CodeBlock.tsx` |
| `src/components/BoasVindas/` | `src/components/Welcome/` |
| `src/components/BoasVindas/BoasVindas.css` | `src/components/Welcome/Welcome.css` |
| `src/components/BoasVindas/BoasVindas.tsx` | `src/components/Welcome/Welcome.tsx` |
| `src/components/Botao/` | `src/components/Button/` |
| `src/components/Botao/Botao.css` | `src/components/Button/Button.css` |
| `src/components/Botao/Botao.tsx` | `src/components/Button/Button.tsx` |
| `src/components/BotaoFechar/` | `src/components/CloseButton/` |
| `src/components/BotaoFechar/BotaoFechar.css` | `src/components/CloseButton/CloseButton.css` |
| `src/components/BotaoFechar/BotaoFechar.tsx` | `src/components/CloseButton/CloseButton.tsx` |
| `src/components/Busca/` | `src/components/CommandSearch/` |
| `src/components/Busca/Busca.css` | `src/components/CommandSearch/CommandSearch.css` |
| `src/components/Busca/Busca.tsx` | `src/components/CommandSearch/CommandSearch.tsx` |
| `src/components/CabecalhoPagina/` | `src/components/PageHeader/` |
| `src/components/CabecalhoPagina/CabecalhoPagina.css` | `src/components/PageHeader/PageHeader.css` |
| `src/components/CabecalhoPagina/CabecalhoPagina.tsx` | `src/components/PageHeader/PageHeader.tsx` |
| `src/components/Calendario/` | `src/components/Calendar/` |
| `src/components/Calendario/Calendario.css` | `src/components/Calendar/Calendar.css` |
| `src/components/Calendario/Calendario.tsx` | `src/components/Calendar/Calendar.tsx` |
| `src/components/Calendario/datasCalendario.ts` | `src/components/Calendar/calendarDates.ts` |
| `src/components/Calendario/MiniCalendario.css` | `src/components/Calendar/MiniCalendar.css` |
| `src/components/Calendario/MiniCalendario.tsx` | `src/components/Calendar/MiniCalendar.tsx` |
| `src/components/Calendario/repetirEvento.ts` | `src/components/Calendar/recurrence.ts` |
| `src/components/Campo/` | `src/components/Field/` |
| `src/components/Campo/Campo.css` | `src/components/Field/Field.css` |
| `src/components/Campo/Campo.tsx` | `src/components/Field/Field.tsx` |
| `src/components/CampoBusca/` | `src/components/SearchField/` |
| `src/components/CampoBusca/CampoBusca.css` | `src/components/SearchField/SearchField.css` |
| `src/components/CampoBusca/CampoBusca.tsx` | `src/components/SearchField/SearchField.tsx` |
| `src/components/CampoBusca/CampoCidade.tsx` | `src/components/SearchField/CityField.tsx` |
| `src/components/CampoDominio/` | `src/components/DomainFields/` |
| `src/components/CampoDominio/CampoDominio.tsx` | `src/components/DomainFields/DomainFields.tsx` |
| `src/components/CampoMarcacao/` | `src/components/CheckboxField/` |
| `src/components/CampoMarcacao/CampoMarcacao.css` | `src/components/CheckboxField/CheckboxField.css` |
| `src/components/CampoMarcacao/CampoMarcacao.tsx` | `src/components/CheckboxField/CheckboxField.tsx` |
| `src/components/CampoMensagem/` | `src/components/MessageInput/` |
| `src/components/CampoMensagem/CampoMensagem.css` | `src/components/MessageInput/MessageInput.css` |
| `src/components/CampoMensagem/CampoMensagem.tsx` | `src/components/MessageInput/MessageInput.tsx` |
| `src/components/CampoSelect/` | `src/components/SelectField/` |
| `src/components/CampoSelect/CampoSelect.css` | `src/components/SelectField/SelectField.css` |
| `src/components/CampoSelect/CampoSelect.tsx` | `src/components/SelectField/SelectField.tsx` |
| `src/components/CampoSenha/` | `src/components/PasswordField/` |
| `src/components/CampoSenha/CampoSenha.css` | `src/components/PasswordField/PasswordField.css` |
| `src/components/CampoSenha/CampoSenha.tsx` | `src/components/PasswordField/PasswordField.tsx` |
| `src/components/CampoTextarea/` | `src/components/TextareaField/` |
| `src/components/CampoTextarea/CampoTextarea.css` | `src/components/TextareaField/TextareaField.css` |
| `src/components/CampoTextarea/CampoTextarea.tsx` | `src/components/TextareaField/TextareaField.tsx` |
| `src/components/CampoTexto/` | `src/components/TextField/` |
| `src/components/CampoTexto/CampoTexto.css` | `src/components/TextField/TextField.css` |
| `src/components/CampoTexto/CampoTexto.tsx` | `src/components/TextField/TextField.tsx` |
| `src/components/Carregando/` | `src/components/Loading/` |
| `src/components/Carregando/Carregando.css` | `src/components/Loading/Loading.css` |
| `src/components/Carregando/Carregando.tsx` | `src/components/Loading/Loading.tsx` |
| `src/components/Carrossel/` | `src/components/Carousel/` |
| `src/components/Carrossel/Carrossel.css` | `src/components/Carousel/Carousel.css` |
| `src/components/Carrossel/Carrossel.tsx` | `src/components/Carousel/Carousel.tsx` |
| `src/components/ChatFlutuante/` | `src/components/ChatWidget/` |
| `src/components/ChatFlutuante/ChatFlutuante.css` | `src/components/ChatWidget/ChatWidget.css` |
| `src/components/ChatFlutuante/ChatFlutuante.tsx` | `src/components/ChatWidget/ChatWidget.tsx` |
| `src/components/Citacao/` | `src/components/Quote/` |
| `src/components/Citacao/Citacao.css` | `src/components/Quote/Quote.css` |
| `src/components/Citacao/Citacao.tsx` | `src/components/Quote/Quote.tsx` |
| `src/components/Confirmacao/` | `src/components/Confirm/` |
| `src/components/Confirmacao/Confirmacao.css` | `src/components/Confirm/Confirm.css` |
| `src/components/Confirmacao/Confirmacao.tsx` | `src/components/Confirm/Confirm.tsx` |
| `src/components/Conversa/` | `src/components/Chat/` |
| `src/components/Conversa/Conversa.css` | `src/components/Chat/Chat.css` |
| `src/components/Conversa/Conversa.tsx` | `src/components/Chat/Chat.tsx` |
| `src/components/Detalhes/` | `src/components/Details/` |
| `src/components/Detalhes/Detalhes.css` | `src/components/Details/Details.css` |
| `src/components/Detalhes/Detalhes.tsx` | `src/components/Details/Details.tsx` |
| `src/components/Dialogo/` | `src/components/Dialog/` |
| `src/components/Dialogo/Dialogo.css` | `src/components/Dialog/Dialog.css` |
| `src/components/Dialogo/Dialogo.tsx` | `src/components/Dialog/Dialog.tsx` |
| `src/components/Dialogo/Sobreposicao.tsx` | `src/components/Dialog/Overlay.tsx` |
| `src/components/Dica/` | `src/components/Tooltip/` |
| `src/components/Dica/Dica.css` | `src/components/Tooltip/Tooltip.css` |
| `src/components/Dica/Dica.tsx` | `src/components/Tooltip/Tooltip.tsx` |
| `src/components/Escolha/` | `src/components/ChoiceGroup/` |
| `src/components/Escolha/Escolha.css` | `src/components/ChoiceGroup/ChoiceGroup.css` |
| `src/components/Escolha/Escolha.tsx` | `src/components/ChoiceGroup/ChoiceGroup.tsx` |
| `src/components/Estrutura/` | `src/components/AppShell/` |
| `src/components/Estrutura/Estrutura.css` | `src/components/AppShell/AppShell.css` |
| `src/components/Estrutura/Estrutura.tsx` | `src/components/AppShell/AppShell.tsx` |
| `src/components/Filtros/` | `src/components/FilterBar/` |
| `src/components/Filtros/Filtros.css` | `src/components/FilterBar/FilterBar.css` |
| `src/components/Filtros/Filtros.tsx` | `src/components/FilterBar/FilterBar.tsx` |
| `src/components/Girador/` | `src/components/Spinner/` |
| `src/components/Girador/Girador.css` | `src/components/Spinner/Spinner.css` |
| `src/components/Girador/Girador.tsx` | `src/components/Spinner/Spinner.tsx` |
| `src/components/Grafico/` | `src/components/Chart/` |
| `src/components/Grafico/Cartesiano.tsx` | `src/components/Chart/Cartesian.tsx` |
| `src/components/Grafico/escalas.ts` | `src/components/Chart/scales.ts` |
| `src/components/Grafico/GraficoBarras.tsx` | `src/components/Chart/BarChart.tsx` |
| `src/components/Grafico/GraficoCombinado.tsx` | `src/components/Chart/ComboChart.tsx` |
| `src/components/Grafico/GraficoDispersao.css` | `src/components/Chart/ScatterChart.css` |
| `src/components/Grafico/GraficoDispersao.tsx` | `src/components/Chart/ScatterChart.tsx` |
| `src/components/Grafico/GraficoLinha.tsx` | `src/components/Chart/LineChart.tsx` |
| `src/components/Grafico/GraficoRosca.css` | `src/components/Chart/DonutChart.css` |
| `src/components/Grafico/GraficoRosca.tsx` | `src/components/Chart/DonutChart.tsx` |
| `src/components/Grafico/MapaCalor.css` | `src/components/Chart/Heatmap.css` |
| `src/components/Grafico/MapaCalor.tsx` | `src/components/Chart/Heatmap.tsx` |
| `src/components/Grafico/Minigrafico.css` | `src/components/Chart/Sparkline.css` |
| `src/components/Grafico/Minigrafico.tsx` | `src/components/Chart/Sparkline.tsx` |
| `src/components/Grafico/MolduraGrafico.css` | `src/components/Chart/ChartFrame.css` |
| `src/components/Grafico/MolduraGrafico.tsx` | `src/components/Chart/ChartFrame.tsx` |
| `src/components/Grafico/tipos.ts` | `src/components/Chart/types.ts` |
| `src/components/GrupoBotoes/` | `src/components/ButtonGroup/` |
| `src/components/GrupoBotoes/GrupoBotoes.css` | `src/components/ButtonGroup/ButtonGroup.css` |
| `src/components/GrupoBotoes/GrupoBotoes.tsx` | `src/components/ButtonGroup/ButtonGroup.tsx` |
| `src/components/Imagem/` | `src/components/Image/` |
| `src/components/Imagem/Imagem.css` | `src/components/Image/Image.css` |
| `src/components/Imagem/Imagem.tsx` | `src/components/Image/Image.tsx` |
| `src/components/Indicador/` | `src/components/Stat/` |
| `src/components/Indicador/Indicador.css` | `src/components/Stat/Stat.css` |
| `src/components/Indicador/Indicador.tsx` | `src/components/Stat/Stat.tsx` |
| `src/components/InicioConversa/` | `src/components/ChatWelcome/` |
| `src/components/InicioConversa/InicioConversa.css` | `src/components/ChatWelcome/ChatWelcome.css` |
| `src/components/InicioConversa/InicioConversa.tsx` | `src/components/ChatWelcome/ChatWelcome.tsx` |
| `src/components/Kanban/CartaoKanban.css` | `src/components/Kanban/KanbanCard.css` |
| `src/components/Kanban/CartaoKanban.tsx` | `src/components/Kanban/KanbanCard.tsx` |
| `src/components/Kanban/Pecas.css` | `src/components/Kanban/Parts.css` |
| `src/components/Kanban/Pecas.tsx` | `src/components/Kanban/Parts.tsx` |
| `src/components/Kanban/tipos.ts` | `src/components/Kanban/types.ts` |
| `src/components/Lista/` | `src/components/List/` |
| `src/components/Lista/Lista.css` | `src/components/List/List.css` |
| `src/components/Lista/Lista.tsx` | `src/components/List/List.tsx` |
| `src/components/ListaCards/` | `src/components/CardList/` |
| `src/components/ListaCards/ListaCards.css` | `src/components/CardList/CardList.css` |
| `src/components/ListaCards/ListaCards.tsx` | `src/components/CardList/CardList.tsx` |
| `src/components/ListaConversas/` | `src/components/ChatList/` |
| `src/components/ListaConversas/ListaConversas.css` | `src/components/ChatList/ChatList.css` |
| `src/components/ListaConversas/ListaConversas.tsx` | `src/components/ChatList/ChatList.tsx` |
| `src/components/ListaTarefas/` | `src/components/TaskList/` |
| `src/components/ListaTarefas/ListaTarefas.css` | `src/components/TaskList/TaskList.css` |
| `src/components/ListaTarefas/ListaTarefas.tsx` | `src/components/TaskList/TaskList.tsx` |
| `src/components/Mensagem/` | `src/components/Message/` |
| `src/components/Mensagem/Mensagem.css` | `src/components/Message/Message.css` |
| `src/components/Mensagem/Mensagem.tsx` | `src/components/Message/Message.tsx` |
| `src/components/MenuSuspenso/` | `src/components/DropdownMenu/` |
| `src/components/MenuSuspenso/MenuSuspenso.css` | `src/components/DropdownMenu/DropdownMenu.css` |
| `src/components/MenuSuspenso/MenuSuspenso.tsx` | `src/components/DropdownMenu/DropdownMenu.tsx` |
| `src/components/NavegadorPeriodo/` | `src/components/PeriodNavigator/` |
| `src/components/NavegadorPeriodo/NavegadorPeriodo.css` | `src/components/PeriodNavigator/PeriodNavigator.css` |
| `src/components/NavegadorPeriodo/NavegadorPeriodo.tsx` | `src/components/PeriodNavigator/PeriodNavigator.tsx` |
| `src/components/Paginacao/` | `src/components/Pagination/` |
| `src/components/Paginacao/Paginacao.css` | `src/components/Pagination/Pagination.css` |
| `src/components/Paginacao/Paginacao.tsx` | `src/components/Pagination/Pagination.tsx` |
| `src/components/Placa/` | `src/components/LicensePlate/` |
| `src/components/Placa/Placa.css` | `src/components/LicensePlate/LicensePlate.css` |
| `src/components/Placa/Placa.tsx` | `src/components/LicensePlate/LicensePlate.tsx` |
| `src/components/Preferencias/` | `src/components/Preferences/` |
| `src/components/Preferencias/Preferencias.tsx` | `src/components/Preferences/Preferences.tsx` |
| `src/components/Progresso/` | `src/components/Progress/` |
| `src/components/Progresso/Progresso.css` | `src/components/Progress/Progress.css` |
| `src/components/Progresso/Progresso.tsx` | `src/components/Progress/Progress.tsx` |
| `src/components/QuadroArrastavel/` | `src/components/DragBoard/` |
| `src/components/QuadroArrastavel/QuadroArrastavel.css` | `src/components/DragBoard/DragBoard.css` |
| `src/components/QuadroArrastavel/QuadroArrastavel.tsx` | `src/components/DragBoard/DragBoard.tsx` |
| `src/components/Recolhivel/` | `src/components/Collapsible/` |
| `src/components/Recolhivel/Recolhivel.css` | `src/components/Collapsible/Collapsible.css` |
| `src/components/Recolhivel/Recolhivel.tsx` | `src/components/Collapsible/Collapsible.tsx` |
| `src/components/Referencias/` | `src/components/Sources/` |
| `src/components/Referencias/Referencias.css` | `src/components/Sources/Sources.css` |
| `src/components/Referencias/Referencias.tsx` | `src/components/Sources/Sources.tsx` |
| `src/components/SeletorContexto/` | `src/components/ContextSwitcher/` |
| `src/components/SeletorContexto/SeletorContexto.css` | `src/components/ContextSwitcher/ContextSwitcher.css` |
| `src/components/SeletorContexto/SeletorContexto.tsx` | `src/components/ContextSwitcher/ContextSwitcher.tsx` |
| `src/components/SeletorIdioma/` | `src/components/LanguagePicker/` |
| `src/components/SeletorIdioma/Bandeira.tsx` | `src/components/LanguagePicker/Flag.tsx` |
| `src/components/SeletorIdioma/SeletorIdioma.css` | `src/components/LanguagePicker/LanguagePicker.css` |
| `src/components/SeletorIdioma/SeletorIdioma.tsx` | `src/components/LanguagePicker/LanguagePicker.tsx` |
| `src/components/Site/CabecalhoSecao.css` | `src/components/Site/SectionHeader.css` |
| `src/components/Site/CabecalhoSecao.tsx` | `src/components/Site/SectionHeader.tsx` |
| `src/components/Site/CampoPesquisa.css` | `src/components/Site/SearchInput.css` |
| `src/components/Site/CampoPesquisa.tsx` | `src/components/Site/SearchInput.tsx` |
| `src/components/Site/CardConteudo.css` | `src/components/Site/ContentCard.css` |
| `src/components/Site/CardConteudo.tsx` | `src/components/Site/ContentCard.tsx` |
| `src/components/Site/CardDepoimento.css` | `src/components/Site/TestimonialCard.css` |
| `src/components/Site/CardDepoimento.tsx` | `src/components/Site/TestimonialCard.tsx` |
| `src/components/Site/CardPlano.css` | `src/components/Site/PricingCard.css` |
| `src/components/Site/CardPlano.tsx` | `src/components/Site/PricingCard.tsx` |
| `src/components/Site/CardRecurso.css` | `src/components/Site/FeatureCard.css` |
| `src/components/Site/CardRecurso.tsx` | `src/components/Site/FeatureCard.tsx` |
| `src/components/Site/ConteudoArtigo.css` | `src/components/Site/ArticleContent.css` |
| `src/components/Site/ConteudoArtigo.tsx` | `src/components/Site/ArticleContent.tsx` |
| `src/components/Site/DestaqueSite.css` | `src/components/Site/HeroSection.css` |
| `src/components/Site/DestaqueSite.tsx` | `src/components/Site/HeroSection.tsx` |
| `src/components/Site/EstruturaSite.css` | `src/components/Site/SiteShell.css` |
| `src/components/Site/EstruturaSite.tsx` | `src/components/Site/SiteShell.tsx` |
| `src/components/Site/FaixaChamada.css` | `src/components/Site/CtaBanner.css` |
| `src/components/Site/FaixaChamada.tsx` | `src/components/Site/CtaBanner.tsx` |
| `src/components/Site/FaixaNumeros.css` | `src/components/Site/StatsBar.css` |
| `src/components/Site/FaixaNumeros.tsx` | `src/components/Site/StatsBar.tsx` |
| `src/components/Site/FiltroPilulas.css` | `src/components/Site/PillFilter.css` |
| `src/components/Site/FiltroPilulas.tsx` | `src/components/Site/PillFilter.tsx` |
| `src/components/Site/linkSite.tsx` | `src/components/Site/siteLink.tsx` |
| `src/components/Site/ListaNumerada.css` | `src/components/Site/NumberedList.css` |
| `src/components/Site/ListaNumerada.tsx` | `src/components/Site/NumberedList.tsx` |
| `src/components/Site/SecaoSite.css` | `src/components/Site/SiteSection.css` |
| `src/components/Site/SecaoSite.tsx` | `src/components/Site/SiteSection.tsx` |
| `src/components/Site/SumarioPagina.css` | `src/components/Site/TableOfContents.css` |
| `src/components/Site/SumarioPagina.tsx` | `src/components/Site/TableOfContents.tsx` |
| `src/components/Tabela/` | `src/components/Table/` |
| `src/components/Tabela/Tabela.css` | `src/components/Table/Table.css` |
| `src/components/Tabela/Tabela.tsx` | `src/components/Table/Table.tsx` |
| `src/components/TelaErro/` | `src/components/ErrorScreen/` |
| `src/components/TelaErro/TelaErro.css` | `src/components/ErrorScreen/ErrorScreen.css` |
| `src/components/TelaErro/TelaErro.tsx` | `src/components/ErrorScreen/ErrorScreen.tsx` |
| `src/components/TelaLogin/` | `src/components/LoginScreen/` |
| `src/components/TelaLogin/TelaLogin.css` | `src/components/LoginScreen/LoginScreen.css` |
| `src/components/TelaLogin/TelaLogin.tsx` | `src/components/LoginScreen/LoginScreen.tsx` |
| `src/components/Trilha/` | `src/components/Breadcrumb/` |
| `src/components/Trilha/Trilha.css` | `src/components/Breadcrumb/Breadcrumb.css` |
| `src/components/Trilha/Trilha.tsx` | `src/components/Breadcrumb/Breadcrumb.tsx` |
| `src/components/Valor/` | `src/components/Money/` |
| `src/components/Valor/Valor.css` | `src/components/Money/Money.css` |
| `src/components/Valor/Valor.tsx` | `src/components/Money/Money.tsx` |
| `src/components/Vazio/` | `src/components/EmptyState/` |
| `src/components/Vazio/Vazio.css` | `src/components/EmptyState/EmptyState.css` |
| `src/components/Vazio/Vazio.tsx` | `src/components/EmptyState/EmptyState.tsx` |
| `src/i18n/contexto.tsx` | `src/i18n/context.tsx` |
| `src/i18n/idiomas.ts` | `src/i18n/languages.ts` |
| `src/i18n/textos.ts` | `src/i18n/messages.ts` |
| `src/utils/anexos.ts` | `src/utils/attachments.ts` |
| `src/utils/constantes.ts` | `src/utils/constants.ts` |
| `src/utils/datas.ts` | `src/utils/dates.ts` |
| `src/utils/dinheiro.ts` | `src/utils/money.ts` |
| `src/utils/entidade.ts` | `src/utils/entity.ts` |
| `src/utils/Icone.tsx` | `src/utils/Icon.tsx` |
| `src/utils/mascara.ts` | `src/utils/mask.ts` |
| `src/utils/periodo.ts` | `src/utils/period.ts` |
| `src/utils/senha.ts` | `src/utils/password.ts` |
| `src/utils/severidade.ts` | `src/utils/severity.ts` |
| `src/utils/tempo.ts` | `src/utils/time.ts` |
| `src/utils/texto.ts` | `src/utils/text.ts` |
| `src/utils/tipos.ts` | `src/utils/types.ts` |
| `src/utils/tiposCampo.ts` | `src/utils/fieldTypes.ts` |
| `src/utils/useBuscaAssincrona.ts` | `src/utils/useAsyncSearch.ts` |
| `src/utils/useCliqueFora.ts` | `src/utils/useClickOutside.ts` |
| `src/utils/usePosicaoFlutuante.ts` | `src/utils/useFloatingPosition.ts` |
| `src/utils/validadores.ts` | `src/utils/validators.ts` |
