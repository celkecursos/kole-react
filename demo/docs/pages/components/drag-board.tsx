import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="dragBoard"
      icon="grip-vertical"
      component="DragBoard"
      types={['DragColumn', 'BoardPosition', 'ItemDrop', 'ColumnDrop']}
      importValue={['type DragColumn']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.dragBoard.texts.dragHandleKeyboardFocus'))}</li>
          <li>{rich(t('docs.dragBoard.texts.boardControlledWhileDragging'))}</li>
          <li>{rich(t('docs.dragBoard.texts.candropRefusesDestinationsColumn'))}</li>
          <li>{rich(t('docs.dragBoard.texts.layoutBandPutsColumns'))}</li>
          <li>{rich(t('docs.dragBoard.texts.draggablecolumnsGivesEachColumn'))}</li>
          <li>{rich(t('docs.dragBoard.texts.itemsNeedIdUnique'))}</li>
        </ul>
      }
    >
      <Example id="drag-board/Basic" title={t('docs.dragBoard.sections.simpleGrid')} />
      <Example id="drag-board/Band" title={t('docs.dragBoard.sections.stripDestinationRulesDraggable')} />
    </ComponentPage>
  );
}
