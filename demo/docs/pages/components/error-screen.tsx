import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="errorScreen"
      icon="triangle-alert"
      component="ErrorScreen"
      notes={
        <ul className="doc-list">
          <li>{t('docs.errorScreen.texts.sayWhatHappenedPlain')}</li>
          <li>{rich(t('docs.errorScreen.texts.detailPlaceTechnicalIdentifier'))}</li>
          <li>{rich(t('docs.errorScreen.texts.defaultFullScreenBrand'))}</li>
          <li>{t('docs.errorScreen.texts.error401404500')}</li>
        </ul>
      }
    >
      <Example id="error-screen/Basic" title={t('docs.errorScreen.sections.notFound')} />
      <Example id="error-screen/Server" title={t('docs.errorScreen.sections.serverError')} />
    </ComponentPage>
  );
}
