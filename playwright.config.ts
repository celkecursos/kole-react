import { defineConfig, devices } from '@playwright/test';

/**
 * Visual test of the demo: takes a screenshot of each page (light and dark theme) and
 * compares it with the reference in tests/visual/__reference__/<system>/.
 *
 *   npm run visual:reference   # generates the reference BEFORE touching the CSS
 *   npm run visual              # after the change: points out every difference
 *
 * The screenshot changes from one operating system to another, so each has its own
 * folder. Only the Linux one goes into git: it's the one CI (.github/workflows/visual.yml)
 * uses, generated in the Playwright Docker image. To compare with another version,
 * run it on its own server and point KOLE_URL to it when generating the reference
 * — without KOLE_URL, the local `vite` starts.
 */
const PORT = 5180;
const external = process.env['KOLE_URL'];

export default defineConfig({
  testDir: './tests/visual',
  snapshotPathTemplate: '{testDir}/__reference__/{platform}/{projectName}/{arg}{ext}',
  fullyParallel: true,
  retries: 0,
  forbidOnly: !!process.env['CI'],
  reporter: [['list'], ['html', { open: 'never' }]],
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css', maxDiffPixels: 0 },
  },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: external ?? `http://localhost:${PORT}`,
    viewport: { width: 1440, height: 900 },
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
  },
  projects: [
    { name: 'light', use: { colorScheme: 'light' }, testMatch: 'demo.spec.ts' },
    { name: 'dark', use: { colorScheme: 'dark' }, testMatch: 'demo.spec.ts' },
    // "system" theme with the system in dark mode: must come out the same as dark (compares with the same reference;
    // it stays out of visual:reference, which only records light and dark)
    { name: 'system', use: { colorScheme: 'dark' }, testMatch: 'demo.spec.ts', snapshotPathTemplate: '{testDir}/__reference__/{platform}/dark/{arg}{ext}' },
    // library texts in Portuguese (the default is English): only the screens with library text (language.spec.ts)
    { name: 'pt-BR', use: { colorScheme: 'light' }, testMatch: 'language.spec.ts' },
    // behavior of the code blocks (no screenshot): mounting, Copy and highlighting
    { name: 'code', use: { colorScheme: 'light' }, testMatch: 'code.spec.ts' },
  ],
  webServer: external
    ? undefined
    : { command: `npx vite --port ${PORT} --strictPort`, url: `http://localhost:${PORT}`, reuseExistingServer: true },
});
