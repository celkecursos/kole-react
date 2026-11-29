import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="details"
      icon="file-text"
      component="Details"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.details.texts.valueCanTextValue'))}</li>
          <li>{t('docs.details.texts.emptyValueShowsDash')}</li>
          <li>{rich(t('docs.details.texts.formModeViewSave'))}</li>
        </ul>
      }
    >
      <Example id="details/Basic" title={t('docs.details.sections.columnRow')} />
    </ComponentPage>
  );
}
