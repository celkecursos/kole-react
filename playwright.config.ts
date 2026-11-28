import { defineConfig, devices } from '@playwright/test';

/**
 * Visual test of the demo: takes a screenshot of each page (light and dark theme) and
 * compares it with the reference in tests/visual/__referencia__/<sistema>/.
 *
 *   npm run visual:referencia   # generates the reference BEFORE touching the CSS
 *   npm run visual              # after the change: points out every difference
 *
 * The screenshot changes from one operating system to another, so each has its own
 * folder. Only the Linux one goes into git: it's the one CI (.github/workflows/visual.yml)
 * uses, generated in the Playwright Docker image. To compare with another version,
 * run it on its own server and point KOLE_URL to it when generating the reference
 * — without KOLE_URL, the local `vite` starts.
 */
const PORTA = 5180;
const externo = process.env['KOLE_URL'];

export default defineConfig({
  testDir: './tests/visual',
  snapshotPathTemplate: '{testDir}/__referencia__/{platform}/{projectName}/{arg}{ext}',
  fullyParallel: true,
  retries: 0,
  forbidOnly: !!process.env['CI'],
  reporter: [['list'], ['html', { open: 'never' }]],
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css', maxDiffPixels: 0 },
  },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: externo ?? `http://localhost:${PORTA}`,
    viewport: { width: 1440, height: 900 },
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
  },
  projects: [
    { name: 'claro', use: { colorScheme: 'light' }, testMatch: 'demo.spec.ts' },
    { name: 'escuro', use: { colorScheme: 'dark' }, testMatch: 'demo.spec.ts' },
    // "system" theme with the system in dark mode: must come out the same as dark (compares with the same reference;
    // it stays out of visual:referencia, which only records light and dark)
    { name: 'sistema', use: { colorScheme: 'dark' }, testMatch: 'demo.spec.ts', snapshotPathTemplate: '{testDir}/__referencia__/{platform}/escuro/{arg}{ext}' },
    // library texts in Portuguese (the default is English): only the screens with library text (idioma.spec.ts)
    { name: 'pt-BR', use: { colorScheme: 'light' }, testMatch: 'idioma.spec.ts' },
  ],
  webServer: externo
    ? undefined
    : { command: `npx vite --port ${PORTA} --strictPort`, url: `http://localhost:${PORTA}`, reuseExistingServer: true },
});
