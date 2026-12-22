# Changelog

## 1.4.0

- `ArticleContent`: las tablas del texto (HTML de un editor) tienen estilo
  propio: fila de encabezado en los colores `--thead-*`, una línea entre las
  filas, y una tabla ancha se desplaza de lado en vez de ensanchar la columna.
- `ContentCard` en el formato `row` acepta `media`: una foto 16:9 en una
  primera columna, a la izquierda del texto (arriba, en el celular), con el
  `aside` todavía a la derecha.
- Íconos `book-open` y `newspaper`.
- `Form`: en el celular, el menú lateral (`menu`) ocupa todo el ancho, en
  lugar de quedar angosto del tamaño del texto.
- `Tooltip`: cerca del borde de la pantalla, la sugerencia ya no se corta palabra
  por palabra: usa el ancho del texto (hasta 18rem) y se desliza hacia dentro de
  la pantalla, con la flecha todavía apuntando al objetivo.
- `FilterBar`: en el celular, cada campo ocupa toda la línea.

## 1.3.2

- `SectionHeader` con `action`: la acción se encoge hasta el ancho disponible.
  En un celular, un `SearchInput` en la acción (el campo + el botón Buscar) se
  salía del borde de la pantalla.

## 1.3.1

- `CodeBlock` dentro de un `Message`: el código vuelve al tamaño del bloque.
  En la 1.3.0 la regla `.kl-message-content code` (0,92em) se imponía a la del
  `CodeBlock` por el orden del CSS en el build; ahora la regla del `CodeBlock`
  es más específica y no depende del orden.

## 1.3.0

- Colores del resaltado de sintaxis: tokens `--code-*` (claro y oscuro, 4,5:1
  o más sobre `--code-bg`) para las clases `.token.*` (los nombres que escribe
  Prism), en el `CodeBlock` y en el código del `ArticleContent`. kole sigue sin
  resaltador: `setCodeHighlighter(fn)` registra el de la aplicación (recibe
  cada `<code>`; registrado después, colorea los bloques que ya están en
  pantalla). Sin registro, kole usa `window.Prism.highlightElement` si Prism
  está en la página.
- `ArticleContent`: prop `html` para el texto guardado por un editor (ya
  sanitizado por la aplicación). Cada `pre > code` del texto, en `html` o en
  JSX, recibe el diseño del `CodeBlock` (lenguaje por la clase `language-*`,
  botón Copiar, desplazamiento); `codeBlocks={false}` lo desactiva. Una línea
  de código larga ya no ensancha la página (el artículo se encoge con la
  columna), y el `code` dentro de un párrafo tiene estilo propio.
- `CodeBlock` al imprimir: sin el botón Copiar, y las líneas largas se parten.
- Demo: página Bloque de código (Componentes).

## 1.2.0

- `PageHeader`: `onBack` muestra el botón redondo de volver (flecha) antes
  del icono, como en `Form` y en las `Tabs`. El estilo de `.kl-back` pasó al
  CSS del `PageHeader`.
- `AppShell`: un nombre o correo largo en el perfil de la barra superior y en
  el encabezado del menú de la cuenta termina en puntos suspensivos (el texto
  completo queda en el `title`); el botón del perfil mide como máximo 17rem y
  el menú de la cuenta, 22rem. El avatar y la flecha no se encogen.

## 1.1.0

Componentes para plataformas de cursos y la solución CLMS en la demo.

- `AppShell` con `footer`: la página de formulario (`Form`) y las `Tabs` de
  página ya no se desplazan la altura del pie cuando el contenido es corto. El
  shell mide el pie en `--footer-h` y las páginas de altura completa lo
  descuentan.
- `VideoPlayer`: reproductor de video HTML5 con controles propios (play,
  tiempo, volumen, velocidad, subtítulos, picture-in-picture y pantalla
  completa), atajos de teclado, reanudación donde se quedó y `formatVideoTime`
  exportado. Los subtítulos quedan encima de la barra de controles. Modo Vimeo
  (`provider="vimeo"`, o un `src` de vimeo.com): el reproductor de Vimeo en el
  mismo marco, con `onEnded`, `onProgress`, `resumeKey` y `startAt` por los
  mensajes del reproductor (sin el SDK); `vimeoPlayerUrl` exportado. Cada clase
  elige si el video viene de S3 o de Vimeo.
- `CourseCard`: tarjeta de curso con imagen, progreso, sello y acción.
- `LessonList`: módulos y clases con duración, clase actual, clases vistas y
  progreso por módulo; `action` pone un botón propio al final de la línea de
  la clase (ej.: reiniciar las visualizaciones), solo con ícono y sugerencia.
