import { expect, test } from '@playwright/test';
import type { NavItem } from '../../src';
import { NAV } from '../../demo/nav';
import { divergenciasPtBR } from '../../demo/i18n/menu';

/** Demo pages: every menu route (demo/nav.ts), including the submenus'. */
const rotasDe = (itens: NavItem[]): string[] => itens.flatMap((i) => [...(i.route ? [i.route] : []), ...rotasDe(i.children ?? [])]);
const ROTAS = NAV.flatMap((secao) => rotasDe(secao.items));

for (const rota of ROTAS) {
  test(`demo ${rota}`, async ({ page }, info) => {
    const tema = info.project.name;
    // the saved choice applies to both compared versions (the reference may predate the "system" theme)
    await page.addInitScript((t) => localStorage.setItem('kl-preferences', JSON.stringify({ theme: ({ claro: 'light', escuro: 'dark', sistema: 'system' } as Record<string, string>)[t], density: 'comfortable' })), tema);
    // the topbar language picker stays out of these references (the `pt-BR` project, in idioma.spec.ts, covers the language);
    // hidden from the first paint, so the topbar measures the right group already without it
    await page.addInitScript(() => {
      const css = document.createElement('style');
      css.textContent = '.kl-topbar .kl-language { display: none !important; }';
      // "interactive" comes before module scripts (before React draws)
      document.addEventListener('readystatechange', () => document.readyState === 'interactive' && document.head.append(css));
    });
    // frozen clock: the dashboard and the conversations show relative times ("26 h ago")
    await page.clock.setFixedTime(new Date('2026-07-01T10:00:00-03:00'));
    await page.goto(`/#${rota}`);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    const nome = rota === '/' ? 'painel' : rota.slice(1).replace(/\//g, '-');
    // [data-visual-ignorar] = a part that changes on purpose between projects (e.g. the checked theme)
    await expect(page).toHaveScreenshot(`${nome}.png`, { fullPage: true, mask: [page.locator('[data-visual-ignorar]')] });
  });
}

// the demo menu comes from the dictionary (demo/i18n): in pt-BR, each label must match the file's
test('menu: rótulos pt-BR iguais ao dicionário', () => {
  expect(divergenciasPtBR(NAV)).toEqual([]);
});
