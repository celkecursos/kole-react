import { expect, test, type Page } from '@playwright/test';

// `code` project: behavior of CodeBlock and of the code inside ArticleContent (no screenshot), on
// the Code block docs page. The demo registers a demo highlighter that acts only inside
// [data-demo-highlight].

const open = async (page: Page, theme: 'light' | 'dark') => {
  await page.addInitScript((t) => localStorage.setItem('kl-preferences', JSON.stringify({ theme: t, density: 'comfortable', language: 'pt-BR' })), theme);
  await page.goto('/#/docs/components/code-block');
  await page.waitForLoadState('networkidle');
};

test('html of an article: each pre gets the bar (language + Copy) once', async ({ page }) => {
  await open(page, 'light');
  const article = page.locator('#article .kl-article');
  const blocks = article.locator('.kl-code-block');
  await expect(blocks).toHaveCount(2);
  await expect(blocks.nth(0).locator('.kl-code-block-lang')).toHaveText('php');
  await expect(blocks.nth(1).locator('.kl-code-block-lang')).toHaveText('');
  await expect(blocks.locator('.kl-code-block-top button')).toHaveCount(2);
  await expect(blocks.locator('pre.kl-code-block-pre[tabindex="0"]')).toHaveCount(2);
  // code in the middle of a paragraph stays as it is
  await expect(article.locator('p > code').first()).toHaveText('pre');
});

test('Copy copies the plain text of the code and announces it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, 'light');
  const block = page.locator('#article .kl-code-block').first();
  await block.locator('.kl-code-block-top button').click();
  await expect(block.locator('.kl-code-block-top button')).toHaveAccessibleName('Código copiado');
  await expect(block.locator('.kl-sr')).toHaveText('Código copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Route::get('/pedidos', [OrderController::class, 'index'])->name('orders.index');");
});

test('JSX: pre > code becomes a CodeBlock', async ({ page }) => {
  await open(page, 'light');
  const block = page.locator('#articlejsx .kl-article > .kl-code-block');
  await expect(block).toHaveCount(1);
  await expect(block.locator('.kl-code-block-lang')).toHaveText('js');
  await expect(block.locator('code.language-js')).toContainText('items.reduce');
});

test('the registered highlighter colors with the --code-* tokens of the theme', async ({ context }) => {
  for (const [theme, color] of [['light', 'rgb(109, 40, 217)'], ['dark', 'rgb(196, 167, 255)']] as const) {
    // a new page per theme: the same /#… address doesn't reload the page
    const page = await context.newPage();
    await open(page, theme);
    const keyword = page.locator('#highlight .token.keyword').first();
    await expect(keyword).toBeVisible();
    await expect(keyword).toHaveCSS('color', color);
    // the article (html and JSX) is colored too
    await expect(page.locator('#article .token').first()).toBeAttached();
    await expect(page.locator('#articlejsx .token').first()).toBeAttached();
    await page.close();
  }
});

test('code outside [data-demo-highlight] is not colored (the docs code stays plain)', async ({ page }) => {
  await open(page, 'light');
  await expect(page.locator('#basic .kl-code-block')).toHaveCount(3);
  await expect(page.locator('#basic .token')).toHaveCount(0);
});
