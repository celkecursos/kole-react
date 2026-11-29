import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="taskList"
      icon="list-todo"
      component="TaskList"
      types={['TaskItem', 'TaskReorder']}
      importValue={['type TaskItem']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.taskList.texts.controlledOncompleteReceivesTask'))}</li>
          <li>{rich(t('docs.taskList.texts.filterBuildsViewsToday'))}</li>
          <li>{rich(t('docs.taskList.texts.doneWinsOverStatus'))}</li>
          <li>{rich(t('docs.taskList.texts.onopenWholeRowOpens'))}</li>
          <li>{t('docs.taskList.texts.demoHasFullScreen')}</li>
        </ul>
      }
    >
      <Example id="task-list/Basic" title={t('docs.taskList.sections.completeReorderViews')} />
    </ComponentPage>
  );
}
