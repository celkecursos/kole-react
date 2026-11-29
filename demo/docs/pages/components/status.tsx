import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="status"
      icon="circle-check"
      component="Status"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.status.texts.tableColumnsSeverityProp'))}</li>
          <li>{rich(t('docs.status.texts.statusSituationRecordsState'))}</li>
          <li>{t('docs.status.texts.keepSameSeveritySame')}</li>
        </ul>
      }
    >
      <Example id="status/Basic" title={t('docs.status.sections.severities')} />
    </ComponentPage>
  );
}
