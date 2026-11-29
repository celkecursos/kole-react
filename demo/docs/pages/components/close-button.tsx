import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="closeButton"
      icon="x"
      component="CloseButton"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.closeButton.texts.labelDefaultFecharBecomes'))}</li>
          <li>{rich(t('docs.closeButton.texts.dialogCardAlertAlready'))}</li>
        </ul>
      }
    >
      <Example id="close-button/Basic" title={t('docs.closeButton.sections.variants')} />
    </ComponentPage>
  );
}
