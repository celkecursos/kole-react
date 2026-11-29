import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="textField"
      icon="pencil"
      component="TextField"
      defaults={{ type: "'text'" }}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.textField.texts.fieldControlledValueOnchange'))}</li>
          <li>{rich(t('docs.textField.texts.validateShowsErrorWhen'))}</li>
          <li>{rich(t('docs.textField.texts.cpfCnpjPhoneEmail'))}</li>
          <li>{rich(t('docs.textField.texts.labelHintErrorAlready'))}</li>
        </ul>
      }
    >
      <Example id="text-field/Basic" title={t('docs.textField.sections.basic')} />
      <Example id="text-field/Mask" title={t('docs.textField.sections.mask')}>{rich(t('docs.textField.texts.wildcards0DigitLetter'))}</Example>
      <Example id="text-field/PrefixSuffix" title={t('docs.textField.sections.iconPrefixSuffix')} />
      <Example id="text-field/Validation" title={t('docs.textField.sections.validationWarningError')} />
    </ComponentPage>
  );
}
