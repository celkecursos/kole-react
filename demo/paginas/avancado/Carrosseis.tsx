import { PageHeader, Carousel, type CarouselSlide } from '../../../src';
import { Bloco, cena } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const IMAGENS = [
  { image: cena('#1f5fe0', '#0b1a36'), alt: 'Paisagem azul ao anoitecer' },
  { image: cena('#f7931e', '#7a2e0e', '#fff3c4'), alt: 'Paisagem laranja ao entardecer' },
  { image: cena('#4fb3e8', '#15803d'), alt: 'Campo verde sob céu azul' },
];

/** Imagens claras, para a variante escura. */
const CLARAS = (t: TradutorDemo['t']) => ([
  { image: cena('#dbeafe', '#93c5fd', '#fde68a'), alt: t('paginas.carrossel.textos.paisagemAzulClara') },
  { image: cena('#fef3c7', '#fcd34d', '#fb923c'), alt: t('paginas.carrossel.textos.paisagemAmarela') },
  { image: cena('#dcfce7', '#86efac', '#fde68a'), alt: t('paginas.carrossel.textos.paisagemVerdeClara') },
]);

const LEGENDAS = [
  { titulo: 'Primeiro slide', descricao: 'Um conteúdo de exemplo para o primeiro slide.' },
  { titulo: 'Segundo slide', descricao: 'Um conteúdo de exemplo para o segundo slide.' },
  { titulo: 'Terceiro slide', descricao: 'Um conteúdo de exemplo para o terceiro slide.' },
];

const comLegendas = (base: typeof IMAGENS, tc: TradutorDemo['tc']): CarouselSlide[] =>
  base.map((s, i) => ({ ...s, alt: tc(s.alt), title: tc(LEGENDAS[i].titulo), description: tc(LEGENDAS[i].descricao) }));

export function PaginaCarrosseis() {
  const { t, tc } = useT();
  const imagens = IMAGENS.map((s) => ({ ...s, alt: tc(s.alt) }));
  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.carrossel.titulo')} icon="image" breadcrumb />

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.carrossel.secoes.soOsSlides')} descricao={t('paginas.carrossel.textos.avancaSozinhoOBotao')}>
          <Carousel label={t('paginas.carrossel.textos.soOsSlides')} slides={imagens} />
        </Bloco>
        <Bloco titulo={t('paginas.carrossel.secoes.comControles')} descricao={t('paginas.carrossel.textos.setasDeAnteriorE')}>
          <Carousel label={t('paginas.carrossel.textos.comControles')} slides={imagens} controls />
        </Bloco>
        <Bloco titulo={t('paginas.carrossel.secoes.comIndicadores')} descricao={t('paginas.carrossel.textos.tracinhosQueLevamA')}>
          <Carousel label={t('paginas.carrossel.textos.comIndicadores')} slides={imagens} controls indicators />
        </Bloco>

        <Bloco titulo={t('paginas.carrossel.secoes.comLegendas')}>
          <Carousel label={t('paginas.carrossel.textos.comLegendas')} slides={comLegendas(IMAGENS, tc)} controls indicators />
        </Bloco>
        <Bloco titulo={t('paginas.carrossel.secoes.esmaecer')} descricao={t('paginas.carrossel.textos.trocaComEsmaecimentoEm')}>
          <Carousel label={t('paginas.carrossel.textos.esmaecer')} slides={imagens} controls transition="fade" />
        </Bloco>
        <Bloco titulo={t('paginas.carrossel.secoes.intervaloPorSlide')} descricao={t('paginas.carrossel.textos.oPrimeiroFica10')}>
          <Carousel label={t('paginas.carrossel.textos.intervaloPorSlide')} slides={imagens.map((s, i) => ({ ...s, range: [10000, 2000, undefined][i] }))} controls />
        </Bloco>

        <Bloco titulo={t('paginas.carrossel.secoes.semArrastar')} descricao={t('paginas.carrossel.textos.desligaATrocaPor')}>
          <Carousel label={t('paginas.carrossel.textos.semArrastar')} slides={imagens} controls drag={false} autoplay={false} />
        </Bloco>
        <Bloco titulo={t('paginas.carrossel.secoes.varianteEscura')} descricao={t('paginas.carrossel.textos.controlesELegendasEscuros')}>
          <Carousel label={t('paginas.carrossel.textos.varianteEscura')} slides={comLegendas(CLARAS(t), tc)} controls indicators dark />
        </Bloco>
      </div>
    </div>
  );
}
