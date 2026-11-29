import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="file"
      icon="paperclip"
      component="AttachmentField"
      others={['Photo', 'FileViewer', 'FileDialog']}
      importValue={['type Attachment', 'type AttachmentFieldRef']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.file.texts.valueAttachmentfieldListAttachment'))}</li>
          <li>{rich(t('docs.file.texts.clickingAttachmentOpensFiledialog'))}</li>
          <li>{rich(t('docs.file.texts.minBecomesFormIssue'))}</li>
          <li>{rich(t('docs.file.texts.photoAcceptsUrlAttachment'))}</li>
        </ul>
      }
    >
      <Example id="file/Attachments" title={t('docs.file.sections.attachmentsField')}>{t('docs.file.texts.dragFilesOntoField')}</Example>
      <Example id="file/Photo" title={t('docs.file.sections.photo')} />
    </ComponentPage>
  );
}
