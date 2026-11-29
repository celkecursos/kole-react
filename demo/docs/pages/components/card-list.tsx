import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="cardList"
      icon="layout-grid"
      component="CardList"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.cardList.texts.cardDrawsEachItem'))}</li>
          <li>{rich(t('docs.cardList.texts.cardheightHeightSkeletonsWhile'))}</li>
          <li>{rich(t('docs.cardList.texts.useWhenRecordHas'))}</li>
        </ul>
      }
    >
      <Example id="card-list/Basic" title={t('docs.cardList.sections.basicPagination')} />
    </ComponentPage>
  );
}
