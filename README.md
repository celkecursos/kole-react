# @celke/kole-react

Biblioteca de componentes **React** para sistemas administrativos. Design tokens
próprios (cores, raios, densidade, tema claro/escuro), CSS puro e sem dependência
de Tailwind.

## Instalação

```bash
npm i @celke/kole-react
```

Requisitos: React 18.2+ ou 19. A fonte Inter já vem dentro do pacote (o
`styles.css` carrega só os alfabetos que a página usa). O pacote é só ESM, traz
os tipos TypeScript e já vem marcado com `'use client'`, então funciona no App
Router do Next.js.

**Vindo da 0.7?** A 1.0 passou a API para o inglês; o guia
[MIGRACAO-1.0.md](MIGRACAO-1.0.md) mostra como migrar com o `kole-migrate`.

## Uso

```tsx
// main.tsx
import { createRoot } from 'react-dom/client';
import '@celke/kole-react/styles.css';
import { UiProvider } from '@celke/kole-react';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <UiProvider>
    <App />
  </UiProvider>,
);
```

`UiProvider` liga tema/densidade (lembrados no navegador), toasts (`useToast`) e
confirmação (`useConfirm`).

### Idioma

Os textos da própria biblioteca saem em inglês (padrão), português do Brasil
ou espanhol. Para português, passe `defaultLanguage="pt-BR"` ao provedor. Ligue o
seletor na topbar com `languages` e sincronize o i18n do seu sistema em
`onLanguageChange` (chamado ao montar e a cada troca). A biblioteca não traduz os
textos do sistema: ela só informa o idioma escolhido. Os utilitários
(`formatCurrency`, `relativeTime`, `validate`…) usam o idioma do provedor quando
o `language` não é passado (`activeLanguage()`; `en` fora do provedor).

```tsx
<UiProvider defaultLanguage={user.locale} onLanguageChange={(language) => i18n.changeLanguage(language)}>
  <AppShell languages={['pt-BR', 'en', 'es']} {...props}>…</AppShell>
</UiProvider>
```

Prioridade dos textos: prop passada > dicionário do idioma > inglês. Para trocar
um texto ou acrescentar um idioma, passe `messages` ao provedor
(`{ 'pt-BR': { table: { label: 'Lista' } } }`). Regras brasileiras (máscaras e
validação de CPF, CNPJ, CEP e telefone) e a moeda não mudam com o idioma; só a
formatação e as mensagens. A demo traz a página Idioma com os exemplos de
react-i18next e Laravel.

### Tema sem piscar ao abrir

O `UiProvider` só aplica o tema depois que o React monta, e quem salvou o tema
escuro vê a página clara piscar por um instante. Para evitar, aplique o tema no
`<head>`, antes do CSS da página pintar:

```html
<!-- index.html -->
<head>
  <script>(function(){var p={};try{p=JSON.parse(localStorage.getItem("kl-preferences")||localStorage.getItem("kl-preferencias")||"{}")||{}}catch(e){}var A={"light":"light","dark":"dark","system":"system","compact":"compact","comfortable":"comfortable","spacious":"spacious"};var t=p.theme||p.theme||"system";t=A[t]||t;var h=document.documentElement;h.setAttribute("data-theme",{"light":"light","dark":"dark","system":"system"}[t]||"light");var l=p.language||p.language||"";if(l)h.lang=l;var e=p.density||p.density||"comfortable";e=A[e]||e;var d={"compact":"density-compact","comfortable":"density-comfortable","spacious":"density-cozy"}[e];if(d)h.classList.add(d)})();</script>
</head>
```

Com Content-Security-Policy sem `'unsafe-inline'` em `script-src`, o script
inline é bloqueado: salve o mesmo conteúdo num arquivo (por exemplo,
`public/theme.js`) e carregue com `<script src="/theme.js"></script>` no
`<head>`, sem `type="module"` nem `defer`, para rodar antes da pintura.

Esse é o resultado de `initialThemeScript()`. Com SSR (Next.js, React Router em
modo framework), gere pela função, com o mesmo `defaultTheme`/`defaultDensity`
passado ao `UiProvider`:

```tsx
import { initialThemeScript } from '@celke/kole-react';

<head>
  <script dangerouslySetInnerHTML={{ __html: initialThemeScript({ defaultTheme: 'system' }) }} />
</head>
```

### Layout com React Router

```tsx
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppShell } from '@celke/kole-react';

export function Layout({ signOut }: { signOut: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <AppShell
      brand={{ name: 'Celke', subtitle: 'Painel administrativo', logo: '/logo.svg' }}
      nav={[
        { items: [{ label: 'Painel', icon: 'house', route: '/' }] },
        {
          label: 'Cadastros',
          items: [
            { label: 'Pedidos', icon: 'shopping-cart', route: '/orders' },
            { label: 'Tabelas', icon: 'table', children: [{ label: 'Categorias', route: '/categorias' }] },
          ],
        },
      ]}
      currentRoute={pathname}
      onNavigate={navigate}
      user={{ name: 'Gabrielly Ribeiro', role: 'Gerente comercial' }}
      userMenu={[{ id: 'sair', label: 'Sair', icon: 'log-out', destructive: true }]}
      onUserMenuSelect={(id) => id === 'sair' && signOut()}
    >
      <Outlet />
    </AppShell>
  );
}
```

Para links de verdade do roteador (ctrl+clique abre em nova aba), passe
`renderLink={(p) => <Link to={p.href} className={p.className} onClick={p.onClick} aria-current={p['aria-current']}>{p.children}</Link>}`.

### Páginas fora do React no mesmo app (Inertia + Blade)

Num app Laravel com páginas Inertia e páginas Blade, o `<Link>` do Inertia só
serve para as páginas Inertia. Marque as outras com `reload: true`: o link
vira um `<a>` comum (sem `renderLink` nem `onNavigate`) e abre com recarga
completa. Vale para o menu, a busca do menu e a trilha. Se a marca aponta para
uma página Blade, use `brand={{ …, reload: true }}`.

