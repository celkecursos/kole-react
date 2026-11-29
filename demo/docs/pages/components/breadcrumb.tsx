import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="breadcrumb"
      icon="chevrons-right"
      component="Breadcrumb"
      importValue={['type BreadcrumbItem']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.breadcrumb.texts.insideAppshellPrefer'))}<C>{'<PageHeader breadcrumb />'}</C>{t('docs.breadcrumb.texts.whichBuildsPathMenu')}</li>
          <li>{rich(t('docs.breadcrumb.texts.lastItemCurrentPage'))}</li>
          <li>{rich(t('docs.breadcrumb.texts.appearanceCanApplyWhole'))}</li>
        </ul>
      }
    >
      <Example id="breadcrumb/Basic" title={t('docs.breadcrumb.sections.separatorsAppearances')} />
    </ComponentPage>
  );
}
