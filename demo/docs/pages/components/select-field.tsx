import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="selectField"
      icon="chevron-down"
      component="SelectField"
      others={['MultiSelectField']}
      importValue={['type Option']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.selectField.texts.valueOptionsValueText'))}<C>{'SelectField<number>'}</C>{rich(t('docs.selectField.texts.nullWhenNothingWas'))}</li>
          <li>{rich(t('docs.selectField.texts.withsearchWorthAboutTen'))}</li>
          <li>{t('docs.selectField.texts.keyboardArrowsHomeEnd')}</li>
          <li>{rich(t('docs.selectField.texts.upAboutFiveOptions'))}</li>
        </ul>
      }
    >
      <Example id="select-field/Basic" title={t('docs.selectField.sections.oneSeveralOptions')} />
      <Example id="select-field/SearchInPanel" title={t('docs.selectField.sections.searchInPanel')} />
      <Example id="select-field/Inline" title={t('docs.selectField.sections.filterBar')} />
    </ComponentPage>
  );
}
