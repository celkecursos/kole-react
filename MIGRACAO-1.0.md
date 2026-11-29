# Migrar da 0.7 para a 1.0

[English](MIGRACAO-1.0.en.md) · [Español](MIGRACAO-1.0.es.md)

A 1.0 passa a API do `@celke/kole-react` para o inglês: componentes, props,
valores de prop, classes CSS, tokens, chaves dos textos e a chave salva no
navegador. O comportamento é o mesmo; a lista completa está no
[CHANGELOG](CHANGELOG.md#100).

A troca é feita pelo `kole-migrate`, que vem no pacote. Ele lê o código do app
com os tipos da 0.7 para saber o que é do kole: o `rotulo` de um `<Botao>` vira
`label`, mas um campo `rotulo` dos dados do próprio app fica como está.

Tempo esperado: alguns minutos para o script e de minutos a uma hora para o que
ele lista para conferir à mão, conforme o tamanho do app.

## Antes de começar

- O app precisa estar na **0.7** (`npm install @celke/kole-react@0.7`),
  funcionando, com typecheck e build passando. Vindo de uma versão mais antiga,
  suba para a 0.7 primeiro e siga o CHANGELOG dela.
- Uma branch só para a migração, sem alterações pendentes: o script reescreve
  os arquivos no lugar, e o `git diff` é a revisão.
- Node 18 ou mais novo.
- **App que também usa o `kole-laravel`** (Inertia + Blade): migre os dois
  juntos, com a kole-react 1.0.1 ou mais nova (a primeira com os nomes do
  `kole-laravel` na tabela) e o `kole-laravel` 1.0. A mesma rodada do
  `kole-migrate` troca o React e as views Blade; depois, atualize os dois
  pacotes. O kole-laravel 0.x continua com as classes `lp-` e a chave
  `lp-preferencias`: com ele, as telas Blade perderiam o estilo e o tema
  escolhido. O que muda no lado Blade está no CHANGELOG do `kole-laravel`.
- O script usa o TypeScript do próprio app. Em app só com JavaScript, inclua o
  TypeScript no `npx`: `npx -p @celke/kole-react@1 -p typescript kole-migrate`.

## Passo a passo

Na raiz do app (onde fica o `package.json`):

```sh
# 1. simulação: lista cada troca, arquivo por arquivo, sem gravar nada
npx -p @celke/kole-react@1 kole-migrate

# 2. aplica (com relatório em JSON, útil em app grande)
npx -p @celke/kole-react@1 kole-migrate --write --report kole-migrate.json

# 3. só agora troca a versão instalada
npm install @celke/kole-react@1

# 4. segunda passada, já com a 1.0: o que o app monta por conta própria
npx kole-migrate --types --write

# 5. o TypeScript aponta o que sobrou
npx tsc --noEmit
npm run build
```

1. **Simulação.** Leia o resumo do fim (`N change(s) in M file(s)`) e a lista
   **To check by hand**. Se aparecer `could not resolve @celke/kole-react`, a
   0.7 não está instalada no app: instale e rode de novo (sem ela o script só
   troca classes, tokens e imports).
2. **Aplicar.** Rode com `--write`. Revise o `git diff` como se fosse um PR.
3. **Conferir à mão** os itens listados (veja a tabela abaixo).
4. **Instalar a 1.0** só depois do passo 2: o script precisa dos tipos da 0.7.
5. **Segunda passada.** Com os tipos da 1.0, o `kole-migrate --types` lê os erros
   do typecheck e troca, pela tabela, o que o app monta por conta própria e só
   depois passa ao kole: chaves de listas e objetos sem tipo (inclusive dentro de
   `.map` e de funções do app), as leituras dessas chaves (`o.valor` →
   `o.value`), valores em texto e os tipos próprios do app (`type Tom = 'ok' |
   'err'`). Rode sem `--write` para ver antes. Ela também lista o que precisa de
   decisão sua (veja a tabela abaixo).
6. **Typecheck e build.** O que sobrar é uma troca que nenhuma das passadas
   alcançou. O nome novo está na tabela
   `node_modules/@celke/kole-react/dist/migrate/migracao-1.0.json`.
7. **Abrir as telas.** Veja principalmente:
   - páginas de `Form` e de `Tabs` com `page`: o cabeçalho virou o mesmo cartão
     do `PageHeader` das listagens;
   - tema, densidade e idioma escolhidos antes continuam (a 1.0 converte a chave
     antiga `lp-preferencias` para `kl-preferences`);
   - CSS do próprio app que mira classes ou tokens do kole.

Opções do `kole-migrate`:

| Opção | O que faz |
| --- | --- |
| `[pastas…]` | Onde procurar (padrão: a pasta atual). Em monorepo, passe a pasta do app. |
| `--write` | Grava as trocas. Sem ela, é só simulação. |
| `--report arquivo.json` | Salva em JSON as trocas (`files`: linha, tipo, de → para) e as pendências (`toCheck`). |
| `--table arquivo.json` | Usa outra tabela de nomes. |
| `--types` | Segunda passada, com a 1.0 instalada (passo 5). |
| `--quiet` | Mostra só o resumo. |

O script percorre `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.css`,
`.scss`, `.sass`, `.less`, `.html` e `.blade.php`, e ignora `node_modules`,
`dist`, `build`, `vendor`, `coverage`, `.next`, `.nuxt`, `storage` e pastas que
começam com ponto.

## O que conferir à mão

| Mensagem do script | O que fazer |
| --- | --- |
| `class built at runtime` | Classe montada em tempo de execução (`'lp-btn--' + cor`). O script trocou a base; confira se os valores que completam a classe também mudaram (`'kl-btn--' + color`, com `primary`, `secondary`…). |
| `class with the lp- prefix not found in the table` | Classe `lp-` que não existe no kole 1.0: é do próprio app (renomeie se quiser) ou foi removida. |
| `dataset key of a kole attribute` | `el.dataset.cor` num elemento do kole vira `el.dataset.color`. Se o elemento for do app, deixe como está. |
| `inline theme script` | O script do `<head>` que evita o piscar do tema: gere de novo com `initialThemeScript()` da 1.0 (veja o README, "Tema sem piscar ao abrir"). |
| `saved preferences key` | Código do app que lê `lp-preferencias` direto do `localStorage`: passe a ler `kl-preferences`, com valores em inglês (`{ theme: 'dark', density: 'compact', language }`). |
| `string with escapes` | Texto com escapes que o script não reescreve com segurança: troque à mão. |
| `the app's type X changed` | (`--types`) Um tipo do app (`type Tom = 'ok' \| 'err'`) passou a usar os valores do kole. Confirme que esses valores não vêm de um backend ou banco de dados; se vierem, desfaça e converta onde o valor chega ao kole. |
| `value typed outside a named union of the app` | (`--types`) Um valor com tipo escrito no próprio campo ou vindo de fora, talvez do backend (uma situação `'concluida'` usada como `state` da `Message`). Converta no app: `state: m.state === 'erro' ? 'error' : 'done'`. |
| `type error left` | (`--types`) Erro de tipo que a segunda passada não resolveu. |
| `Blade component not in the table: check the kole-laravel 1.0 name` | Só em app Laravel: um `<x-kole::…>` que não existe no `kole-laravel` (erro de digitação ou componente do próprio app com o prefixo `kole`). Confira o nome no README do `kole-laravel`. |

Casos que o script não aponta, mas o typecheck ou o uso revelam:

- **`onChange` nativo junto com `aoMudar`** num `CampoTexto` ou `CampoTextarea`:
  depois da troca os dois viram `onChange`. Fique com um só; na 1.0 o
  `onChange` recebe o valor.
- **react-hook-form com `register`** em `TextField`, `TextareaField` ou
  `CheckboxField`: use `Controller`, porque o `onChange` nativo deixou de ser
  aceito.
- **`key` como prop**: `Table` usa `getRowKey`, `SearchField` e `CardList` usam
  `getKey`, `AmountsProvider` usa `storageKey`.
- **Textos da biblioteca (`messages`)** montados fora do objeto passado ao
  provedor e repassados depois: as chaves e os marcadores (`{nome}` → `{name}`)
  mudaram.
- **Objetos que o app recebe de fora já prontos** (uma resposta da API passada
  direto como `options`): as chaves vêm do backend, então converta no app
  (`docs.map((d) => ({ value: d.id, label: d.nome }))`).

## Com um assistente de IA

Depois do passo 5, se sobrarem pendências ou erros de typecheck, cole este
pedido num assistente que tenha acesso ao código do app:

```text
Estou migrando este app de @celke/kole-react 0.7 para 1.0 (API em inglês).
O kole-migrate já rodou com --write e com --types --write; o relatório está em kole-migrate.json
(pendências no campo toCheck) e a tabela de nomes em
node_modules/@celke/kole-react/dist/migrate/migracao-1.0.json.

Para cada pendência do relatório e cada erro de `npx tsc --noEmit`:
1. Ache o nome antigo na tabela (exports, campos, literais, classes, tokens,
   mensagens, placeholders, estados) e use o nome novo.
2. Só troque o que é do kole: props, valores de prop, classes `lp-`/tokens do
   kole e chaves de `messages`. Não renomeie dados, variáveis ou textos do app.
3. Em TextField/TextareaField/CheckboxField com react-hook-form `register`,
   passe para `Controller`.
4. Não altere comportamento nem textos exibidos.
No fim, rode `npx tsc --noEmit` e o build, e liste o que ficou para eu decidir.
```

## Se der errado

O script não toca em nada fora dos arquivos do app e só grava com `--write`:
`git checkout .` volta tudo. Problemas na tabela ou no script podem ser
reportados nas issues do repositório, com o trecho de código e a linha do
relatório.
