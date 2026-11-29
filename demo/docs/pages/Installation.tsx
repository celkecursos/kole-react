import { Alert } from '../../../src';
import { useT } from '../../i18n/useT';
import { rich } from '../../i18n/rich';
import { Code } from '../Code';
import { GuidePage, Section } from '../DocPage';

const USO = `// main.tsx
import { createRoot } from 'react-dom/client';
import '@celke/kole-react/styles.css';
import { UiProvider } from '@celke/kole-react';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <UiProvider>
    <App />
  </UiProvider>,
);`;

const FIRST_SCREEN = `// App.tsx
import { Button, PageHeader, Card, useToast } from '@celke/kole-react';

export function App() {
  const toast = useToast();
  return (
    <main style={{ padding: 24 }}>
      <PageHeader title="Pedidos" icon="shopping-cart" />
      <Card title="Primeiro step">
        <Button label="Funcionou?" onClick={() => toast.success('Funcionou!')} />
      </Card>
    </main>
  );
}`;

const THEME_HEAD = `import { initialThemeScript } from '@celke/kole-react';

// no <head> (SSR: Next.js, React Router em mode framework)
<script dangerouslySetInnerHTML={{ __html: initialThemeScript({ defaultTheme: 'system' }) }} />`;

const TAILWIND = `/* app.css: a ordem das camadas vem antes do Tailwind */
@layer theme, base, kole, components, utilities;
@import 'tailwindcss';
@import '@celke/kole-react/tailwind.css'; /* opcional: tokens como utilitários */`;

export function InstallationDoc() {
  const { t } = useT();
  return (
    <GuidePage page="installation" icon="download">
      <Section id="install" title={t('docs.installation.sections.install')}>
        <Code language="bash" code="npm i @celke/kole-react" />
        <p className="doc-p">{rich(t('docs.installation.texts.packageEsmOnlyShips'))}</p>
      </Section>

      <Section id="provider" title={t('docs.installation.sections.provider')}>
        <Code code={USO} />
        <p className="doc-p">{rich(t('docs.installation.texts.uiproviderWiresUpTheme'))}</p>
      </Section>

      <Section id="first-screen" title={t('docs.installation.sections.firstScreen')}>
        <Code code={FIRST_SCREEN} />
      </Section>

      <Section id="theme-no-flash" title={t('docs.installation.sections.themeNoFlash')}>
        <p className="doc-p">{rich(t('docs.installation.texts.uiproviderAppliesThemeAfter'))}</p>
        <Code code={THEME_HEAD} />
        <p className="doc-p">{rich(t('docs.installation.texts.withoutSsrPasteInto'))}</p>
      </Section>

      <Section id="tailwind" title={t('docs.installation.sections.tailwind')}>
        <Code language="css" code={TAILWIND} />
        <Alert severity="warning" message={t('docs.installation.texts.importAppCssBefore')} />
      </Section>
    </GuidePage>
  );
}
