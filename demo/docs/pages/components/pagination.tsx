import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="pagination"
      icon="chevrons-right"
      component="Pagination"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.pagination.texts.tableCardlistAlreadyDraw'))}</li>
          <li>{rich(t('docs.pagination.texts.pageStarts1When'))}</li>
          <li>{rich(t('docs.pagination.texts.withoutOnsizechangeItemsPer'))}</li>
        </ul>
      }
    >
      <Example id="pagination/Basic" title={t('docs.pagination.sections.basic')} />
    </ComponentPage>
  );
}
