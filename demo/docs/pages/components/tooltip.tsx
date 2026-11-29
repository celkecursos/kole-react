import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="tooltip"
      icon="circle-question-mark"
      component="Tooltip"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.tooltip.texts.wrapSingleFocusableElement'))}</li>
          <li>{t('docs.tooltip.texts.appearsHoverKeyboardFocus')}</li>
          <li>{rich(t('docs.tooltip.texts.noInteractiveContentInside'))}</li>
        </ul>
      }
    >
      <Example id="tooltip/Basic" title={t('docs.tooltip.sections.positions')} />
    </ComponentPage>
  );
}
