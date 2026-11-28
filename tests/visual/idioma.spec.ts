import { expect, test, type Page } from '@playwright/test';

// `pt-BR` project: the screens with library text, with Portuguese saved (the
// default is English, which demo.spec.ts screens already cover). From the demo, these come out in
// Portuguese: the menu, breadcrumb, titles, captions, cards and data.

const preparar = async (page: Page, rota: string) => {
  await page.addInitScript(() => localStorage.setItem('kl-preferences', JSON.stringify({ theme: 'light', density: 'comfortable', language: 'pt-BR' })));
  await page.clock.setFixedTime(new Date('2026-07-01T10:00:00-03:00'));
  await page.goto(`/#${rota}`);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
};

test('pt-BR: tabela vazia', async ({ page }) => {
  await preparar(page, '/docs/componentes/tabela');
  const vazia = page.locator('.kl-empty').first();
  await vazia.scrollIntoViewIfNeeded();
  await expect(vazia).toHaveScreenshot('tabela-vazia.png');
});

test('pt-BR: paginação', async ({ page }) => {
  await preparar(page, '/docs/componentes/paginacao');
  const pag = page.locator('.kl-pagination').first();
  await pag.scrollIntoViewIfNeeded();
  // the native <select> varies 1 px between captures (browser drawing, not library text)
  await expect(pag).toHaveScreenshot('paginacao.png', { mask: [pag.locator('select')] });
});

test('pt-BR: calendário', async ({ page }) => {
  await preparar(page, '/avancado/calendario');
  await expect(page).toHaveScreenshot('calendario.png', { fullPage: true });
});

test('pt-BR: topbar com o seletor de idioma aberto', async ({ page }) => {
  await preparar(page, '/');
  await page.locator('.kl-topbar').getByRole('button', { name: 'Idioma: Português' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expect(page).toHaveScreenshot('topbar-idioma.png', { clip: { x: 0, y: 0, width: 1440, height: 260 } });
});

// translated demo frame: menu, breadcrumb and title (only the window, no scrolling)
test('pt-BR: documentação de componente', async ({ page }) => {
  await preparar(page, '/docs/componentes/botao');
  await expect(page).toHaveScreenshot('moldura-docs.png');
});

test('pt-BR: formulário com legendas', async ({ page }) => {
  await preparar(page, '/pedidos/novo');
  await expect(page).toHaveScreenshot('moldura-form.png');
});

test('pt-BR: tela com cards', async ({ page }) => {
  await preparar(page, '/solucoes/financas');
  await expect(page).toHaveScreenshot('moldura-cards.png');
});
