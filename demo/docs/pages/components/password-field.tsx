import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="passwordField"
      icon="key"
      component="PasswordField"
      importValue={['type PasswordPolicy']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.passwordField.texts.loginLeaveOutStrength'))}</li>
          <li>{rich(t('docs.passwordField.texts.whenChangingPasswordPass'))}</li>
          <li>{rich(t('docs.passwordField.texts.strengthPolicyTurnsMeter'))}</li>
          <li>{rich(t('docs.passwordField.texts.requirementsList'))}</li>
        </ul>
      }
    >
      <Example id="password-field/Basic" title={t('docs.passwordField.sections.loginPasswordChange')} />
      <Example id="password-field/Requirements" title={t('docs.passwordField.sections.requirements')} />
    </ComponentPage>
  );
}
