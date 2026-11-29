import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="table"
      icon="table"
      component="Table"
      types={['Column']}
      importValue={['type Column', 'type Sort']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.table.texts.tableDoesntSortPaginate'))}</li>
          <li>{rich(t('docs.table.texts.fieldAcceptsDottedPath'))}</li>
          <li>{rich(t('docs.table.texts.loadingShowsSkeletonsFirst'))}</li>
          <li>{t('docs.table.texts.narrowScreenTableScrolls')}</li>
          <li>{rich(t('docs.table.texts.recordsReadBetterCard'))}</li>
        </ul>
      }
    >
      <Example id="table/Basic" title={t('docs.table.sections.columnsStatusActions')} />
      <Example id="table/SortPaginate" title={t('docs.table.sections.sortingSelectionPagination')} />
      <Example id="table/States" title={t('docs.table.sections.loadingEmptyError')} />
    </ComponentPage>
  );
}
