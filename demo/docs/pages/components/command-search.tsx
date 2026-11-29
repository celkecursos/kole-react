import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="commandSearch"
      icon="search"
      component="CommandSearch"
      importValue={['type SearchItem']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.commandSearch.texts.appshellAlreadyIncludesSearch'))}</li>
          <li>{rich(t('docs.commandSearch.texts.thereCanOnlyOne'))}</li>
          <li>{t('docs.commandSearch.texts.searchIgnoresAccentsCase')}</li>
        </ul>
      }
    >
      <Example id="command-search/Basic" title={t('docs.commandSearch.sections.pagesServerSearch')}>{rich(t('docs.commandSearch.texts.typePedSeePages'))}</Example>
    </ComponentPage>
  );
}
