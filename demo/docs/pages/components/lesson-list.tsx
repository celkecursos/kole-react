import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="lessonList"
      icon="list"
      component="LessonList"
      importValue={['type Lesson', 'type LessonModule']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.lessonList.texts.currentOpensModule'))}</li>
          <li>{rich(t('docs.lessonList.texts.hrefOrSelect'))}</li>
          <li>{rich(t('docs.lessonList.texts.toggleWatched'))}</li>
        </ul>
      }
    >
      <Example id="lesson-list/Basic" title={t('docs.lessonList.sections.basic')} />
    </ComponentPage>
  );
}
