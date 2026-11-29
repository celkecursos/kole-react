import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="searchField"
      icon="search"
      component="SearchField"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.searchField.texts.searchReturnsPromiseField'))}</li>
          <li>{rich(t('docs.searchField.texts.tolabelChosenItemsText'))}</li>
          <li>{rich(t('docs.searchField.texts.textTypedWithoutPicking'))}</li>
          <li>{rich(t('docs.searchField.texts.fewFixedOptionsSelectfield'))}</li>
        </ul>
      }
    >
      <Example id="search-field/Basic" title={t('docs.searchField.sections.basic')}>{t('docs.searchField.texts.typeMerSeeSuggestions')}</Example>
    </ComponentPage>
  );
}
