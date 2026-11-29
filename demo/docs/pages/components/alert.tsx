import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="alert"
      icon="triangle-alert"
      component="Alert"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.alert.texts.dismissibleDisappearsOwnWhen'))}</li>
          <li>{rich(t('docs.alert.texts.iconComesSeverityChange'))}</li>
          <li>{t('docs.alert.texts.feedbackActionSavedDeleted')}</li>
        </ul>
      }
    >
      <Example id="alert/Severities" title={t('docs.alert.sections.severities')} />
      <Example id="alert/Appearances" title={t('docs.alert.sections.appearances')} />
      <Example id="alert/Actions" title={t('docs.alert.sections.actionClose')} />
    </ComponentPage>
  );
}
