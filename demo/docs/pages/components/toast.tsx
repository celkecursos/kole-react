import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="toast"
      icon="bell"
      component="Toast"
      types={['ToastOptions']}
      importValue={['useToast', 'type ToastOptions']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.toast.texts.usetoastAlreadyWorksInside'))}</li>
          <li>{t('docs.toast.texts.hoveringFocusingToastPauses')}</li>
          <li>{rich(t('docs.toast.texts.whatNeedsStayVisible'))}</li>
          <li>{rich(t('docs.toast.texts.toastComponentCanAlso'))}</li>
        </ul>
      }
    >
      <Example id="toast/Basic" title={t('docs.toast.sections.severities')} />
      <Example id="toast/Options" title={t('docs.toast.sections.appearancePositionDuration')} />
      <Example id="toast/Fixed" title={t('docs.toast.sections.cardFixedPage')} />
    </ComponentPage>
  );
}
