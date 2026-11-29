import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="dialog"
      icon="app-window"
      component="Dialog"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.dialog.texts.controlledAppHoldsOpen'))}</li>
          <li>{t('docs.dialog.texts.focusEntersDialogOpen')}</li>
          <li>{rich(t('docs.dialog.texts.youSureUseUseconfirm'))}</li>
          <li>{rich(t('docs.dialog.texts.smallScreensFullscreenbelowMd'))}</li>
        </ul>
      }
    >
      <Example id="dialog/Basic" title={t('docs.dialog.sections.basic')} />
      <Example id="dialog/Sidebar" title={t('docs.dialog.sections.sideDrawer')}>{rich(t('docs.dialog.texts.appearanceSideDocksDialog'))}</Example>
    </ComponentPage>
  );
}