```tsx
import { Link, router, usePage } from '@inertiajs/react';

<AppShell
  nav={[
    {
      items: [
        { label: 'Painel', icon: 'house', route: '/panel' },                    // Inertia
        { label: 'Relatórios', icon: 'file-text', route: '/relatorios', reload: true }, // Blade
      ],
    },
  ]}
  currentRoute={usePage().url}
  onNavigate={(route) => router.visit(route)}
  renderLink={(p) => <Link href={p.href} className={p.className} onClick={p.onClick} aria-current={p['aria-current']}>{p.children}</Link>}
  …
/>
```

Do Blade para o Inertia não precisa de nada: um link comum abre a página
Inertia. Para as telas Blade com o mesmo layout, veja o pacote Composer
[`celke/kole-laravel`](https://github.com/celkecursos/kole-laravel).

## Componentes

| Grupo | Componentes |
|---|---|
| Layout | `AppShell`, `CommandSearch`, `PageHeader`, `Welcome`, `LoginScreen`, `Tabs`/`Tab`, `Card` |
| Ações | `Button`, `RowAction`, `Tooltip` |
| Formulário | `Form` (página ou modal, `entity`/`mode`), `FormSection`, `Field`, `TextField`, `TextareaField`, `PasswordField`, `SelectField`, `MultiSelectField`, `CheckboxField`, `ChoiceGroup`, `Picklist`, `FilterBar` |
| Campos prontos | `CpfField`, `CnpjField`, `CpfCnpjField`, `CepField`, `PhoneField`, `LicensePlateField`, `RenavamField`, `ChassisField`, `CnhField`, `ImeiField`, `EmailField`, `DateField`, `TimeField`, `DateTimeField`, `CurrencyField`, `IntegerField`, `StateField`, `MultiStateField`, `PersonTypeField` |
| Busca remota | `SearchField`, `CityField`, `useAsyncSearch` |
| Arquivos | `AttachmentField`, `FileViewer`, `FileDialog`, `Photo` |
| Dados | `Table`, `CardList`, `Pagination`, `Stat`/`StatGroup`, `Details`, `Status`, `Chip`, `Avatar`, `AvatarGroup`, `LicensePlate` |
| Feedback | `Alert`, `Dialog` (central ou `aside`), `useConfirm` (+ `.remove()`, `.notify()`), `useToast`, `EmptyState`, `Skeleton`, `Loading` |
| Conversa | `Chat`, `Message`, `MessageInput`, `Sources`, `ChatList`, `ChatWelcome`, `CodeBlock`, `ChatWidget` |
| Site público | `SiteShell`, `SiteFooter`, `SiteSection`, `HeroSection`, `SectionHeader`, `SearchInput`, `ContentCard`, `FeatureCard`, `TestimonialCard`, `PricingCard`, `StatsBar`, `CtaBanner`, `NumberedList`, `PillFilter`, `ArticleContent`, `TableOfContents`, `Newsletter` |
| Calendário | `Calendar` (visões mês, semana, dia e lista, com arrastar), `MiniCalendar`, `expandRecurrence` |
| Kanban e tarefas | `Kanban`, `KanbanCard`, `TaskList`, `DragBoard`, `PriorityBadge`, `DueBadge`, `Tag`, `relativeTime`, `dueStatus` |
| Gráficos | `LineChart`, `BarChart`, `ComboChart`, `ScatterChart`, `DonutChart`, `Heatmap`, `Sparkline` (e `trend` no `Stat`), `linearRegression` |
| Idioma | `LanguagePicker`, `Flag`, `useMessages`, `useLanguage`, `messagesPtBR`, `messagesEn`, `messagesEs`, `interpolate`, `pluralize` (e `languages` na `AppShell`) |
| Finanças | `Money`, `AmountsProvider`, `HideAmountsButton`, `PeriodNavigator`, `ContextSwitcher`, `formatCurrency`, `formatPercent`, `splitInstallments`, `periodOf`, `inPeriod` |

### Conversa (chat)

`Chat` é a área rolável (acompanha o fim durante o streaming e para de
puxar se a pessoa rolar para cima); `Message` é a bolha; `MessageInput` é o
campo de envio (Enter envia, Shift+Enter quebra a linha); `Sources` lista
as fontes de uma resposta. A conversa ocupa a altura do contêiner pai, e a
busca da resposta (rede, streaming, Markdown) fica com o app.

```tsx
import { useState } from 'react';
import {
  MessageInput,
  Chat,
  Message,
  Sources,
  type MessageAuthor,
  type MessageState,
  type SourceItem,
} from '@celke/kole-react';

interface ChatItem {
  id: string;
  author: MessageAuthor;
  state: MessageState;
  text: string;
  time: Date;
  sources?: SourceItem[]; // { id, title, detail?, excerpt?, href? }
}

interface ChatProps {
  messages: ChatItem[];
  generating: boolean;
  send: (text: string) => void;
  stop: () => void;
}

export function Chat({ messages, generating, send, stop }: ChatProps) {
  const [text, setText] = useState('');
  return (
    <div style={{ height: '32rem' }}>
      <Chat
        field={
          <MessageInput
            value={text}
            onChange={setText}
            onSend={(t) => {
              send(t);
              setText('');
            }}
            generating={generating}
            onStop={stop}
          />
        }
      >
        {messages.map((m) => (
          <Message
            key={m.id}
            author={m.author} // 'user' | 'assistant' | 'system'
            state={m.state} // 'sending' | 'generating' | 'done' | 'error'
            time={m.time}
            copyable={m.author === 'assistant'}
            footer={m.fontes && <Sources items={m.fontes} />}
          >
            {m.text}
          </Message>
        ))}
      </Chat>
    </div>
  );
}
```

#### Assistente de IA

A demo tem a página modelo **Assistente** (Advanced UI): histórico ao lado,
tela inicial com sugestões, anexos, ferramentas, seletor de modo e respostas com
tabela e código. As peças:

- `ChatList`: histórico agrupado por data (Fixadas, Hoje, Ontem, Últimos 7
  dias, Últimos 30 dias e os meses), busca sem acento, renomear no próprio item
  (Enter salva, Esc cancela), fixar e excluir. Ocupa a altura do pai.
- `ChatWelcome`: saudação e sugestões, no `empty` da `Chat`. Em painel
  estreito, `appearance="pills"`.
- `MessageInput` com `attachments` (chips com `progress` e `error`), `onAttachmentRemove`
  e `onFilesAdd` (arrastar para o campo ou colar). Com anexos, dá para
  enviar sem texto; enquanto um anexo sobe, o Enviar espera.
- `CodeBlock`: código com a linguagem e o botão de copiar. A `Message` já
  estiliza o Markdown renderizado pelo app (listas, tabelas, citações).

```tsx
import ReactMarkdown from 'react-markdown';
import { CodeBlock, ChatWelcome, ChatList, type MessageAttachment } from '@celke/kole-react';

<ChatList
  items={chats} // { id, title, date, pinned? }
  active={active}
  onSelect={setActive}
  onNew={() => setActive(null)}
  onRename={(id, title) => api.renomear(id, title)}
  onDelete={(id) => api.excluir(id)}
/>;

<Chat
  empty={<ChatWelcome title="Como posso ajudar?" suggestions={[{ title: 'Resumir as vendas do mês', icon: 'chart-line' }]} onSelect={(s) => send(s.title)} />}
  field={<MessageInput value={text} onChange={setText} onSend={send} attachments={attachments} onAttachmentRemove={remove} onFilesAdd={upload} />}
>
  {messages.map((m) => (
    <Message key={m.id} author={m.author} state={m.state}>
      <ReactMarkdown
        components={{
          code: ({ className, children }) =>
            className ? <CodeBlock language={className.replace('language-', '')} code={String(children).trimEnd()} /> : <code>{children}</code>,
        }}
      >
        {m.text}
      </ReactMarkdown>
    </Message>
  ))}
</Chat>;
```

Realce de sintaxe: o kole pinta as classes `.token.*` (os nomes do Prism) com
os tokens `--code-*`, no claro e no escuro, mas não traz colorizador. Registre
o da aplicação uma vez; sem registro, o kole usa o `window.Prism` se existir:

```ts
import Prism from 'prismjs';
import 'prismjs/components/prism-php';
import { setCodeHighlighter } from '@celke/kole-react';

setCodeHighlighter((code) => Prism.highlightElement(code));
```

A chamada à API (streaming), o histórico salvo, o envio dos anexos e o
Markdown ficam com o app.

#### Chat flutuante (site)

`ChatWidget` é o atendimento de site: botão fixo no canto ("Fale com a
gente", com `unread`) que abre um painel com a conversa. Esc fecha e o foco
volta ao botão; no celular, o painel ocupa a tela. As páginas modelo do site da
demo já trazem um, com as perguntas frequentes como sugestões.

```tsx
<ChatWidget title="Fale com a gente" subtitle="Respondemos em poucos minutos" unread={1}>
  <Chat
    empty={<ChatWelcome appearance="pills" title="Olá! Como podemos ajudar?" suggestions={faq} onSelect={(s) => send(s.title)} />}
    field={<MessageInput value={text} onChange={setText} onSend={send} />}
  >
    {messages}
  </Chat>
</ChatWidget>
```

### Site público

Para a parte aberta do sistema (site institucional, loja, portal) há uma moldura
própria, sem o menu lateral: `SiteShell`, com barra de aviso opcional,
cabeçalho fixo (marca, menu horizontal, botão de tema e as `actions`), conteúdo e
`SiteFooter`. No celular, o menu vai para um painel aberto pelo botão Menu. Os
links são `<a href>` de verdade: dentro da `SiteShell`, os cartões, as listas e
a `Breadcrumb` navegam pelo `onNavigate`/`renderLink` do app, e Ctrl+clique ou o botão
do meio abrem em nova aba. A demo tem as páginas modelo de um site genérico (menu
**Site**): Home (faixa escura ou clara), Sobre, Serviços e planos, Blog, Post (sem
e com coluna lateral), Contato e as páginas legais (Termos de uso, Política de Privacidade e Política de
Cookies, com texto de exemplo a ser revisado por um advogado).

```tsx
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Button,
  SectionHeader,
  ContentCard,
  TestimonialCard,
  PricingCard,
  FeatureCard,
  HeroSection,
  SiteShell,
  CtaBanner,
  StatsBar,
  NumberedList,
  Newsletter,
  SiteFooter,
  SiteSection,
} from '@celke/kole-react';

export function LayoutSite() {
  const { pathname } = useLocation();
  return (
    <SiteShell
      brand={{ name: 'Sua Marca', href: '/', logo: '/logo.svg' }}
      nav={[
        { label: 'Home', route: '/' },
        { label: 'Serviços', route: '/servicos' },
        { label: 'Contato', route: '/contato' },
      ]}
      currentRoute={pathname}
      renderLink={(p) => (
        <Link to={p.href} className={p.className} onClick={p.onClick} aria-current={p['aria-current']}>
          {p.children}
        </Link>
      )}
      warning={<><b>Novidade:</b> conheça a nova versão.</>}
      actions={<Button label="Fale conosco" />}
      footer={
        <SiteFooter
          name="Sua Marca"
          description="O que a empresa faz e para quem."
          extra={<Newsletter appearance="row" buttonLabel="Assinar" onSubscribe={async (email) => { /* envie ao servidor */ }} />}
          columns={[{ title: 'Navegação', links: [{ label: 'Serviços', route: '/servicos' }] }]}
          copyright="© 2026 Sua Marca"
          social={[{ label: 'Instagram', route: 'https://instagram.com/suamarca' }]}
        />
      }
    >
      <Outlet />
    </SiteShell>
  );
}

export function Home() {
  return (
    <>
      {/* appearance="light" centraliza o texto e põe a `media` embaixo */}
      <HeroSection eyebrowBadge="Seu slogan" title="Uma frase forte sobre o seu negócio." highlight="negócio" aside={<img src="/produto.png" alt="" />}>
        <Button label="Começar agora" severity="accent" size="large" />
        <StatsBar appearance="simple" items={[{ value: '+1.200', label: 'clientes' }]} />
      </HeroSection>
      <SiteSection>
        <SectionHeader eyebrow="Diferenciais" title="Por que escolher a Sua Marca" />
        <FeatureCard icon="shield" title="Seguro e confiável">Garantias e cuidados com o cliente.</FeatureCard>
        <NumberedList items={[{ title: 'Contato inicial', description: 'O cliente conta o que precisa.' }]} />
        <StatsBar items={[{ value: '98', suffix: '%', label: 'de satisfação' }]} />
        <TestimonialCard text="O atendimento foi rápido e o resultado veio." name="Nome do Cliente" role="Cargo · Empresa" />
        <ContentCard href="/blog/post" media={<img src="/post.jpg" alt="" />} title="Título do post" />
        <PricingCard name="Profissional" price="99" period="/mês" items={['Suporte prioritário']} featured action={<Button label="Assinar" block />} />
        <CtaBanner title="Pronto para começar?" actions={<Button label="Solicitar contato" severity="accent" />} />
      </SiteSection>
    </>
  );
}
```

`ContentCard` tem cinco formatos: `vertical` (grade de posts), `featured`,
`horizontal` (post em destaque), `compact` e `row` (listagem com quadro à
direita). `FeatureCard` serve para diferenciais, serviços (`format="horizontal"`),
valores (`number`) e canais de contato (`eyebrow`). `ArticleContent` estiliza o
texto de posts e páginas como termos de uso; HTML vindo de Markdown deve chegar
sanitizado (em string, pela prop `html`). Cada `pre > code` do texto ganha o layout
do `CodeBlock` (linguagem pela classe `language-*`, Copiar, rolagem); `codeBlocks={false}`
desliga. `TableOfContents` lista as seções de uma página longa (pelo `id` dos
títulos), marca a seção em leitura e rola até ela sem trocar o endereço, então
funciona também em app com rotas no `#hash`. `Newsletter` confere o e-mail antes de chamar `onSubscribe`. Para
perguntas frequentes, use o `Accordion` (`icon="more"`).

Tokens próprios do site: `--site-width`, `--r-site`, `--r-site-2`,
`--site-shadow`, `--fs-site-hero`, `--fs-site-title`, `--fs-site-section` e os tons
sobre o marinho (`--site-dark-*`). A cor de ação é o `--primary` de sempre: para a cor
da marca do cliente, redefina `--primary`, `--primary-ink`, `--primary-bg` e `--primary-bd` (veja
"Tema e tokens").

### Calendário

`Calendar` mostra eventos na visão **mês** (grade de 6 semanas, hoje em
destaque, até `maxPerDay` eventos por dia e "+N mais", que abre a lista do dia),
nas visões **semana** e **dia** (faixa de horários de `startTime` a `endTime`,
eventos posicionados pela hora, os que se sobrepõem lado a lado, faixa de dia
inteiro no topo e a linha vermelha do "agora") e na visão **lista** (eventos
agrupados por dia, a melhor no celular). O app guarda
e busca os eventos: o componente avisa o período visível em `onPeriodChange` e os
cliques em `onDayClick` (ex.: criar evento) e `onEventClick`.

```tsx
import { Calendar, type CalendarEvent } from '@celke/kole-react';

const events: CalendarEvent[] = [
  { id: 1, title: 'Reunião de vendas', start: new Date(2026, 10, 9, 8, 30), end: new Date(2026, 10, 9, 9, 30), color: 'primary', category: 'Reunião' },
  { id: 2, title: 'Promoção de Pix', start: new Date(2026, 10, 12), end: new Date(2026, 10, 18), allDay: true, color: 'chart-2' },
];

<Calendar
  events={events}
  weekStart={1} // 0 = domingo (padrão), 1 = segunda
  onPeriodChange={({ start, end }) => {
    /* buscar os eventos de [start, end) */
  }}
  onDayClick={(day) => {
    /* abrir o formulário de novo evento */
  }}
  onEventClick={(event) => {
    /* abrir o evento */
  }}
  startTime={7} // semana e dia: faixa de horários (padrão 7h às 21h)
  endTime={21}
  onTimeClick={(dateTime) => {
    /* semana e dia: clique num horário vazio, arredondado para a meia hora */
  }}
/>;
```

Cores do evento pelos tokens: `primary`, `success`, `warning`, `danger`, `info`, `featured` e
`chart-1` a `chart-6`. Teclado na visão mês: setas andam pelos dias, Home/End vão
ao começo e ao fim da semana, Page Up/Down trocam de mês e Enter equivale ao
clique no dia. Na semana e no dia, um cursor de 30 minutos: ↑/↓ mudam o horário,
←/→ o dia (passando para a semana ou o dia vizinho), Home/End vão ao primeiro e
ao último horário e Enter chama `onTimeClick` (sem ele, abre o evento daquele
horário). O leitor de tela ouve o dia, a hora e os eventos do horário. `views` escolhe quais visões aparecem na barra (padrão: as quatro).

#### Arrastar e esticar

Com `onEventChange`, o evento é arrastado para outro dia (mês e faixa de dia
inteiro) ou horário (semana e dia, de 15 em 15 minutos), e a borda de baixo do
bloco estica a duração. No toque, segure o evento antes de arrastar; Esc cancela.
Pelo teclado, Alt+setas movem (←/→ um dia; ↑/↓ uma semana no mês ou 15 minutos na
semana e no dia) e Alt+Shift+↑/↓ esticam. O calendário só avisa: o app grava e
devolve a lista nova em `events`. `fixed: true` trava um evento.

```tsx
<Calendar
  events={events}
  onEventChange={(event, { start, end, type }) => {
    // tipo: 'move' (mesma duração) ou 'resize' (só o fim mudou)
    setEvents((l) => l.map((e) => (e.id === event.id ? { ...e, start, end } : e)));
  }}
/>
```

#### Cadastrar: intervalo e rascunho

Na semana e no dia, `onTimeSelect` recebe `{ start, end }`: arrastar sobre
horários vazios escolhe o intervalo (de 15 em 15 minutos) e um clique escolhe a
meia hora. No cursor do teclado, Shift+↑/↓ aumentam o intervalo e Enter
confirma. Com ele, o clique na faixa de horários não chama o `onTimeClick`.
Abra o formulário do app e passe os dados em `draft`: o evento aparece
tracejado, em qualquer visão, enquanto o formulário está aberto.

```tsx
const [draft, setDraft] = useState<{ start: Date; end: Date; title: string } | null>(null);

<Calendar
  events={events}
  onTimeSelect={({ start, end }) => setDraft({ start, end, title: '' })}
  draft={draft} // { start, end?, title?, color?, allDay? }
/>;
```

O formulário fica no app (cada sistema tem seus campos). A documentação da demo
traz um pronto para copiar, com título, categoria, dia inteiro, data, horários,
"Repete" e excluir só um dia ou a série toda.

#### Eventos que se repetem

A série fica no app (o evento base e a regra), e `expandRecurrence` calcula as
ocorrências do período visível. Cada ocorrência ganha `id` `"<id>@aaaa-mm-dd"`,
`recurrence: true` (ícone de repetição) e `series` com o id da base. Mensal no dia 31
pula os meses sem esse dia.

```tsx
import { expandRecurrence, type CalendarPeriod } from '@celke/kole-react';

const [period, setPeriod] = useState<CalendarPeriod | null>(null);
const occurrences = period
  ? expandRecurrence(
      { id: 'vendas', title: 'Reunião de vendas', start: new Date(2026, 10, 2, 9), end: new Date(2026, 10, 2, 10) },
      { frequency: 'weekly', weekdays: [1, 4], until: new Date(2026, 11, 31), exceptions: [new Date(2026, 10, 19)] },
      period,
    )
  : [];

<Calendar events={[...occurrences, ...standalone]} onPeriodChange={setPeriod} />;
```

Regra: `frequency` (`daily`, `weekly`, `monthly`, `yearly`), `range` (a cada
N), `weekdays` (semanal, `0` = domingo), `until`, `times` e `exceptions` (dias que a
série pula). Para mudar só uma ocorrência arrastada, ponha o dia dela em
`exceptions` e crie um evento avulso com o horário novo.

#### MiniCalendario

Mês pequeno para a coluna lateral: escolhe o dia, mostra bolinhas nos dias com
evento e destaca a semana visível. Ligue o dia escolhido à prop `date` do
`Calendar`, que leva a agenda até ele.

```tsx
<MiniCalendar
  value={day}
  onSelect={setDay}
  checked={daysWithEvents} // Date[]
  featured={period} // { start, end } com fim exclusivo, ex.: a semana do Calendar
  onMonthChange={(month) => {
    /* buscar os marcados do mês */
  }}
/>
<Calendar events={events} date={day} onPeriodChange={setPeriod} />
```
No celular, a semana mostra os eventos como faixas de cor; use dia ou lista para
ler os títulos.

### Kanban e tarefas

`Kanban` é o quadro pronto: colunas com cor, contagem, `limit` de cartões e
menu (renomear, recolher, excluir), cartões que se arrastam entre colunas (mouse,
toque e teclado), "Adicionar cartão", "Adicionar coluna", rolagem horizontal e
tela vazia. Cada ação aparece quando o callback dela é passado. Durante o
arraste o quadro mostra uma prévia; ao soltar, `onChange` recebe as colunas e
`onDrop` o movimento, que é o que o servidor precisa para gravar.

```tsx
import { KanbanCard, Kanban, type KanbanColumn } from '@celke/kole-react';

const [columns, setColumns] = useState<KanbanColumn<TaskCard>[]>(initial);

<Kanban
  columns={columns}
  onChange={setColumns}
  onDrop={({ item, from, to }) => api.moveCard(item.id, to.column, to.index)}
  onColumnDrop={({ columns }) => api.sortColumns(columns.map((c) => c.id))} // liga o arraste das colunas
  filter={search ? (c) => c.title.includes(search) : undefined} // esconde sem tirar do lugar
  itemName={(c) => c.title}
  renderCard={(c, handle) => (
    <KanbanCard
      title={c.title}
      tags={c.tags}
      priority={c.priority} // 'low' | 'medium' | 'high' | 'critical'
      dueDate={c.dueDate} // 'AAAA-MM-DD': atrasado, hoje, em breve
      subtasks={{ done: 2, total: 5 }}
      assignees={c.people}
      handle={handle}
      onOpen={() => openDetail(c)}
    />
  )}
  onCardAdd={(columnId, title) => createCard(columnId, title)}
  onColumnAdd={(title) => createColumn(title)}
  onColumnRename={rename}
  onColumnCollapse={collapse}
  onColumnDelete={async (id) => (await confirm.remove()) && deleteColumn(id)}
/>
```

`TaskList` mostra tarefas em linhas: marcar como feita (`onComplete`),
situação, prioridade, prazo, etiquetas e responsáveis; `onReorder` liga o
arraste e recebe a lista na ordem nova; `filter` faz as visões (hoje,
atrasadas, uma lista) sem perder a ordem das escondidas.

Os dois são montados sobre o `DragBoard`, que também serve sozinho:
`layout="band"`, `canDrop` (regra de destino), `visible`,
`draggableColumns` e rolagem automática perto das bordas. A demo traz as telas
completas em Aplicativos › Kanban (listagem de quadros, quadro com filtros e
detalhe do cartão) e Aplicativos › Tarefas.

### Finanças

`Money` mostra dinheiro com o sentido certo: guarde o valor sempre positivo e
diga o `type` (`income` em verde com `+`, `expense` em vermelho com `−`,
`neutral` para transferência). Dentro de um `AmountsProvider`, o
`HideAmountsButton` esconde todos de uma vez, como nos apps de banco.

```tsx
import { HideAmountsButton, PeriodNavigator, AmountsProvider, Money, periodOf } from '@celke/kole-react';

const [period, setPeriod] = useState(() => periodOf('month')); // { type, from: 'AAAA-MM-DD', until }

<AmountsProvider storageKey="finance-hidden-amounts">
  <PeriodNavigator value={period} onChange={setPeriod} /> {/* ‹ novembro de 2026 › */}
  <HideAmountsButton />
  <Money value={2200} type="expense" strong /> {/* −R$ 2.200,00 */}
</AmountsProvider>
```

`DonutChart` faz o "despesas por categoria" (com `maxSlices` e `onSelect`
para abrir os lançamentos da fatia) e o `ContextSwitcher`, na prop `context`
da `AppShell`, troca o sistema inteiro entre pessoal e empresa (ou filiais).
`formatCurrency`, `splitInstallments` e `sumCurrency` cuidam do sinal de menos,
dos centavos das parcelas e do erro de ponto flutuante. A demo traz a solução
completa em Soluções › Finanças.

### Gráficos

Desenhados em SVG próprio, sem biblioteca de gráficos. A largura
acompanha o container (o desenho é refeito no tamanho novo, sem esticar o texto),
os números e as datas saem em pt-BR (`1.234,5`, `jan/21`) e as cores vêm dos
tokens `--chart-*`, então funcionam nos temas claro, escuro e sistema.

Comum a todos: `title` (obrigatório; vira o nome acessível), `description` (resumo
para leitor de tela), `height` (padrão `280` px), `legend` (padrão `true`; clicar
esconde ou mostra a série), `loading`, `emptyText` e `viewData` (padrão
`true`; alterna entre o gráfico e uma `Table` com os mesmos valores, o caminho
completo para quem não enxerga o gráfico). Passe o mouse, toque ou foque o
gráfico e use as setas do teclado: uma caixa mostra o valor de cada série. `null`
é "sem dado": falha na linha, barra ausente, célula hachurada, nunca zero.

**Animação** (`animation`, padrão `false`): na entrada, as linhas se desenham da
esquerda para a direita, as barras crescem a partir do zero e os pontos e as
células surgem; rótulos e referências chegam depois. É só CSS e roda uma vez,
quando o gráfico aparece: dados que chegam depois (atualização periódica, por
exemplo) não reiniciam a animação. Com "reduzir movimento" ligado no sistema
(`prefers-reduced-motion`), nada se mexe. O `Stat` também aceita `animation`
para o minigráfico da `trend`. Prefira deixar desligado em painéis abertos
todo dia: a animação ajuda em apresentações, mas atrasa a leitura.

```tsx
import {
  BarChart,
  ComboChart,
  ScatterChart,
  LineChart,
  Stat,
  Heatmap,
  linearRegression,
} from '@celke/kole-react';

const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

// séries no tempo: faixa sombreada no eixo X e linha de referência
<LineChart
  title="Faturamento mensal"
  data={[{ month: '2025-10', value: 248000 }, { month: '2025-11', value: null }, { month: '2025-12', value: 342000 }]}
  xAxis={{ key: 'month', type: 'date' }}
  yAxis={{ label: 'Faturamento', format: brl }}
  series={[{ key: 'valor', label: 'Faturamento' }]}
  area
  bands={[{ from: '2025-11', until: '2025-12', label: 'Fim de ano' }]}
  references={[{ value: 260000, label: 'Média mensal' }]}
/>;

// barras: várias séries ficam agrupadas; `diverging` pinta acima e abaixo de zero;
// `orientation="horizontal"` serve para rankings (rótulo longo quebra em duas linhas)
<BarChart
  title="Faturamento acima ou abaixo da meta"
  data={[{ month: '2026-05', difference: -12 }, { month: '2026-06', difference: 8.5 }]}
  xAxis={{ key: 'month', type: 'date' }}
  yAxis={{ unit: 'mil R$' }}
  series={[{ key: 'difference', label: 'Diferença para a meta' }]}
  diverging
/>;

// dois eixos: a legenda diz o eixo de cada série ("Ticket médio (R$, eixo direito)")
<ComboChart
  title="Pedidos e ticket médio"
  data={[{ month: '2026-05', orders: 1420, ticket: 198.4 }, { month: '2026-06', orders: 1510, ticket: 203.1 }]}
  xAxis={{ key: 'month', type: 'date' }}
  yAxis={{ label: 'Pedidos' }}
  rightYAxis={{ label: 'Ticket médio', unit: 'R$' }}
  bars={[{ key: 'orders', label: 'Pedidos' }]}
  rows={[{ key: 'ticket', label: 'Ticket médio' }]}
/>;

// um ponto por item; `regression` desenha a reta e mostra r, r² e n
<ScatterChart
  title="Preço × unidades vendidas"
  data={products} // [{ product: 'Café torrado — 500 g', price: 18.9, units: 610, promo: false }, …]
  xAxis={{ label: 'Preço', unit: 'R$' }}
  yAxis={{ label: 'Unidades vendidas' }}
  xKey="price"
  yKey="units"
  labelKey="product"
  accentKey="promo"
  regression
  rating="Estatísticas a mais (como o p-valor) são calculadas pelo app."
/>;

// grade de células (ex.: hora × dia da semana); com muitas linhas, rola com os rótulos das colunas presos no topo
<Heatmap
  title="Pedidos por hora e dia da semana"
  rows={['08h', '09h']}
  columns={['seg', 'ter']}
  values={[{ row: '08h', column: 'seg', value: 72 }, { row: '08h', column: 'ter', value: null }]}
  unit="pedidos"
/>;

// minigráfico abaixo do valor, na cor do indicador
<Stat label="Pedidos em junho" value={1510} color="var(--chart-3)" trend={[1180, 1240, 1320, 1290, 1420, 1510]} />;

// a mesma conta da dispersão, para usar no app: { slope, intercept, r, r2, n } ou null
const fit = linearRegression([{ x: 4.99, y: 880 }, { x: 18.9, y: 610 }, { x: 39.9, y: 190 }]);
```

Tipos do eixo X: `category` (texto, uma faixa por item), `date` (`Date`,
timestamp ou texto `aaaa-mm-dd`/`aaaa-mm`; o rótulo se ajusta a dados diários,
mensais ou anuais) e `number`. Os rótulos do eixo X nunca se sobrepõem: se não
couberem, aparece um a cada N. `axis.format` troca o formato dos números
(eixo, caixa de detalhes e tabela).

Tokens (definidos nos dois temas; redefina no CSS do app para mudar a paleta):

| Token | Uso |
|---|---|
| `--chart-1` a `--chart-6` | Cores das séries, nessa ordem (contraste de 3:1 ou mais contra `--surface`) |
| `--chart-pos` / `--chart-neg` | Barras divergentes, acima e abaixo de zero |
| `--chart-seq-1` a `--chart-seq-5` | Escala do mapa de calor, do valor mais baixo ao mais alto |
| `--chart-grid`, `--chart-axis`, `--chart-text` | Linhas de grade, eixos e rótulos |
| `--chart-band` | Faixa sombreada de destaque |

**Volume de pontos:** cada gráfico é fluido até cerca de 2.000 pontos. Séries
maiores devem chegar agregadas (por exemplo, os pedidos de anos somados por mês
em vez de um ponto por pedido, ou o mapa de calor em vez de uma linha só).

Utilitários (lógica pura, também exportados): validadores BR (`isCpf`, `isCnpj`,
`isCnh`, `isImei`, `validate(type, value)`…), `FIELD_TYPES` (máscara +
placeholder + regra por tipo), `BR_STATES`/`PERSON_TYPES`, por extenso
(`numberToWords`, `currencyToWords`, `joinList`), texto
(`normalize`, `properName`, `shortName`, `initials`, `formatCpfCnpj`), datas
pt-BR (`parseBrDate`, `formatBrDate`…), `entityTitle`/`fileName`,
anexos (`formatBytes`, `fileKind`, `fileIcon`), senha
(`validatePassword`, `passwordStrength`), picklist, JWT (`decodeJwt`, `isJwtExpired`…)
e `severityColor`. A demo do repositório tem uma página interativa de cada um
(`#/utilities`).

Convenções:

- Campos são controlados por `value` + `onChange`; aceitam `label`, `tooltip`,
  `error`, `warning`, `required` e `variant="inline"` (pílula com rótulo dentro,
  para barras de filtro).
- Severidades: `success`, `info`, `warning`, `danger`, `neutral` (botão: `primary`, `secondary`,
  `success`, `warning`, `danger`).
- Ícones: [Lucide](https://lucide.dev/icons) (SVG, já incluso no pacote). Passe o
  nome (`icon="save"`, `icon="trash-2"`) ou o componente
  (`import { Rocket } from 'lucide-react'` → `icon={<Rocket />}`). Só os ícones
  registrados entram no bundle; para usar outro pelo nome, registre uma vez:
  `registerIcons({ rocket: Rocket })`. Um nome não registrado avisa no console
  em desenvolvimento.
- Pendência de campo: o erro aparece ao **sair** do campo depois de digitar, ou
  quando o `Form` tenta salvar (todos os campos acusam). Um valor carregado de
  fora que não atende ao formato não é recusado: vira aviso âmbar.
- Grade do `FormSection`: 4 colunas na página, 3 no modal; `className="kl-col-2"`,
  `kl-col-3` ou `kl-col-full` alarga o campo.
- Cadastro com vários formulários: passe `menu` (itens com `id`, `label`,
  `icon`, `href`) e `activeMenu` ao `Form` de cada página; o menu lateral liga
  os formulários entre si, cada um com o próprio Salvar.

## Tema e tokens

Toda cor/medida vem de variáveis CSS (os tokens). Para mudar a marca, redefina
os tokens no CSS do app (a ordem dos imports não importa, veja [CSS](#css)) — por exemplo
`--navy` (marinho da sidebar), `--primary` (azul de ação) e `--brand-light` (laranja
do item ativo). O tema escuro tem valores próprios, então redefina lá também:

```css
:root {
  --primary: #0f766e;
  --primary-ink: #115e59;
}
[data-theme='dark'] {
  --primary: #2dd4bf;
  --primary-ink: #5eead4;
}
```

O tema vem do atributo `data-theme` no `<html>`: `light`, `dark` ou `system`
(segue o modo do sistema operacional, inclusive se ele mudar com a página
aberta). No `UiProvider`, são os temas `light`, `dark` e `system`
(`defaultTheme`, `setTheme`). Enquanto a pessoa não escolhe, vale o
`defaultTheme`, e sem ele o `system`. `dark` no `usePreferences()` diz o que
está na tela. A densidade usa as classes `density-compact`, `density-comfortable` e
`density-cozy` no `<body>`. O `UiProvider` cuida de tudo isso. A lista
completa de tokens, com os valores dos dois temas, está em
`@celke/kole-react/tokens.css`.

Para usar só os tokens fora do React: `@import '@celke/kole-react/tokens.css';`
e `<html data-theme="system">` (ou `light`/`dark`) para escolher o tema sem JS.

## CSS

Classes CSS usam o prefixo `kl-`, e todo o CSS da biblioteca fica na camada
`@layer kole`. CSS fora de camada sempre vence CSS em camada, então o CSS do
app personaliza o kole sem disputar especificidade nem depender da ordem dos
imports. O lado oposto: uma regra global do app (`a { color: … }`,
`h1 { font-size: … }`) também atinge os componentes, por isso escope as regras
de elemento do app (por exemplo, `.content-artigo h1`).

### Com Tailwind 4

A ordem das camadas precisa ser declarada **antes** de qualquer CSS, então o
CSS do app (com o Tailwind) é importado antes do `styles.css`:

```css
/* app.css — esta linha vem antes do @import do Tailwind */
@layer theme, base, kole, components, utilities;
@import 'tailwindcss';
@import '@celke/kole-react/tailwind.css'; /* opcional: a ponte abaixo */
```

```tsx
// main.tsx
import './app.css';
import '@celke/kole-react/styles.css';
```

Assim o kole vence o preflight do Tailwind (botões e campos mantêm o estilo) e
os utilitários vencem o kole (`<Button className="mt-4" />` funciona). Se o
`styles.css` vier primeiro, a camada `kole` fica abaixo do preflight e os
componentes perdem o estilo.

A ponte `@celke/kole-react/tailwind.css` faz duas coisas:

- o `dark:` do Tailwind segue o tema do kole (`data-theme`), e não o do sistema
  operacional, então uma tela com os dois não fica metade clara e metade escura;
- os tokens viram utilitários com o mesmo nome: `bg-surface`, `text-ink`,
  `text-t3`, `border-border`, `bg-pri`, `text-ok-fg`, `bg-err-bg`,
  `rounded-card`, `rounded-pill`… Como apontam para os tokens, trocam de tema
  junto com o kole. `font-sans` e `font-mono` passam a ser as fontes do kole.
  Para o site público: `max-w-site`, `rounded-site`, `rounded-site-2`,
  `shadow-site`, `text-site-hero`, `text-site-titulo`, `text-site-secao` e, sobre
  o marinho, `bg-navy text-site-escuro-t3`.

A densidade não chega aos utilitários: `p-4` e `h-10` são fixos, só os
componentes `kl-*` mudam com ela.

Vale igual para o site e para o sistema: os componentes de site (`SiteShell`,
`HeroSection`…) estão no mesmo `styles.css`, na mesma camada `kole`, então
`<SiteSection className="mt-8" />` funciona e o preflight não desfaz o estilo deles.

## Desenvolvimento

```bash
npm install
npm run dev          # http://localhost:5173 — demo com todos os componentes
npm run typecheck
npm run build        # dist/index.js + tipos (.d.ts) + dist/styles.css + dist/tokens.css + dist/tailwind.css
```

A demo usa o mesmo CSS do pacote (na camada `kole`, com o tema `system`), e o
`demo/demo.css` fica fora da camada, como o CSS de um app.

### Documentação

A demo tem a seção **Documentação** (`/#/docs/...`): Instalação, Tema e tokens,
Tailwind, Carregamento, Changelog e 60 páginas de componente, com exemplos ao vivo, o código
de cada exemplo e a tabela de props. Fica em `demo/docs/`:

- `nav.ts`: o catálogo (categoria → componente). O menu, o índice
  (`/#/docs/components`) e as rotas saem dele.
- `pages/components/<slug>.tsx`: a página de cada componente (`export
  default`), montada com `ComponentPage`. Componente novo = uma linha no
  catálogo + este arquivo.
- `examples/<slug>/<Name>.tsx`: cada arquivo é ao mesmo tempo o exemplo que roda
  e o código que a página mostra (os imports de `src` aparecem como
  `@celke/kole-react`). Na página: `<Example id="button/Colors" title="Cores" />`.
  As classes `demo-*` dos exemplos são só de layout da demo.
- `props.generated.json`: as props de todas as interfaces exportadas (`ButtonProps`
  vira `Button`; `ToastOptions`, `Column`… ficam com o próprio nome), lidas dos
  tipos TypeScript: nome, tipo, obrigatória, padrão e o comentário `/** … */` da
  prop como descrição. É gerado por `npm run docs:props`, que já roda no `dev` e
  no `build:demo`; `npm run docs:check` falha se estiver desatualizado.

### Teste visual

Captura cada página do menu da demo (`demo/nav.ts`) nos temas claro e escuro e
compara pixel a pixel com uma referência. Também confere que o tema `system`,
com o sistema operacional no escuro, sai igual ao tema escuro. Página nova no
menu entra no teste sozinha.

O print muda de um sistema operacional para outro, então a referência fica em
`tests/visual/__reference__/<sistema>/`. Só a de Linux vai para o git: é a que
o CI usa (`.github/workflows/visual.yml`, na imagem Docker do Playwright), em
todo PR e na `main`.

**Mudança visual de propósito:** o CI do PR vai falhar apontando as páginas que
mudaram (o relatório com as diferenças fica nos artefatos do workflow). Confira
e grave a referência nova: Actions → Teste visual → Run workflow, na branch do
PR, com "atualizar" marcado. O workflow faz o commit da referência na branch.

No Windows ou no macOS, o teste usa uma referência local, fora do git:

```bash
npx playwright install chromium   # uma vez
npm run visual:reference         # ANTES from mexer no CSS: grava a referência
npm run visual                    # depois: aponta cada página que mudou
npx playwright show-report        # diferenças side a side
```

Para comparar com uma versão já publicada, sirva a demo dela noutra porta (por
exemplo, num `git worktree` da tag) e gere a referência com
`KOLE_URL=http://localhost:5181 npm run visual:reference`.

Para testar uma versão que ainda não está no npm, instale direto do GitHub
(o `prepare` gera o `dist/` na instalação) ou de um pacote local:

```bash
npm i github:celkecursos/kole-react
# ou: gere o .tgz na pasta da biblioteca e instale no app
npm pack                                   # → celke-kole-react-<versão>.tgz
npm i ../kole-react/celke-kole-react-<versão>.tgz
```

Evite `npm i ../kole-react` (pasta): o npm cria um link e o bundler
pega o React do `node_modules` da biblioteca — dois Reacts no app quebram os hooks
(_Invalid hook call_). Se precisar do link durante o desenvolvimento, use
`resolve: { dedupe: ['react', 'react-dom'] }` no `vite.config` do app.

Publicar uma versão nova: `npm version patch` (só correção), `npm version minor`
(novidade que não quebra quem já usa) ou `npm version major` (muda a API ou
algo que exige ajuste no app; o `^1.x` dos apps não pega a major sozinho), registre no [CHANGELOG](CHANGELOG.md) e confira o conteúdo com
`npm pack --dry-run`. Depois do merge na `main`, publique pelo GitHub: Actions →
Publicar → Run workflow (`.github/workflows/publish.yml`). O npm confia nesse
workflow pela publicação confiável (Trusted Publisher, sem token) e o pacote
sai com o atestado de procedência. O workflow só deixa a versão em espera
(`npm stage publish`): ela vai ao ar depois que um mantenedor aprova com o
segundo fator, com `npm stage list @celke/kole-react` e `npm stage approve <id>`
(ou pelo site do npm). O workflow recusa versão que já está no npm.

## Autor

Criado por **Cesar Szpak**.

## Licença

MIT © 2026 Celke — veja o arquivo [LICENSE](https://github.com/celkecursos/kole-react/blob/main/LICENSE).
