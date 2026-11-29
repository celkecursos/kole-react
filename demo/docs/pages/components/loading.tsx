import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="loading"
      icon="loader-circle"
      component="Loading"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.loading.texts.blockingWhenNothingScreen'))}</li>
          <li>{rich(t('docs.loading.texts.firstLoadListsPrefer'))}</li>
          <li>{rich(t('docs.loading.texts.hasRoleStatusScreen'))}</li>
        </ul>
      }
    >
      <Example id="loading/Basic" title={t('docs.loading.sections.areaBlocking')} />
    </ComponentPage>
  );
}
