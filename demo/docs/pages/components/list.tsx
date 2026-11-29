import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="list"
      icon="list"
      component="List"
      others={['ListItem']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.list.texts.itemOnclickBecomesButton'))}</li>
          <li>{rich(t('docs.list.texts.checkboxWholeItemInputs'))}</li>
          <li>{rich(t('docs.list.texts.numberedUses'))}<C>{'<ol>'}</C>{rich(t('docs.list.texts.horizontalLaysListOut'))}</li>
        </ul>
      }
    >
      <Example id="list/Basic" title={t('docs.list.sections.itemsActiveDisabled')} />
      <Example id="list/Check" title={t('docs.list.sections.checkboxRadio')} />
    </ComponentPage>
  );
}
