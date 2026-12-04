import { setCodeHighlighter } from '../../../../src';
import { Code } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';
import { demoHighlight } from '../../demoHighlighter';

// the demo's highlighter (acts only inside [data-demo-highlight]); an app registers Prism
setCodeHighlighter(demoHighlight);

const REGISTER = `// main.tsx: only on pages with code, Prism comes from npm in a chunk of its own
import { setCodeHighlighter } from '@celke/kole-react';

if (document.querySelector('code[class*="language-"]')) {
  (window as { Prism?: unknown }).Prism = { manual: true };
  const { default: Prism } = await import('prismjs');
  await import('prismjs/components/prism-php');
  setCodeHighlighter((code) => Prism.highlightElement(code));
}`;

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="codeBlock"
      icon="code"
      component="CodeBlock"
      others={['ArticleContent']}
      importValue={['ArticleContent', 'setCodeHighlighter']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.codeBlock.texts.articleHtml'))}</li>
          <li>{t('docs.codeBlock.texts.contrast')}</li>
        </ul>
      }
    >
      <p className="doc-p">{t('docs.codeBlock.texts.noHighlighter')}</p>
      <p className="doc-p">{t('docs.codeBlock.texts.registerOnDemand')}</p>
      <Code code={REGISTER} />
      <Example id="code-block/Basic" title={t('docs.codeBlock.sections.basic')} />
      <Example id="code-block/Highlight" title={t('docs.codeBlock.sections.highlight')} />
      <Example id="code-block/Article" title={t('docs.codeBlock.sections.article')} />
      <Example id="code-block/ArticleJsx" title={t('docs.codeBlock.sections.articleJsx')} />
    </ComponentPage>
  );
}
