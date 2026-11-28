import { expect, test } from '@playwright/test';
import type { NavItem } from '../../src';
import { NAV } from '../../demo/nav';
import { divergenciasPtBR } from '../../demo/i18n/menu';

/** Páginas da demo: todas as rotas do menu (demo/nav.ts), inclusive as dos submenus. */
const rotasDe = (itens: NavItem[]): string[] => itens.flatMap((i) => [...(i.route ? [i.route] : []), ...rotasDe(i.children ?? [])]);
const ROTAS = NAV.flatMap((secao) => rotasDe(secao.items));

for (const rota of ROTAS) {
  test(`demo ${rota}`, async ({ page }, info) => {
    const tema = info.project.name;
    // a escolha salva vale nas duas versões comparadas (a referência pode ser de antes do tema "sistema")
    await page.addInitScript((t) => localStorage.setItem('kl-preferences', JSON.stringify({ theme: ({ claro: 'light', escuro: 'dark', sistema: 'system' } as Record<string, string>)[t], density: 'comfortable' })), tema);
    // o seletor de idioma da topbar fica fora destas referências (o projeto `pt-BR`, em idioma.spec.ts, cobre o idioma);
    // escondido desde a primeira pintura, para a topbar medir o grupo da direita já sem ele
    await page.addInitScript(() => {
      const css = document.createElement('style');
      css.textContent = '.kl-topbar .kl-language { display: none !important; }';
      // "interactive" vem antes dos scripts de módulo (antes do React desenhar)
      document.addEventListener('readystatechange', () => document.readyState === 'interactive' && document.head.append(css));
    });
    // relógio parado: o painel e as conversas mostram horários relativos ("há 26 h")
    await page.clock.setFixedTime(new Date('2026-07-01T10:00:00-03:00'));
    await page.goto(`/#${rota}`);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    const nome = rota === '/' ? 'painel' : rota.slice(1).replace(/\//g, '-');
    // [data-visual-ignorar] = trecho que muda de propósito entre os projetos (ex.: o tema marcado)
    await expect(page).toHaveScreenshot(`${nome}.png`, { fullPage: true, mask: [page.locator('[data-visual-ignorar]')] });
  });
}

// o menu da demo sai do dicionário (demo/i18n): em pt-BR, cada rótulo tem que ser o mesmo do arquivo
test('menu: rótulos pt-BR iguais ao dicionário', () => {
  expect(divergenciasPtBR(NAV)).toEqual([]);
});
