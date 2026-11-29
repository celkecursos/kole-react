import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="carousel"
      icon="image"
      component="Carousel"
      importValue={['type CarouselSlide']}
      notes={
        <ul className="doc-list">
          <li>{t('docs.carousel.texts.autoplayPausesMouseFocus')}</li>
          <li>{t('docs.carousel.texts.importantInformationShouldntLive')}</li>
          <li>{rich(t('docs.carousel.texts.eachSlideNeedsAlt'))}</li>
        </ul>
      }
    >
      <Example id="carousel/Basic" title={t('docs.carousel.sections.controlsIndicators')} />
    </ComponentPage>
  );
}
