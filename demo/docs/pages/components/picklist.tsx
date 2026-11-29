import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="picklist"
      icon="arrow-up-down"
      component="Picklist"
      importValue={['type PicklistValue']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.picklist.texts.valueHoldsBothLists'))}</li>
          <li>{t('docs.picklist.texts.clickSelectsCtrlSeveral')}</li>
          <li>{rich(t('docs.picklist.texts.objectsPassTolabelRenderitem'))}</li>
        </ul>
      }
    >
      <Example id="picklist/Basic" title={t('docs.picklist.sections.basicFilter')} />
    </ComponentPage>
  );
}
