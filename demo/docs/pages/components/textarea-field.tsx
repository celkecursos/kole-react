import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="textareaField"
      icon="file-text"
      component="TextareaField"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.textareaField.texts.counterAppearsMaxlengthTurn'))}</li>
          <li>{t('docs.textareaField.texts.acceptsNativeAttributes')}<C>{'<textarea>'}</C>{rich(t('docs.textareaField.texts.suchRowsPlaceholder'))}</li>
          <li>{rich(t('docs.textareaField.texts.chatMessageEnterSend'))}</li>
        </ul>
      }
    >
      <Example id="textarea-field/Basic" title={t('docs.textareaField.sections.basicError')} />
    </ComponentPage>
  );
}
