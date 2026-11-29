import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="chat"
      icon="message-square"
      component="Chat"
      others={['Message', 'MessageInput', 'ChatList', 'ChatWelcome', 'CodeBlock', 'ChatWidget']}
      types={['MessageAttachment', 'ChatItem', 'ChatSuggestion']}
      importValue={['Sources']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.chat.texts.chatScrollsDownOwn'))}</li>
          <li>{rich(t('docs.chat.texts.messageinputEnterSendsShift'))}</li>
          <li>{rich(t('docs.chat.texts.messageStatesSendingGenerating'))}</li>
          <li>{rich(t('docs.chat.texts.answersSourcesGoMessages'))}</li>
          <li>{rich(t('docs.chat.texts.chatlistGroupsHistoryDate'))}</li>
          <li>{rich(t('docs.chat.texts.chatwelcomeGoesEmptyChat'))}</li>
          <li>{rich(t('docs.chat.texts.attachmentsMessageinputAttachmentsChips'))}</li>
          <li>{rich(t('docs.chat.texts.answersMarkdownRenderedApp'))}</li>
          <li>{rich(t('docs.chat.texts.chatwidgetWebsitesSupportFixed'))}</li>
        </ul>
      }
    >
      <Example id="chat/Basic" title={t('docs.chat.sections.chat')}>{t('docs.chat.texts.typePressEnterAnswer')}</Example>
      <Example id="chat/States" title={t('docs.chat.sections.messageStates')} />
      <Example id="chat/History" title={t('docs.chat.sections.chatHistory')} />
      <Example id="chat/Home" title={t('docs.chat.sections.startScreenSuggestions')} />
      <Example id="chat/Attachments" title={t('docs.chat.sections.attachmentsMenu')} />
      <Example id="chat/Code" title={t('docs.chat.sections.answerTableCode')} />
      <Example id="chat/Floating" title={t('docs.chat.sections.websiteFloatingChat')} />
    </ComponentPage>
  );
}
