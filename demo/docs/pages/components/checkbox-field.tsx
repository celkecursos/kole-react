import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="checkboxField"
      icon="check"
      component="CheckboxField"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.checkboxField.texts.checkboxChoicesTakeEffect'))}</li>
          <li>{rich(t('docs.checkboxField.texts.requiredShowsAsteriskSets'))}</li>
          <li>{t('docs.checkboxField.texts.switchStill')}<C>{'<input type="checkbox">'}</C>{rich(t('docs.checkboxField.texts.roleSwitchScreenReader'))}</li>
        </ul>
      }
    >
      <Example id="checkbox-field/Basic" title={t('docs.checkboxField.sections.checkboxSwitch')} />
    </ComponentPage>
  );
}
