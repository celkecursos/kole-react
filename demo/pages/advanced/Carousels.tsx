import { PageHeader, Carousel, type CarouselSlide } from '../../../src';
import { Block, scene } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const IMAGES = [
  { image: scene('#1f5fe0', '#0b1a36'), alt: 'Paisagem azul ao anoitecer' },
  { image: scene('#f7931e', '#7a2e0e', '#fff3c4'), alt: 'Paisagem laranja ao entardecer' },
  { image: scene('#4fb3e8', '#15803d'), alt: 'Campo verde sob céu azul' },
];

/** Light images, for the dark variant. */
const LIGHT = (t: DemoTranslator['t']) => ([
  { image: scene('#dbeafe', '#93c5fd', '#fde68a'), alt: t('pages.carousel.texts.lightBlueLandscape') },
  { image: scene('#fef3c7', '#fcd34d', '#fb923c'), alt: t('pages.carousel.texts.yellowLandscape') },
  { image: scene('#dcfce7', '#86efac', '#fde68a'), alt: t('pages.carousel.texts.lightGreenLandscape') },
]);

const CAPTIONS = [
  { title: 'Primeiro slide', description: 'Um conteúdo de exemplo para o primeiro slide.' },
  { title: 'Segundo slide', description: 'Um conteúdo de exemplo para o segundo slide.' },
  { title: 'Terceiro slide', description: 'Um conteúdo de exemplo para o terceiro slide.' },
];

const withCaptions = (base: typeof IMAGES, tc: DemoTranslator['tc']): CarouselSlide[] =>
  base.map((s, i) => ({ ...s, alt: tc(s.alt), title: tc(CAPTIONS[i].title), description: tc(CAPTIONS[i].description) }));

export function CarouselsPage() {
  const { t, tc } = useT();
  const images = IMAGES.map((s) => ({ ...s, alt: tc(s.alt) }));
  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.carousel.title')} icon="image" breadcrumb />

      <div className="demo-columns-3">
        <Block title={t('pages.carousel.sections.slidesOnly')} description={t('pages.carousel.texts.advancesOwnButtonCorner')}>
          <Carousel label={t('pages.carousel.texts.slidesOnly')} slides={images} />
        </Block>
        <Block title={t('pages.carousel.sections.controls')} description={t('pages.carousel.texts.previousNextArrows')}>
          <Carousel label={t('pages.carousel.texts.controls')} slides={images} controls />
        </Block>
        <Block title={t('pages.carousel.sections.indicators')} description={t('pages.carousel.texts.dashesTakeYouEach')}>
          <Carousel label={t('pages.carousel.texts.indicators')} slides={images} controls indicators />
        </Block>

        <Block title={t('pages.carousel.sections.captions')}>
          <Carousel label={t('pages.carousel.texts.captions')} slides={withCaptions(IMAGES, tc)} controls indicators />
        </Block>
        <Block title={t('pages.carousel.sections.fade')} description={t('pages.carousel.texts.switchesFadeInsteadSliding')}>
          <Carousel label={t('pages.carousel.texts.fade')} slides={images} controls transition="fade" />
        </Block>
        <Block title={t('pages.carousel.sections.intervalPerSlide')} description={t('pages.carousel.texts.firstStays10S')}>
          <Carousel label={t('pages.carousel.texts.intervalPerSlide')} slides={images.map((s, i) => ({ ...s, range: [10000, 2000, undefined][i] }))} controls />
        </Block>

        <Block title={t('pages.carousel.sections.noDragging')} description={t('pages.carousel.texts.turnsOffSwitchingDragging')}>
          <Carousel label={t('pages.carousel.texts.noDragging')} slides={images} controls drag={false} autoplay={false} />
        </Block>
        <Block title={t('pages.carousel.sections.darkVariant')} description={t('pages.carousel.texts.darkControlsCaptionsLight')}>
          <Carousel label={t('pages.carousel.texts.darkVariant')} slides={withCaptions(LIGHT(t), tc)} controls indicators dark />
        </Block>
      </div>
    </div>
  );
}
