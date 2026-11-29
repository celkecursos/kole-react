import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="popover"
      icon="message-square"
      component="Popover"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.popover.texts.defaultTriggerClickPopover'))}</li>
          <li>{rich(t('docs.popover.texts.shortPhraseOnlyNames'))}</li>
          <li>{rich(t('docs.popover.texts.popoverSwitchesSidesOwn'))}</li>
        </ul>
      }
    >
      <Example id="popover/Basic" title={t('docs.popover.sections.clickHover')} />
    </ComponentPage>
  );
}
