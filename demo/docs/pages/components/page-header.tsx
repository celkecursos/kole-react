import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="pageHeader"
      icon="panel-right"
      component="PageHeader"
      notes={
        <ul className="doc-list">
          <li>{t('docs.pageHeader.texts.titlePages')}<C>{'<h1>'}</C>{t('docs.pageHeader.texts.useOneHeaderPer')}</li>
          <li>{rich(t('docs.pageHeader.texts.breadcrumbTrueBuildsPath'))}</li>
          <li>{rich(t('docs.pageHeader.texts.actionsMoveBelowTitle'))}</li>
        </ul>
      }
    >
      <Example id="page-header/Basic" title={t('docs.pageHeader.sections.full')} />
    </ComponentPage>
  );
}
