import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="button"
      icon="square-mouse-pointer"
      component="Button"
      defaults={{ severity: "'primary'", appearance: "'solid'", format: "'pill'", size: "'medium'", type: "'button'" }}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.button.texts.useSingleSolidPrimary'))}</li>
          <li>{rich(t('docs.button.texts.iconOnlyButtonNeeds'))}</li>
          <li>{rich(t('docs.button.texts.defaultTypeButtonInside'))}</li>
          <li>{rich(t('docs.button.texts.loadingButtonStaysFocusable'))}</li>
          <li>{rich(t('docs.button.texts.standardizeSeveralButtonsOnce'))}</li>
        </ul>
      }
    >
      <Example id="button/Basic" title={t('docs.button.sections.basic')} />
      <Example id="button/Colors" title={t('docs.button.sections.colors')}>{rich(t('docs.button.texts.severityPropPicksColor'))}</Example>
      <Example id="button/Appearances" title={t('docs.button.sections.appearances')}>{rich(t('docs.button.texts.appearancePropChangesVisual'))}</Example>
      <Example id="button/Sizes" title={t('docs.button.sections.sizesShape')} />
      <Example id="button/Icons" title={t('docs.button.sections.icon')}>{rich(t('docs.button.texts.anyLucideIconName'))}</Example>
      <Example id="button/States" title={t('docs.button.sections.loadingDisabledToggle')} />
    </ComponentPage>
  );
}
