// node --test scripts/migrar
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
let pasta;
let resultado;
let app;
let css;
let blade;

before(async () => {
  // o exemplo vai para uma pasta temporária, mas com o `paths` apontando para o src do kole
  pasta = mkdtempSync(join(AQUI, '.tmp-'));
  cpSync(join(AQUI, 'exemplo'), pasta, { recursive: true });
  const { migrar } = await import('./kole-migrate.mjs');
  resultado = migrar([pasta], { gravar: true });
  app = readFileSync(join(pasta, 'src/App.tsx'), 'utf8');
  css = readFileSync(join(pasta, 'src/estilo.css'), 'utf8');
  blade = readFileSync(join(pasta, 'views/tela.blade.php'), 'utf8');
});
after(() => rmSync(pasta, { recursive: true, force: true }));

const pendentes = () => resultado.pendencias.map((p) => `${p.motivo}: ${p.trecho}`).join('\n');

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
  // componente do app cujas props são as do kole (BotaoProps): a prop também muda
  assert.match(app, /<MeuBotao label="Outro" \{\.\.\.config\} \/>/);
});

test('classes, tokens e chave do navegador', () => {
  assert.match(app, /className=\{`kl-card demo-propria`\}|className="kl-card demo-propria"/);
  assert.match(app, /'--chart-1': 'red', color: 'var\(--brand\)'/);
  assert.match(app, /`kl-btn kl-btn--\$\{/);
  assert.match(app, /localStorage\.removeItem\('kl-preferences'\)/);
  assert.match(pendentes(), /class built at runtime: rename the base and check the values: lp-btn--/);
});

test('CSS', () => {
  assert.match(css, /color: var\(--brand\);\s+border-color: var\(--chart-3\);\s+--minha-cor: red;/);
  assert.match(css, /\.kl-card \.kl-btn--secondary,\s+\.kl-kanban-card\[data-color='azul'\]/);
  assert.match(css, /\.lp-classe-que-nao-existe/, 'classe que não está na tabela fica e vai para o relatório');
  assert.match(pendentes(), /not found in the table.*lp-classe-que-nao-existe/);
});

test('Blade', () => {
  assert.match(blade, /<x-kole::button label="Salvar" severity="secondary" :disabled="\$ocupado" \/>/);
  assert.match(blade, /<x-kole::text-field label="Nome" name="nome" \/>/);
  assert.match(blade, /<div class="kl-card minha-classe">/);
  assert.match(pendentes(), /Blade component not in the table.*componente-inventado/);
});
