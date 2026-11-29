import { Button } from '../../../../src';
import { C, Code } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

const FRAME = `import { SiteShell, SiteFooter } from '@celke/kole-react';

<SiteShell
  brand={{ name: 'Minha Loja', href: '/', logo: '/logo.svg' }}
  nav={[
    { label: 'Início', route: '/' },
    { label: 'Planos', route: '/planos' },
    { label: 'Blog', route: '/blog' },
  ]}
  currentRoute={pathname}
  onNavigate={navegar}
  actions={<Button label="Entrar" appearance="outline" />}
  footer={
    <SiteFooter
      name="Minha Loja"
      description="Gestão comercial para o pequeno varejo."
      columns={[{ title: 'Empresa', links: [{ label: 'Sobre', route: '/sobre' }] }]}
      copyright="© 2026 Minha Loja"
    />
  }
>
  {/* as seções da página */}
</SiteShell>`;

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="site"
      icon="app-window"
      component="SiteShell"
      others={['SiteFooter', 'SiteSection', 'HeroSection', 'SectionHeader', 'FeatureCard', 'PricingCard', 'ContentCard', 'StatsBar', 'CtaBanner']}
      importValue={['TestimonialCard', 'SearchInput', 'PillFilter', 'Newsletter', 'NumberedList', 'TableOfContents', 'ArticleContent']}
      notes={
        <ul className="doc-list">
          <li>{t('docs.site.texts.linksReal')}<C>{'<a href>'}</C>{rich(t('docs.site.texts.ctrlClickOpensNew'))}</li>
          <li>{rich(t('docs.site.texts.sectionheaderPicksTitleLevel'))}</li>
          <li>{rich(t('docs.site.texts.tailwindWebsiteUtilitiesMax'))}</li>
          <li>{rich(t('docs.site.texts.articlecontentFormatsPostsHtml'))}</li>
        </ul>
      }
    >
      <p className="doc-p">{rich(t('docs.site.texts.frameSiteshellSitefooterFills'))}</p>
      <div className="demo-line">
        <Button label={t('docs.site.texts.openTemplateWebsite')} icon="external-link" onClick={() => (window.location.hash = '/site')} />
      </div>
      <h3 className="doc-example-title">{t('docs.site.texts.frame')}</h3>
      <Code code={FRAME} />
      <Example id="site/Highlight" title={t('docs.site.sections.heroStrip')} />
      <Example id="site/Section" title={t('docs.site.sections.sectionFeaturesFigures')} />
      <Example id="site/Plans" title={t('docs.site.sections.plansTestimonialCallAction')} />
      <Example id="site/Content" title={t('docs.site.sections.blogSearchFilterCards')} />
    </ComponentPage>
  );
}
