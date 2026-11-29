import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="confirm"
      icon="circle-question-mark"
      component="useConfirm"
      withoutOwnProps
      types={['ConfirmOptions']}
      importValue={['type ConfirmOptions']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.confirm.texts.uiproviderAlreadyIncludesConfirmprovider'))}</li>
          <li>{rich(t('docs.confirm.texts.confirmarRemoveAlwaysRed'))}</li>
          <li>{rich(t('docs.confirm.texts.confirmarNotifyHasSingle'))}</li>
          <li>{t('docs.confirm.texts.escOutsideClickCount')}</li>
        </ul>
      }
    >
      <Example id="confirm/Basic" title={t('docs.confirm.sections.confirmRemoveNotify')} />
    </ComponentPage>
  );
}
