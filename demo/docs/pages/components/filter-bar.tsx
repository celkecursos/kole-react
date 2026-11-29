import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="filterBar"
      icon="funnel"
      component="FilterBar"
      importValue={['type AppliedFilter']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.filterBar.texts.keepDraftWhatsFields'))}</li>
          <li>{t('docs.filterBar.texts.itsA')}<C>{'<form>'}</C>{t('docs.filterBar.texts.enterAnyFieldRuns')}</li>
          <li>{rich(t('docs.filterBar.texts.useFieldsVariantInline'))}</li>
          <li>{rich(t('docs.filterBar.texts.eachChipRemovesOwn'))}</li>
        </ul>
      }
    >
      <Example id="filter-bar/Basic" title={t('docs.filterBar.sections.basic')}>{t('docs.filterBar.texts.changeFieldSeeChange')}</Example>
    </ComponentPage>
  );
}
