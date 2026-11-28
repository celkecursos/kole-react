import { Button } from '../../../../src';
import { C, Codigo } from '../../Codigo';
import { Exemplo } from '../../Exemplo';
import { PaginaComponente } from '../../PaginaDoc';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';

const MOLDURA = `import { SiteShell, SiteFooter } from '@celke/kole-react';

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
      description="Gestão comercial to o pequeno varejo."
      columns={[{ title: 'Empresa', links: [{ label: 'Sobre', route: '/sobre' }] }]}
      copyright="© 2026 Minha Loja"
    />
  }
>
  {/* as seções da página */}
</SiteShell>`;

export default function Pagina() {
  const { t } = useT();
  return (
    <PaginaComponente
      pagina="site"
      icone="app-window"
      componente="SiteShell"
      outros={['SiteFooter', 'SiteSection', 'HeroSection', 'SectionHeader', 'FeatureCard', 'PricingCard', 'ContentCard', 'StatsBar', 'CtaBanner']}
      importar={['TestimonialCard', 'SearchInput', 'PillFilter', 'Newsletter', 'NumberedList', 'TableOfContents', 'ArticleContent']}
      notas={
        <ul className="doc-lista">
          <li>{t('docs.site.textos.osLinksSaoDe')}<C>{'<a href>'}</C>{rico(t('docs.site.textos.ctrlCliqueAbreEm'))}</li>
          <li>{rico(t('docs.site.textos.cabecalhosecaoEscolheONivel'))}</li>
          <li>{rico(t('docs.site.textos.comTailwindOsUtilitarios'))}</li>
          <li>{rico(t('docs.site.textos.conteudoartigoFormataOHtml'))}</li>
        </ul>
      }
    >
      <p className="doc-p">{rico(t('docs.site.textos.aMolduraEstruturasiteE'))}</p>
      <div className="demo-linha">
        <Button label={t('docs.site.textos.abrirOSiteModelo')} icon="external-link" onClick={() => (window.location.hash = '/site')} />
      </div>
      <h3 className="doc-exemplo-titulo">{t('docs.site.textos.moldura')}</h3>
      <Codigo codigo={MOLDURA} />
      <Exemplo id="site/Destaque" titulo={t('docs.site.secoes.faixaDeAbertura')} />
      <Exemplo id="site/Secao" titulo={t('docs.site.secoes.secaoRecursosENumeros')} />
      <Exemplo id="site/Planos" titulo={t('docs.site.secoes.planosDepoimentoEChamada')} />
      <Exemplo id="site/Conteudo" titulo={t('docs.site.secoes.blogPesquisaFiltroCards')} />
    </PaginaComponente>
  );
}
