import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="rowAction"
      icon="pencil"
      component="RowAction"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.rowAction.texts.useInsideActionsProp'))}</li>
          <li>{rich(t('docs.rowAction.texts.labelRequiredBecomesAccessible'))}</li>
          <li>{t('docs.rowAction.texts.keepSameOrderColors')}</li>
        </ul>
      }
    >
      <Example id="row-action/Basic" title={t('docs.rowAction.sections.basic')} />
    </ComponentPage>
  );
}
