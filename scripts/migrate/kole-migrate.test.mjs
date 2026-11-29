// node --test scripts/migrate
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
let folder;
let result;
let app;
let css;
let blade;

before(async () => {
  // the example goes to a temp folder, but with `paths` pointing to kole's src
  folder = mkdtempSync(join(HERE, '.tmp-'));
  cpSync(join(HERE, 'example'), folder, { recursive: true });
  const { migrate } = await import('./kole-migrate.mjs');
  result = migrate([folder], { write: true });
  app = readFileSync(join(folder, 'src/App.tsx'), 'utf8');
  css = readFileSync(join(folder, 'src/style.css'), 'utf8');
  blade = readFileSync(join(folder, 'views/tela.blade.php'), 'utf8');
});
after(() => rmSync(folder, { recursive: true, force: true }));

const pending = () => result.toCheck.map((p) => `${p.reason}: ${p.excerpt}`).join('\n');

test('imports e arquivo de estilos', () => {
  assert.match(app, /import \{ Button, TextField, Table, type ButtonProps, formatCurrency, useToast, usePreferences \} from '@celke\/kole-react';/);
  assert.match(app, /import '@celke\/kole-react\/styles\.css';/);
  assert.match(css, /@import '@celke\/kole-react\/styles\.css';/);
});

test('componentes, props e valores', () => {
  assert.match(app, /<Button label="Salvar" severity="secondary" size=\{tamanho\} onClick=\{\(\) => toast\.success\('Salvo'\)\} \/>/);
  assert.match(app, /<TextField label="Nome" value=\{nome\} onChange=\{setNome\} \/>/);
  assert.match(app, /<Table rows=\{pedidos\} columns=\{\[\{ field: 'rotulo', label: 'Rótulo' \}\]\} \/>/);
  assert.match(app, /<Kole\.Button label="Pelo namespace" \/>/);
});

test('valor que chega ao kole por variável e por objeto tipado', () => {
  assert.match(app, /const tamanho = nome \? 'pequeno' : 'grande';/, 'variável solta não é tipada pelo kole: fica (e o TypeScript acusa depois)');
  assert.match(app, /const config: SemRotulo = \{ severity: 'secondary' \};/);
});

test('desestruturação e tipos', () => {
  assert.match(app, /function MeuBotao\(\{ label: rotulo, \.\.\.resto \}: ButtonProps\)/);
  assert.match(app, /<Button label=\{rotulo\} \{\.\.\.resto\} \/>/);
  assert.match(app, /type SoRotulo = ButtonProps\['label'\];/);
  assert.match(app, /Omit<ButtonProps, 'label' \| 'size'>/);
  assert.match(app, /const \{ language: idioma, setLanguage: definirIdioma \} = usePreferences\(\);/);
});

