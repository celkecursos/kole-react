import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="courseCard"
      icon="play"
      component="CourseCard"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.courseCard.texts.progressChangesButton'))}</li>
          <li>{rich(t('docs.courseCard.texts.withoutImageInitials'))}</li>
          <li>{rich(t('docs.courseCard.texts.actionsMenu'))}</li>
        </ul>
      }
    >
      <Example id="course-card/Basic" title={t('docs.courseCard.sections.states')} />
    </ComponentPage>
  );
}
