import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="domainFields"
      icon="map-pin"
      component="StateField"
      others={['MultiStateField', 'CityField']}
      importValue={['PersonTypeField', 'type City']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.domainFields.texts.statefieldStoresAbbreviationPr'))}</li>
          <li>{rich(t('docs.domainFields.texts.cityfieldSearchbystateSuggestsStates'))}</li>
          <li>{t('docs.domainFields.texts.whenStateChangesClear')}</li>
          <li>{rich(t('docs.domainFields.texts.persontypefieldStoresFJ'))}</li>
        </ul>
      }
    >
      <Example id="domain-fields/Basic" title={t('docs.domainFields.sections.basic')} />
    </ComponentPage>
  );
}
