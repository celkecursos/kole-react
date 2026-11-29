import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="rating"
      icon="star"
      component="Rating"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.rating.texts.labelRequiredNamesRadio'))}</li>
          <li>{t('docs.rating.texts.eachStarNativeRadio')}</li>
          <li>{rich(t('docs.rating.texts.onchangeReturningPromiseComponent'))}</li>
        </ul>
      }
    >
      <Example id="rating/Basic" title={t('docs.rating.sections.variations')} />
      <Example id="rating/Server" title={t('docs.rating.sections.savingServer')} />
    </ComponentPage>
  );
}
