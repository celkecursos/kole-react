import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="kanban"
      icon="square-kanban"
      component="Kanban"
      others={['KanbanCard', 'PriorityBadge', 'DueBadge', 'Tag']}
      types={['KanbanColumn', 'KanbanTag', 'SubtaskCount', 'ItemDrop']}
      importValue={['KanbanCard', 'type KanbanColumn']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.kanban.texts.builtDragboardMouseTouch'))}</li>
          <li>{rich(t('docs.kanban.texts.eachActionAppearsWhen'))}</li>
          <li>{rich(t('docs.kanban.texts.boardDoesntAskBefore'))}</li>
          <li>{rich(t('docs.kanban.texts.limitColumnWhenFull'))}</li>
          <li>{rich(t('docs.kanban.texts.filterHidesCardsSearch'))}</li>
          <li>{rich(t('docs.kanban.texts.heightFixesBoardsSize'))}</li>
          <li>{rich(t('docs.kanban.texts.kanbancardDefaultCardCover'))}</li>
          <li>{rich(t('docs.kanban.texts.priorityLowMediumHigh'))}</li>
          <li>{t('docs.kanban.texts.demoHasFullScreens')}</li>
        </ul>
      }
    >
      <Example id="kanban/Basic" title={t('docs.kanban.sections.boardActionsLimit')} />
      <Example id="kanban/Cards" title={t('docs.kanban.sections.cards')} />
      <Example id="kanban/Filters" title={t('docs.kanban.sections.searchFilterDestinationRule')} />
    </ComponentPage>
  );
}