- `PasswordField`: `requirements` muestra la lista de las reglas de la
  `policy` debajo del campo, cada ítem se enciende mientras la persona
  escribe. `PasswordPolicy` gana `max` (tamaño máximo) y `symbols` (los
  símbolos que acepta el servidor; con ellos entra el ítem "Solo alfabeto
  latino" y la validación rechaza otros caracteres). `passwordRequirements`
  exportado.
- `VideoPlayer`: `resumeAt` (segundos) retoma desde una posición que guarda
  la aplicación (ej.: por alumno y clase en la base de datos); vale más que el
  `resumeKey` del navegador. "Desde el inicio" llama `onProgress(0, …)`, para
  que la aplicación ponga la posición en cero.
- `QaList`: preguntas y respuestas (foro del grupo) con autor, fecha relativa,
  adjuntos y la respuesta del instructor destacada; `answerAccept` permite
  adjuntar un archivo a la respuesta (`onAnswer` lo recibe).
- `LoginScreen`: `beforeSubmit` pone contenido dentro del formulario, justo
  antes del botón Entrar (ej.: un captcha que solo aparece después de intentos
  fallidos). `codeActions` pone enlaces debajo del código en el diálogo de
  verificación en dos pasos (ej.: "Usar un código de recuperación"), y
  `trustDeviceHint` cambia la ayuda de "Confiar en este dispositivo" (ej.: "por
  30 días").
- `PermissionMatrix`: matriz de roles × permisos, agrupada, con rol bloqueado,
  marcar el grupo entero y un `onChange` que indica lo que cambió.
- `LoginScreen`:
  - `defaultUser` y `defaultPassword` dejan el formulario completado (cuentas
    de demostración y de homologación);
  - `children` cambia el formulario de acceso por otro en el mismo marco
    (registro, olvidé la contraseña, nueva contraseña), y `onLogin` pasa a ser
    opcional cuando el formulario viene por `children`.
- Íconos nuevos: `archive`, `archive-restore`, `volume-x`, `captions`,
  `picture-in-picture-2` y `rotate-ccw`.
- Demo:
  - Soluciones > CLMS: Área del alumno (mis cursos, clases, clase con la barra
    encima del video, materiales (código fuente y enlaces) y lista de clases
    que se oculta, foro, certificados, términos y
    perfil), Administrativo (panel, usuarios con
    filtros y PDF/CSV, detalle, registro, roles, permisos y curso con
    módulos), Correo (máquinas, secuencia, contactos, etiquetas, acciones
    automatizadas y servidores), Importación (etapas con avance) y Videos
    (análisis, descarga de Vimeo y subida a S3), con el selector de sistema
    arriba;
  - Sitio: las páginas quedan en grupos (Sitio modelo, Blog, Cursos, Legales,
    Login y Error), con las pantallas de registro, olvidé la contraseña y
    nueva contraseña;
  - Sitio > Cursos: "Curso en HTML", con y sin contador — la página de ventas
    cuando cada curso tiene su propio HTML (como en el sitio actual). El CSS usa
    las mismas clases de ese HTML (`course-wrapper`, `course-content-item`,
    `accordion-button`…), así el contenido ya guardado recibe el nuevo diseño
    sin reescribirlo; contador y preguntas frecuentes sin `onclick`;
  - el login de la demo usa correo y ya viene completado.

## 1.0.2

- `Money`: los valores con `type="income"`/`"expense"` (o `colorize`) vuelven
  a salir en verde y rojo. La 1.0.0 generaba las clases `kl-money--entrada` y
  `kl-money--saida`, que el CSS no tiene (usa `kl-money--income` y
  `kl-money--expense`).
- `CurrencyField`: prop `currency` (código ISO 4217, por defecto `BRL`) para
  dólar, euro y otras monedas. El símbolo sigue el idioma (`US$` en pt-BR, `$` en en).
- `SelectField`: `withSearch="panel"` pone la búsqueda arriba de la lista
  abierta, con el fragmento encontrado subrayado (`withSearch` sigue aceptando
  `true`).
- `Heatmap`: el texto de la celda sin dato sigue el idioma.
- Documentación: ejemplo de real, dólar y euro en la página de `Money`.

## 1.0.1

Correcciones de la 1.0.0 y la tabla de `kole-migrate` con los nombres de
`kole-laravel` 1.0.

- `CheckboxField`: la clase de la apariencia `switch` es `kl-check--switch`
  (la 1.0.0 salió con `kl-check--key`, y la tabla cambiaba `chave` por
  `key`). `aparencia="chave"` migra a `appearance="switch"`.
- `Form`: la variable CSS del número de columnas es `--kl-columns` (había
  quedado `--kl-colunas`).
- `kole-migrate` en vistas Blade, para apps con `kole-laravel`:
  - la tabla trae los componentes, las props y los slots que solo existen en
    Laravel (`pagina` → `page`, `tabela-ordenar` → `table-sort`,
    `metodo` → `method`, `voltar` → `back`, `<x-slot:acoes>` →
    `<x-slot:actions>`…), los atributos `data-lp-*` → `data-kl-*` y las
    clases solo de Blade (`lp-so-movel` → `kl-mobile-only`, `lp-colunas-N`
    → `kl-columns-N`…);
  - cambia los valores y las claves de array en props enlazadas
    (`:severidade="$ativo ? 'ok' : 'neutra'"`,
    `:ambiente="['rotulo' => 'Homologação']"`), las clases de estado dentro
    de un componente de kole (`is-destaque` → `is-featured`) y el
    `</x-slot:…>` de cierre;
  - lee atributos con `>` dentro de las comillas (`:itens="['a' => 1]"`);
  - ya no señala los componentes que no cambian de nombre (`avatar`, `card`,
    `badge`, `status`, `form`, `toasts`) ni avisa que no encontró
    `@celke/kole-react` en una app solo con Blade;
  - las clases de kole dentro de expresiones regulares también se cambian.
- Las guías de migración explican cómo migrar una app con Inertia y Blade
  junto con `kole-laravel` 1.0.

## 1.0.0

La API pasa al inglés: componentes, props, valores de prop, clases CSS,
tokens, archivos, las claves de los textos y la clave guardada en el
navegador. El comportamiento no cambia, y el aspecto solo cambia en el
encabezado de las páginas de formulario (vea abajo). Los textos que muestra la
biblioteca siguen en los tres idiomas, y el predeterminado sigue siendo `en`.

**Cómo migrar:** con la app funcionando en la 0.7, en una rama limpia, ejecute
en la raíz de la app (lee los tipos de la 0.7 para saber qué es de kole):

```sh
npx -p @celke/kole-react@1 kole-migrate                 # simulación: lista lo que cambiaría
npx -p @celke/kole-react@1 kole-migrate --write         # lo aplica
npm install @celke/kole-react@1                         # solo después
npx kole-migrate --types --write                        # segunda pasada, con la 1.0
```

Luego corrija lo que el script liste en "To check by hand" y ejecute el
typecheck y el build: TypeScript señala lo que el script no ve. Opciones:
`--report archivo.json` (informe), `--table` (otra tabla), `--quiet`.
Guía completa, con lo que revisar a mano y un prompt para un asistente de IA:
[MIGRACAO-1.0.es.md](MIGRACAO-1.0.es.md).

**App que también usa `kole-laravel`** (Inertia + Blade): espere la versión de
`kole-laravel` con el mismo cambio de nombres. Sigue con las clases `lp-` y la
clave `lp-preferencias`, y la 1.0 de kole-react cambia las clases también en
los `.blade.php` y borra la clave antigua: las pantallas Blade perderían el
estilo y el tema elegido.

Cambios que pueden afectar a quien ya usa la biblioteca:

- Nombres en inglés, según la tabla `migracao/1.0/migracao-1.0.json` (la misma
  que usa `kole-migrate`): 494 exports (`Botao` → `Button`, `Estrutura` →
  `AppShell`, `CampoTexto` → `TextField`, `ProvedorUi` → `UiProvider`,
  `useTextos` → `useMessages`, `formatarMoeda` → `formatCurrency`…), 511 props
  y campos (`rotulo` → `label`, `aoMudar` → `onChange`, `idiomaInicial` →
  `defaultLanguage`, `textos` → `messages`…) y 206 valores de prop
  (`severity="secundario"` → `"secondary"`, `tamanho="pequeno"` →
  `size="small"`…).
- CSS: el prefijo de las clases pasó de `lp-` a `kl-` (1.379 clases, con
  nombres en inglés: `lp-campo` → `kl-field`), los tokens pasaron al inglés
  (`--pri` → `--primary`, `--graf-1` → `--chart-1`, `--site-escuro-ink` →
  `--site-dark-ink`; 175 en total) y también los atributos `data-*`
  (`data-cor` → `data-color`, `data-estado` → `data-state`, con los valores
  en inglés). También las clases de estado que kole pone junto a las suyas
  (`is-aberto` → `is-open`, `is-ativo` → `is-active`, `tem-icone` →
  `has-icon`; 72 en total). El CSS de la app que apunta a clases o tokens de
  kole necesita el mismo cambio (`kole-migrate` lo hace en `.css`,
  `className`, `style` y selectores; una clase de estado solo cuando está junto
  a una clase de kole).
- El CSS del paquete es `@celke/kole-react/styles.css`. `estilos.css` sigue
  como alias en la 1.x.
- Tema, densidad e idioma quedan en `kl-preferences` (era `lp-preferencias`),
  con los valores en inglés (`{ theme: 'dark', density: 'compact', language }`);
  la barra lateral contraída, en `kl-sidebar-expanded`. Nadie pierde su
  elección: la 1.0 convierte `lp-preferencias` (y borra la clave antigua) y
  lee `lp-sidebar-expandida` mientras la nueva no existe. El script del
  `<head>` debe generarse de nuevo con `initialThemeScript()`.
- `TextField`, `TextareaField` y `CheckboxField`: `onChange` recibe el valor
  (era `aoMudar`) y el `onChange` nativo del elemento ya no se acepta. Con
  react-hook-form, use `Controller` en lugar de `register`. `prefix`/`suffix`
  son del campo (el atributo nativo `prefix` salió). `CheckboxField` usa
  `appearance="box" | "switch"`.
- La `key` de React ya no se usa como nombre de prop: `Table` usa
  `getRowKey`, `SearchField` y `CardList` usan `getKey`, y `AmountsProvider`
  usa `storageKey`.
- Período (`Period`): `{ type, from, until }` (era `{ tipo, de, ate }`).
- Tipos de campo (`FieldType`, `FIELD_TYPES`, `validate`): `phone`,
  `licensePlate`, `chassis`, `time`, `date`, `dateTime` (eran `telefone`,
  `placa`, `chassi`, `hora`, `data`, `dataHora`). `MASKS.telefone` →
  `MASKS.phone`, `MASKS.placa` → `MASKS.licensePlate`.
- Severidades (`SEVERITIES`, `severityColor`): `primary`, `success`,
  `warning`, `danger`, `info`, `neutral`. Separadores de la ruta de
  navegación: `bar`, `double`, `arrow`, `tilde`, `dot`. Colores del
  `ContextSwitcher`: `primary`, `success`… y `chart-1` a `chart-6`.
- Archivos y carpetas de `src/` en inglés (`components/Button/Button.tsx`).
  Solo afecta a quien importaba rutas internas del paquete.
- Textos de la biblioteca (`messages`, tipo `Messages`): secciones y claves en
  inglés (`tabela.rotulo` → `table.label`, `conversa.nova` → `chat.newChat`,
  `kanban.prioridadeBaixa` → `kanban.priorityLow`), y también los marcadores
  (`{nome}` → `{name}`, `{valor}` → `{value}`). Quien pasa `messages` al
  `PreferencesProvider` o lee `useMessages()` necesita el cambio;
  `kole-migrate` lo hace por la ruta de cada clave (la misma clave de la 0.7
  puede cambiar distinto según la sección) y renombra los marcadores en los
  textos que pasa la app.
- Resultados de hooks: `useHiddenAmounts()` devuelve `{ hidden, toggle, set }`
  (era `{ ocultos, alternar, definir }`), `useFieldValidation()` devuelve
  `onInteract`/`onLeave` (eran `aoInteragir`/`aoSair`) y `useAsyncSearch()`
  devuelve `{ term, setTerm, results, loading }`. `periodLabel(p, { short })`
  (era `curto`).
- Nombres de parámetros y de componentes internos también en inglés: el
  autocompletado del editor muestra `onChange?: (value: string) => void` y
  React DevTools muestra `Button`, `TextField` (antes `valor`, `Botao`,
  `CampoTexto`).
- Encabezado de las páginas de `Form` y de `Tabs` con `page`: la misma tarjeta
  del `PageHeader` de los listados (icono en un cuadrado, título, ruta de
  navegación), en lugar de la barra fija arriba. El título pasó a ser `<h1>`.
  El encabezado se desplaza con la página, y el menú lateral del formulario
  queda fijo arriba.

Lo que `kole-migrate` no resuelve solo (revíselo a mano):

- Un `onChange` nativo junto con `aoMudar` en un `CampoTexto`/`CampoTextarea`:
  tras el cambio, ambos pasan a ser `onChange`. Deje solo uno.
- Accesos por `dataset` (`el.dataset.cor`) y clases armadas en tiempo de
  ejecución (`'lp-btn--' + cor`): el script avisa, pero el valor depende de la
  app.
- Valores guardados en una variable suelta, sin tipo de kole: el typecheck de
  la 1.0 los señala.
- Marcadores (`{nome}`) en textos que no pasan directo por `messages` (armados
  en otro lugar y pasados después).

Novedades:

- `kole-migrate` en el paquete (`bin`), con simulación, informe en JSON y
  lista de lo que revisar a mano. La segunda pasada (`--types`, con la 1.0
  instalada) usa los errores del typecheck para cambiar lo que la app arma por
  su cuenta y entrega a kole después: listas y objetos sin tipo, `.map`,
  lecturas de esas claves y los tipos propios de la app.
- Comentarios y JSDoc del código en inglés. Las tablas de props de la
  documentación leen el JSDoc en inglés y ofrecen pt-BR y español
  (`demo/docs/props.pt-BR.json` y `props.es.json`, por el texto en inglés;
  `props.en.json` salió).
- Demo y documentación con nombres en inglés: rutas (`#/ui/botoes` →
  `#/ui/buttons`, `#/docs/componentes/botao` → `#/docs/components/button`),
  carpetas y archivos (`demo/pages`, `demo/docs/examples`), claves de los
  diccionarios de la demo y scripts. Comandos: `npm run docs:check` (antes
  `docs:conferir`), `npm run visual:reference` (antes `visual:referencia`) y
  `npm run test:migrate` (antes `test:migrar`). Los textos de los ejemplos
  siguen en portugués.
- Demo: corregidas columnas vacías en las tablas de los ejemplos y la
  agrupación por fecha de la lista de conversaciones del asistente.

## 0.7.0

Cambios que pueden afectar a quien ya usa la biblioteca:

- El idioma predeterminado pasó de `pt-BR` a `en`. Sin elección guardada y sin
  `idiomaInicial`, los textos de la biblioteca salen en inglés (etiquetas,
  listas vacías, validaciones, fechas y números). **Para seguir en portugués,
  pase `idiomaInicial="pt-BR"` al `ProvedorUi` (o `ProvedorPreferencias`)** y,
  si usa el script del `<head>`, a `scriptTemaInicial({ idiomaInicial: 'pt-BR' })`.
  Quien ya eligió un idioma en el selector sigue con él.
- Las utilidades llamadas sin `idioma` (`formatarMoeda`, `formatarNumero`,
  `formatarPercentual`, `rotuloPeriodo`, `dataCurta`, `tempoRelativo`,
  `situacaoPrazo`, `validar`, `validarTelefone`, `validarSenha`,
  `saudacaoPorHora`, `listaPorExtenso`, `tituloDeEntidade` y `textosDe`) pasan
  a usar el idioma activo de la app: el del proveedor y, fuera de él, `en`. Con
  `idiomaInicial="pt-BR"`, siguen en portugués. La moneda no cambia:
  `formatarMoeda` sigue en reales (BRL) hasta que la app pase `moeda`. Las
  llamadas a nivel de módulo (fuera de un componente, antes de que se monte
  el proveedor) salen en `en`: pase el `idioma` o haga la llamada dentro del
  componente.
- Los componentes fuera del proveedor salen en inglés, y un idioma agregado
  por `textos` usa el inglés en lo que falte (antes, el portugués).

Novedades:

- `IDIOMA_INICIAL` (`'en'`) e `idiomaAtivo()` (el idioma del proveedor, que las
  utilidades usan como predeterminado) exportados.
- Demo: abre en inglés (`lang="en"`); el selector de la barra superior cambia a
  portugués o español. Las fechas y los valores de las páginas siguen el idioma
  (`R$1,234.50` en inglés), con la moneda en reales.
- Prueba visual: las pantallas de la demo salen en inglés, y el proyecto `en`
  pasó a ser `pt-BR`, con las pantallas de texto de la biblioteca en portugués.

## 0.6.0

Novedades:

- Multiidioma: los textos de la propia biblioteca (etiquetas predeterminadas,
  listas vacías, `aria-label`s, validaciones, anuncios de arrastre, fechas y
  números) en portugués de Brasil, inglés o español. El predeterminado sigue
  siendo `pt-BR` y nada cambia sin una acción del sistema: no se consulta el
  idioma del navegador.
- `ProvedorPreferencias` (y `ProvedorUi`): `idioma` y `definirIdioma` en el
  contexto; props `idiomaInicial`, `aoMudarIdioma` (al montar y en cada
  cambio, para sincronizar el i18n del sistema) y `textos` (reemplaza textos o
  agrega un idioma). La elección queda en `lp-preferencias`, junto con el tema
  y la densidad, y actualiza el `<html lang>`.
- `scriptTemaInicial({ idiomaInicial })` también define el `lang` antes de la
  primera pintura (solo con idioma guardado o `idiomaInicial`).
- `Estrutura`: la prop `idiomas` activa el selector de idioma en la barra
  superior, al lado del tema (sin la prop, no aparece nada). `SeletorIdioma`
  suelto (apariencia `icone` o `botao`, para la pantalla de inicio de sesión)
  y `Bandeira` (Brasil, EE. UU. y España en SVG propio).
- Diccionarios exportados (`textosPtBR`, `textosEn`, `textosEs`, tipo
  `Textos`, organizados por componente), `useTextos`, `useIdioma`,
  `textosDe`, `interpolar`, `pluralizar` (`Intl.PluralRules`) y formateadores
  con caché por idioma (`formatoNumero`, `formatoData`, `formatoLista`,
  `diasDaSemana`, `mesesDoAno`).
- Utilidades con idioma opcional (predeterminado `pt-BR`, se mantiene la firma
  anterior): `formatarNumero`, `formatarMoeda`, `formatarPercentual`,
  `rotuloPeriodo`, `dataCurta`, `tempoRelativo`, `situacaoPrazo`, `validar`,
  `validarTelefone`, `validarSenha`, `saudacaoPorHora`, `listaPorExtenso` y
  `tituloDeEntidade`. Las reglas brasileñas (máscaras, CPF, CNPJ, CEP,
  teléfono, estados, valores en letras) no cambian; la moneda sigue viniendo
  de `moeda`.
- Demo: selector de idioma en la barra superior y página Idioma en la
  documentación (cómo activarlo, qué cambia, sincronización con react-i18next
  y con Laravel `users.locale`).
- Demo: menú, títulos, leyendas y tarjetas en pt-BR, inglés y español.
  Diccionario propio de la demo en `demo/i18n` (pt-BR es la fuente; `en` y
  `es` parciales, con lo que falte en portugués), hook `useT()` sobre el
  `useIdioma()` y el `interpolar`/`pluralizar` de la biblioteca, y prueba de
  tipos que detecta una clave usada sin texto en pt-BR. Cambiar el idioma
  traduce el menú, la ruta de navegación, la búsqueda Ctrl K, los títulos de
  las páginas y de la documentación, las leyendas de `FormSecao` y los títulos
  de `Card`, sin recargar; el portugués no cambia.
- Demo: textos corridos en inglés y español, página por página: bloques de
  ejemplo, párrafos, etiquetas, mensajes y toasts de las pantallas de la demo,
  del sitio público y de las pantallas de error, y los textos de la
  documentación (resúmenes, notas, descripciones de los ejemplos y el
  encabezado de la tabla de props). El diccionario queda dividido por área
  (`demo/i18n/<idioma>/menu`, `paginas/<grupo>`, `docs/<categoria>`), y los
  párrafos con destaque usan `rico()` (comillas invertidas y
  `<strong>`/`<em>`/`<code>` en la propia cadena). El código de los ejemplos
  queda en portugués.
- Demo: los textos de interfaz guardados en listas y constantes de las
  páginas (opciones, columnas de tabla, nombres de colores y posiciones,
  tarjetas, FAQ, planes y posts del sitio, tablas de las guías de Tema y de
  Carga) también salen en el idioma elegido: cada constante pasó a ser una
  función que recibe el `t`. Las fechas relativas, porcentajes, valores y
  saludos de la demo pasan el idioma a las utilidades de la biblioteca
  (`tempoRelativo`, `formatarMoeda`, `formatarPercentual`, `rotuloPeriodo`…).
- Demo: los datos de ejemplo también salen en el idioma elegido (productos,
  categorías, formas de pago, tareas y tableros, agenda del calendario,
  movimientos de las finanzas, respuestas del asistente y del chat, textos de
  tarjetas y listas). La traducción sale de una tabla indexada por el propio
  texto en pt-BR (`demo/i18n/<idioma>/conteudo.ts`), con el `tc()` del
  `useT()` al momento de mostrar: los datos siguen en pt-BR y con los mismos
  tipos. Los nombres de personas, empresas, ciudades y estados quedan como
  están.
- Demo: el CHANGELOG también en inglés y español (`CHANGELOG.en.md` y
  `CHANGELOG.es.md`); la página Changelog muestra el del idioma elegido.
- Documentación: las descripciones de las props (JSDoc) en inglés y español,
  en `demo/docs/props.en.json` y `props.es.json`, con el texto pt-BR del JSDoc
  como clave. `npm run docs:conferir` falla si una descripción queda sin
  traducción o si sobra una traducción de un texto que salió del JSDoc
  (`npm run docs:props` limpia las que sobran); sin traducción, la descripción
  aparece en pt-BR. La verificación deja de marcar `props.gerado.json` como
  desactualizado solo por el fin de línea CRLF.
- Prueba visual: proyecto `en` con las pantallas de texto de la biblioteca
  (tabla vacía, paginación, calendario y el selector abierto) y con el marco
  traducido de la demo (documentación, formulario y tarjetas); en las
  referencias anteriores, el selector queda oculto.

- Finanzas: `Valor` (dinero con signo y color de entrada y salida, tamaños,
  tachado, compacto), `ProvedorValores` y `BotaoOcultarValores` (el "ocultar
  valores", recordado en el navegador con `chave`) y `useValoresOcultos`.
- `formatarMoeda` (signo menos tipográfico, `sinal`, `compacto`, `moeda`, sin
  `−0,00`), `formatarPercentual`, `variacaoPercentual`, `dividirEmParcelas`
  (centavos exactos) y `somarMoeda` (suma en centavos).
- `GraficoRosca`: participación de cada parte, con la porción activa en el
  medio del anillo, leyenda con valor y porcentaje (oculta porciones),
  `maxFatias` ("Otros"), `aoEscolher` al hacer clic o con Enter, teclado,
  "Ver datos" y entrada animada.
- `NavegadorPeriodo`: "‹ Noviembre de 2026 ›" con atajos (este mes, mes
  pasado, trimestre, año) e intervalo libre; utilidades `periodoDe`,
  `moverPeriodo`, `noPeriodo`, `rotuloPeriodo`, `mesesDoPeriodo` y `dataIso`.
- `SeletorContexto`: cambia personal × empresa, sucursal o escuela; nueva
  prop `contexto` en la `Estrutura`, a la izquierda de la barra superior y
  visible también en el celular.
- Íconos `arrow-left-right`, `banknote`, `calendar-range`, `chart-pie`,
  `landmark`, `piggy-bank`, `receipt`, `repeat`, `target`, `trending-down` y
  `trending-up`.
- Demo: sección Soluciones › Finanzas, para finanzas personales y de la
  empresa (el selector superior cambia entre las dos): visión general,
  movimientos (filtros, selección masiva, cuotas y repetición mensual), cuentas
  y tarjetas (factura y límite), cuentas por pagar y cobrar, presupuesto por
  categoría, metas, flujo de caja proyectado e informes (estado de resultados
  en la empresa, con exportación CSV). Documentación: páginas Valor y dinero,
  Navegador de período y Selector de contexto; dona en la página de Gráficos.

- `Kanban`: tablero con columnas (color, conteo, `limite` de tarjetas, menú
  para renombrar, plegar y eliminar, `acoesColuna`), tarjetas que se arrastran
  entre columnas, "Agregar tarjeta" en la columna, "Agregar columna", columnas
  arrastrables (`aoSoltarColuna`), `filtro` con conteo "2 de 5", `altura` fija
  con desplazamiento por columna y pantalla vacía.
- `CartaoKanban`: portada, etiquetas, título, descripción, prioridad,
  vencimiento, progreso de las subtareas, adjuntos, comentarios, responsables
  y el espacio libre `extra` (p. ej.: valor y empresa en un embudo de ventas);
  con `aoAbrir`, toda la tarjeta abre el detalle.
- `ListaTarefas`: filas con marcar como hecha, situación, prioridad, plazo,
  etiquetas, subtareas y responsables; reordena arrastrando (`aoReordenar`) y
  arma vistas con `filtro` sin perder el orden de las tareas ocultas.
- `SeloPrioridade`, `SeloPrazo` y `Etiqueta`, con `PRIORIDADES` y
  `SITUACOES_TAREFA` para armar selects.
- `GrupoAvatares`: avatares superpuestos con "+N" y todos los nombres para el
  lector de pantalla.
- `tempoRelativo` ("há 5 min", "ontem", "em 3 dias"), `situacaoPrazo`
  (atrasado, hoy, pronto, en plazo), `diasEntre`, `dataCurta` y `paraData`
  (`AAAA-MM-DD` en la zona horaria local).
- `QuadroArrastavel`: `aoSoltar` (elemento, de dónde salió y adónde fue, una
  vez al soltar), `podeSoltar` (regla de destino; con el teclado, las flechas
  saltan las columnas rechazadas), `visivel` (oculta elementos sin sacarlos de
  su lugar), `layout="faixa"` con `larguraColuna`, `cabecalhoColuna`,
  `rodapeColuna`, `fim`, `classeColuna`, columnas arrastrables
  (`colunasArrastaveis` y `aoSoltarColuna`), columnas `recolhida`,
  desplazamiento automático cerca de los bordes y Esc también al arrastrar
  con el mouse.
- Íconos `flag`, `list-checks`, `list-todo` y `square-kanban`.
- Demo: sección Aplicaciones con el listado de tableros (favoritos y todos,
  búsqueda, crear tablero), el tablero con filtros y el detalle de la tarjeta
  en un diálogo (incluso un embudo de ventas) y la pantalla de Tareas (vistas,
  listas y etiquetas en el lateral, filtros de plazo y panel de detalle).
  Documentación: páginas Kanban y Lista de tareas, ejemplos nuevos en Tablero
  arrastrable y en Avatar.
- Asistente de IA: `ListaConversas` (historial agrupado por fecha, con
  búsqueda, renombrar, fijar y eliminar), `InicioConversa` (saludo y
  sugerencias, en tarjetas o píldoras), `BlocoCodigo` (código con el lenguaje
  y el botón de copiar) y `ChatFlutuante` (atención del sitio: botón fijo en
  la esquina y panel con la conversación; pantalla completa en el celular).
- `CampoMensagem`: `anexos` en chips (con progreso y error),
  `aoRemoverAnexo` y `aoAdicionarArquivos` (arrastrar al campo o pegar). Con
  adjuntos, envía sin texto; mientras un adjunto sube, el Enviar espera.
- `Mensagem`: estilos para el Markdown renderizado por la app (títulos,
  listas, tablas que se desplazan dentro de la burbuja, citas y código en
  línea).
- Íconos: `thumbs-up`, `thumbs-down`, `square-pen`, `globe`, `wrench`,
  `sparkles`, `bot`, `message-circle`, `panel-left`, `file-search` y `pin`.
- Demo: página modelo Asistente (Advanced UI) y el chat de atención en las
  páginas modelo del sitio.
- `Calendario`: vistas mes, semana, día y lista; eventos con color por los
  tokens, "+N más" por día, franja de horarios con eventos lado a lado cuando
  se superponen y línea del "ahora"; `aoMudarPeriodo`, `aoClicarDia`,
  `aoClicarEvento` y `aoClicarHorario`; semana que empieza el domingo o el
  lunes y navegación con el teclado en todas las vistas (en la semana y en el
  día, un cursor de 30 minutos). Demo: página Calendario.
- `Calendario.aoAlterarEvento`: arrastrar el evento a otro día u horario (de
  15 en 15 minutos) y estirar la duración por el borde inferior del bloque; en
  pantallas táctiles, mantener presionado antes de arrastrar; con el teclado,
  Alt+flechas y Alt+Shift+↑↓. Campos nuevos en `EventoCalendario`: `fixo`,
  `repete` y `serie`. La prop `data` lleva el calendario hasta un día.
- `MiniCalendario`: mes pequeño para la columna lateral, con el día elegido,
  días marcados y franja destacada (la semana visible).
- `Calendario.aoSelecionarHorario`: en la semana y en el día, arrastrar sobre
  horarios vacíos elige un intervalo (de 15 en 15 minutos); el clic y Enter
  eligen la media hora, y Shift+↑↓ en el cursor amplían el intervalo.
  `Calendario.rascunho`: evento provisional con línea discontinua (p. ej.:
  mientras el formulario de nuevo evento está abierto). Demo y documentación:
  alta y edición de evento en un diálogo, con el campo "Repite".
- `repetirEvento(base, regra, periodo)`: ocurrencias de una serie diaria,
  semanal, mensual o anual en el período, con `intervalo`, `ate`, `vezes` y
  `excecoes`.
- Demo: sección Documentación con Instalación, Tema y tokens, Tailwind, Carga
  (qué indicador de carga usar en cada situación), Changelog y 60 páginas de
  componente en seis categorías (ejemplos en vivo, código y tabla de props
  generada a partir de los tipos por `npm run docs:props`).
- Demo: el pie de la barra lateral muestra la versión del paquete (leída del
  `package.json`), en lugar del `v0.1.0` fijo.
- CI: actions actualizadas a versiones en Node 24 (`checkout@v6`,
  `upload-artifact@v6`, `setup-node@v6`); la publicación pasa a usar Node 26
  (LTS).

Correcciones:

- `GraficoCombinado`: el eje derecho solo aparece cuando alguna serie está en
  él (antes, una línea con `eixo: 'esquerdo'` dejaba un eje derecho vacío de 0
  a 1 y "(eje izquierdo)" en todas las leyendas).
- `CabecalhoPagina`: sin espacio, las acciones bajan a la línea de abajo, en
  lugar de apretar el título (el título queda con al menos 12rem).
- `QuadroArrastavel`: `aoMudar` pasa a llamarse una vez, al soltar (antes, en
  cada cambio de posición durante el arrastre); la vista previa del movimiento
  queda en el propio tablero.
- `Dialogo` (y el `Form` en modal): al cerrar, el foco vuelve a quien lo abrió
  también cuando un campo del diálogo tiene `autoFocus`; antes, quedaba
  perdido en la página.
- Demo estática (`npm run build:demo`): el CSS salía sin los tokens de color,
  sin el `base.css` y sin los selectores de tema, porque el `sideEffects` del
  paquete hacía que el bundler saltara los imports de CSS del `src/index.ts`.
  La demo importa los dos archivos directamente, y el build falla si el CSS
  sale sin los tokens.

## 0.5.0

Novedades:

- Componentes de sitio público: `EstruturaSite` (barra de aviso, encabezado
  fijo con marca, menú horizontal, botón de tema y acciones; en el celular,
  menú en panel), `RodapeSite` (columnas, newsletter y redes), `SecaoSite`,
  `DestaqueSite` (franja de apertura oscura o clara, con título resaltado),
  `CabecalhoSecao`, `CampoPesquisa`, `CardConteudo` (vertical, destacado,
  horizontal, compacto y fila), `CardRecurso`, `CardDepoimento`, `CardPlano`,
  `FaixaNumeros`, `FaixaChamada`, `ListaNumerada`, `FiltroPilulas`,
  `ConteudoArtigo`, `SumarioPagina` y `Newsletter`. Enlaces de verdad, que
  dentro de la `EstruturaSite` navegan por el `aoNavegar`/`renderLink` de la
  app y se abren en una pestaña nueva con Ctrl+clic.
- Tokens del sitio: `--site-largura`, `--r-site`, `--r-site-2`,
  `--sombra-site`, `--fs-site-hero`, `--fs-site-titulo`, `--fs-site-secao` y
  `--site-escuro-*`.
- `tailwind.css`: utilidades del sitio (`max-w-site`, `rounded-site`,
  `shadow-site`, `text-site-hero`, `text-site-escuro-t3`…).
- Demo: menú Sitio con las páginas modelo de un sitio genérico (Inicio con
  franja oscura y clara, Acerca de, Servicios y planes, Blog, Post sin y con
  columna lateral, Contacto, Términos de uso, Política de Privacidad y
  Política de Cookies).

## 0.4.1

Correcciones:

- `CampoSelect`, `CampoSelectMultiplo` y los campos hechos con ellos
  (`CampoUf`, `CampoUfMultiplo`, `CampoTipoPessoa`…): cursor de mano en todo
  el campo, incluso con `comBusca`, que mostraba el cursor de texto. Con
  búsqueda, el cursor de texto solo aparece con la lista abierta, para escribir
  el filtro. Hacer clic en el borde interno del campo también abre y cierra la
  lista. El `CampoBusca` sigue con el cursor de texto.

## 0.4.0

Novedades:

- Gráficos en SVG propio, sin dependencia nueva: `GraficoLinha` (área, franjas
  sombreadas en el eje X, líneas de referencia, series discontinuas),
  `GraficoBarras` (agrupadas, divergentes, horizontales para ranking, valores
  en las barras), `GraficoCombinado` (barras y líneas con dos ejes Y, con el
  eje de cada serie en la leyenda), `GraficoDispersao` (recta de regresión con
  `r`, `r²` y `n`, puntos destacados, `nota`) y `MapaCalor` (cuadrícula con
  escala secuencial, celda sin dato rayada, desplazamiento vertical con las
  columnas fijas arriba). Común a todos: ancho del contenedor, leyenda que
  oculta series, caja de detalles con el mouse, el toque y las flechas del
  teclado, "Ver datos" en `Tabela`, `carregando` y `textoVazio`. `null` es sin
  dato, nunca cero.
- `animacao` en todos los gráficos y en el `Indicador` (minigráfico),
  predeterminado `false`: entrada animada solo con CSS (las líneas se dibujan,
  las barras crecen desde cero, los puntos y las celdas aparecen), una sola
  vez, cuando el gráfico aparece. Desactivada con `prefers-reduced-motion`.
- `regressaoLinear(pontos)`: `{ inclinacao, intercepto, r, r2, n }` o `null`
  con menos de 3 puntos o varianza cero.
- `Indicador.tendencia`: minigráfico debajo del valor, en el color de `cor`.
  Sin la prop, el indicador queda como antes. El dibujo también se exporta
  como `Minigrafico`.
- Tokens `--graf-1` a `--graf-6`, `--graf-pos`, `--graf-neg`, `--graf-seq-1`
  a `--graf-seq-5`, `--graf-grade`, `--graf-eixo`, `--graf-texto` y
  `--graf-faixa`, en los temas claro y oscuro.
- Demo: página Gráficos (Advanced UI) con cada componente y variación, y un
  bloque Animación con el botón para repetir la entrada.

## 0.3.0

Novedades:

- `ItemNav.recarregar` y `Marca.recarregar`: la página marcada se abre con
  recarga completa. El enlace pasa a ser un `<a>` común, sin pasar por
  `renderLink` ni `aoNavegar`, en el menú, en la búsqueda del menú
  (`ItemBusca.recarregar`) y en la ruta de navegación. Sirve para apps con
  páginas fuera de React, como un Laravel con Inertia y Blade (vea "Páginas
  fora do React no mesmo app" en el README). Sin el campo, nada cambia.

## 0.2.0

Cambios que pueden alterar la apariencia para quien ya usa la biblioteca:

- El CSS (`estilos.css` y `tokens.css`) ahora queda en la capa `@layer kole`.
  El CSS fuera de capa siempre gana al CSS en capa, así que **cualquier regla
  de la app pasa a ganarle al kole**, incluso con menor especificidad y en
  cualquier orden de import. Revise las reglas globales de elemento en la app
  (`a { color }`, `h1 { font-size }`, `button {…}`, `:focus-visible {…}`):
  antes perdían frente a las clases `lp-*`, ahora se aplican también a los
  componentes. Los `@font-face` de Inter quedan fuera de la capa.
- El token `--font-mono` pasó a ser `--lp-font-mono`: el nombre anterior es el
  mismo de Tailwind y uno sobrescribía al otro. Si la app usa
  `var(--font-mono)` esperando la fuente del kole, cámbielo por
  `var(--lp-font-mono)`.
- El tipo `Tema` ganó `'sistema'`. El código de la app con `switch` exhaustivo
  o `Record<Tema, …>` necesita tratar el valor nuevo.
- Sin elección guardada y sin `temaInicial`, el tema predeterminado ahora es
  `sistema`. Antes, el tema del sistema operativo se leía en la primera visita
  y se guardaba como claro/oscuro, y la app dejaba de seguirlo si el sistema
  cambiaba después. Quien ya tiene una elección guardada (incluso la guardada
  sola por la versión anterior) sigue con ella; para el comportamiento
  anterior, pase `temaInicial="claro"`.

Novedades:

- Tema `sistema` (`<html data-theme="system">`): sigue el modo del sistema
  operativo, incluso si cambia con la página abierta. Funciona también solo
  con el `tokens.css`, sin React. En el `ProvedorUi`: `temaInicial="sistema"`
  o `definirTema('sistema')`; `escuro` indica lo que está en pantalla, y
  `alternarTema()` sale de `sistema` hacia el opuesto del actual.
- `scriptTemaInicial()`: script para el `<head>` que aplica tema y densidad
  antes de la primera pintura (sin el destello blanco para quien usa el tema
  oscuro). El README trae la versión lista para el `index.html`.
- `@celke/kole-react/tailwind.css` (opcional): el `dark:` de Tailwind sigue el
  tema del kole, y los tokens se vuelven utilidades (`bg-surface`, `text-ink`,
  `border-border`, `rounded-card`…).
- Con Tailwind 4, declare el orden de las capas antes de todo (vea "Com
  Tailwind 4" en el README): las utilidades (`mt-4`) pasan a valer en los
  componentes del kole, y el preflight no deshace su estilo.

Desarrollo:

- La demo usa la misma cascada del paquete (capa `kole` y tema `sistema` en
  dev).
- Prueba visual de la demo con Playwright (`npm run visual:referencia` /
  `npm run visual`), con las páginas leídas del menú de la demo
  (`demo/nav.ts`).
- CI de la prueba visual en cada PR y en `main`, contra la referencia de Linux
  guardada en git (`.github/workflows/visual.yml`).

## 0.1.0

- Primera versión publicada.
