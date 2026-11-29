import { expect, test, type Page } from '@playwright/test';

// `pt-BR` project: the screens with library text, with Portuguese saved (the
// default is English, which demo.spec.ts screens already cover). From the demo, these come out in
// Portuguese: the menu, breadcrumb, titles, captions, cards and data.

const prepare = async (page: Page, route: string) => {
  await page.addInitScript(() => localStorage.setItem('kl-preferences', JSON.stringify({ theme: 'light', density: 'comfortable', language: 'pt-BR' })));
  await page.clock.setFixedTime(new Date('2026-07-01T10:00:00-03:00'));
  await page.goto(`/#${route}`);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
};

test('pt-BR: empty table', async ({ page }) => {
  await prepare(page, '/docs/components/table');
  const empty = page.locator('.kl-empty').first();
  await empty.scrollIntoViewIfNeeded();
  await expect(empty).toHaveScreenshot('empty-table.png');
});

test('pt-BR: pagination', async ({ page }) => {
  await prepare(page, '/docs/components/pagination');
  const pag = page.locator('.kl-pagination').first();
  await pag.scrollIntoViewIfNeeded();
  // the native <select> varies 1 px between captures (browser drawing, not library text)
  await expect(pag).toHaveScreenshot('pagination.png', { mask: [pag.locator('select')] });
});

test('pt-BR: calendar', async ({ page }) => {
  await prepare(page, '/advanced/calendar');
  await expect(page).toHaveScreenshot('calendar.png', { fullPage: true });
});

test('pt-BR: topbar with the language picker open', async ({ page }) => {
  await prepare(page, '/');
  await page.locator('.kl-topbar').getByRole('button', { name: 'Idioma: Português' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expect(page).toHaveScreenshot('topbar-language.png', { clip: { x: 0, y: 0, width: 1440, height: 260 } });
});

// translated demo frame: menu, breadcrumb and title (only the window, no scrolling)
test('pt-BR: component documentation', async ({ page }) => {
  await prepare(page, '/docs/components/button');
  await expect(page).toHaveScreenshot('frame-docs.png');
});

test('pt-BR: form with legends', async ({ page }) => {
  await prepare(page, '/orders/new');
  await expect(page).toHaveScreenshot('frame-form.png');
});

test('pt-BR: screen with cards', async ({ page }) => {
  await prepare(page, '/solutions/finance');
  await expect(page).toHaveScreenshot('frame-cards.png');
});
