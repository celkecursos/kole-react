import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="qaList"
      icon="message-circle"
      component="QaList"
      importValue={['type QaQuestion', 'type QaAnswer']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.qaList.texts.instructorBadge'))}</li>
          <li>{rich(t('docs.qaList.texts.onAnswerPromise'))}</li>
          <li>{rich(t('docs.qaList.texts.dateRelative'))}</li>
        </ul>
      }
    >
      <Example id="qa-list/Basic" title={t('docs.qaList.sections.basic')} />
    </ComponentPage>
  );
}
