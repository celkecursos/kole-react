import { Alert } from '../../../src';
import { Code } from '../Code';
import { GuidePage, Section } from '../DocPage';
import { useT } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const CSS_APP = `/* app.css: this line comes before Tailwind's @import */
@layer theme, base, kole, components, utilities;
@import 'tailwindcss';
@import '@celke/kole-react/tailwind.css'; /* optional: the bridge below */`;

const MAIN = `// main.tsx
import './app.css';
import '@celke/kole-react/styles.css';`;

const UTILITIES = `<Card title="Resumo" className="mt-4">
  <p className="text-t3">Atualizado now</p>
  <div className="mt-2 rounded-card border border-border bg-surface p-4">
    <span className="text-ok-fg">Tudo certo</span>
  </div>
</Card>`;

export function DocTailwind() {
  const { t } = useT();
  return (
    <GuidePage
      page="tailwind"
      icon="code"
    >
      <Section id="layers" title={t('docs.tailwind.sections.layerOrder')}>
        <p className="doc-p">{rich(t('docs.tailwind.texts.allLibrarysCssLives'))}</p>
        <Code language="css" code={CSS_APP} />
        <Code code={MAIN} />
        <Alert
          severity="warning"
          title={t('docs.tailwind.texts.ifEstilosCssComes')}
          message={t('docs.tailwind.texts.koleLayerEndsUp')}
        />
      </Section>

      <Section id="bridge" title={t('docs.tailwind.sections.tailwindCssBridge')}>
        <ul className="doc-list">
          <li>{rich(t('docs.tailwind.texts.tailwindsDarkStartsFollowing'))}</li>
          <li>{rich(t('docs.tailwind.texts.tokensBecomeUtilitiesSame'))}</li>
          <li>{rich(t('docs.tailwind.texts.fontSansFontMono'))}</li>
          <li>{rich(t('docs.tailwind.texts.publicWebsiteMaxW'))}</li>
        </ul>
        <Code code={UTILITIES} />
      </Section>

      <Section id="limits" title={t('docs.tailwind.sections.whatDoesntChange')}>
        <p className="doc-p">{rich(t('docs.tailwind.texts.densityDoesntReachUtilities'))}</p>
      </Section>
    </GuidePage>
  );
}