test('dados do app ficam como estão', () => {
  assert.match(app, /interface Pedido \{\s+id: number;\s+rotulo: string;\s+valor: number;/);
  assert.match(app, /\[\{ id: 1, rotulo: 'A', valor: 10 \}\]/);
  assert.match(app, /\{pedidos\[0\]\.rotulo\}/);
  assert.match(app, /formatCurrency\(pedidos\[0\]\.valor\)/);
  // app component whose props are kole's (BotaoProps): the prop changes too
  assert.match(app, /<MeuBotao label="Outro" \{\.\.\.config\} \/>/);
});

test('classes, tokens e chave do navegador', () => {
  assert.match(app, /className=\{`kl-card demo-propria`\}|className="kl-card demo-propria"/);
  assert.match(app, /'--chart-1': 'red', color: 'var\(--brand\)'/);
  assert.match(app, /`kl-btn kl-btn--\$\{/);
  assert.match(app, /localStorage\.removeItem\('kl-preferences'\)/);
  assert.match(pending(), /class built at runtime: rename the base and check the values: lp-btn--/);
});

test('chaves dos textos por caminho e placeholders', () => {
  const messages = readFileSync(join(folder, 'src/Texts.tsx'), 'utf8');
  assert.match(messages, /messages=\{\{ 'pt-BR': \{ table: \{ label: 'Dados de \{name\}' \}, rating: \{ outOf: '\{value\} de \{max\}' \}, period: \{ from: 'Desde' \} \} \}\}/);
  assert.match(messages, /const \{ close: fechar \} = t\.common;/);
  assert.match(messages, /\{t\.chat\.newChat\}/);
});

test('classes de estado só junto de classe do kole', () => {
  const messages = readFileSync(join(folder, 'src/Texts.tsx'), 'utf8');
  assert.match(messages, /\['kl-kanban-card', aberto \? 'is-open' : ''\]/);
  assert.match(messages, /<span className=\{aberto \? 'is-aberto' : ''\}>/);
  assert.match(css, /\.kl-kanban-card\.is-open \{ color: red; \}/);
  assert.match(css, /\.minha-lista \.is-aberto \{ color: blue; \}/);
});

test('dataset só é avisado', () => {
  assert.match(app, /el\.dataset\.cor \?\? el\.dataset\['buscaOpcao'\]/);
  assert.match(pending(), /data-cor became data-color \(dataset\.color\).*: el\.dataset\.cor/);
  assert.match(pending(), /data-busca-opcao became data-search-option \(dataset\.searchOption\).*: el\.dataset\['buscaOpcao'\]/);
});

test('CSS', () => {
  assert.match(css, /color: var\(--brand\);\s+border-color: var\(--chart-3\);\s+--minha-cor: red;/);
  assert.match(css, /\.kl-card \.kl-btn--secondary,\s+\.kl-kanban-card\[data-color='azul'\]/);
  assert.match(css, /\.lp-classe-que-nao-existe/, 'classe que não está na tabela fica e vai para o relatório');
  assert.match(pending(), /not found in the table.*lp-classe-que-nao-existe/);
});

test('Blade', () => {
  assert.match(blade, /<x-kole::button label="Salvar" severity="secondary" :disabled="\$ocupado" \/>/);
  assert.match(blade, /<x-kole::text-field label="Nome" name="nome" \/>/);
  assert.match(blade, /<div class="kl-card minha-classe">/);
  assert.match(pending(), /Blade component not in the table.*componente-inventado/);
});

test('class inside a regex', () => {
  assert.ok(app.includes('export const comClasseEmRegex = /kl-btn--secondary/;'));
});

test('Blade: kole-laravel names (unchanged components, Blade-only ones, data-* and classes)', () => {
  assert.match(blade, /<x-kole::avatar name="Ana" \/>/);
  assert.match(blade, /<x-kole::page title="Painel">/);
  assert.match(blade, /<\/x-kole::page>/);
  assert.match(blade, /<form data-kl-confirm="Remover\?" class="kl-desktop-only"><\/form>/);
  assert.match(blade, /<x-kole::pagination :paginator="\$users" :per-page="\[10, 20\]" \/>/);
  assert.match(blade, /<x-kole::checkbox-field appearance="switch" required \/>/);
  // named slots of a kole component, and kole values inside a bound expression
  assert.ok(blade.includes('<x-slot:tools><button>x</button></x-slot>'));
  assert.ok(blade.includes('<x-slot name="footer">pé</x-slot>'));
  assert.ok(blade.includes(`:severity="$ativo ? 'success' : 'neutral'" label="Situação"`));
  // a `>` inside an attribute (=>), array keys of a kole prop and the closing slot tag
  assert.ok(blade.includes("<x-kole::app-shell :environment=\"['label' => 'Homologação']\" version=\"v1\"><x-slot:footer>pé</x-slot:footer></x-kole::app-shell>"));
  // a state class inside a kole component is renamed; outside, with no kole class, it stays
  assert.ok(blade.includes('<x-kole::table><tr><td class="is-featured">Ana</td></tr></x-kole::table>'));
  assert.ok(blade.includes('<div class="is-destaque minha">fica</div>'));
  // the app's own component keeps its slot names
  assert.ok(blade.includes('<x-minha-caixa><x-slot:acoes>fica</x-slot></x-minha-caixa>'));
  // a component whose name doesn't change isn't listed to check by hand
  assert.doesNotMatch(pending(), /x-kole::(avatar|page)\b/);
});
