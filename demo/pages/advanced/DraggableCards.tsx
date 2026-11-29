import { useState, type ReactNode } from 'react';
import { Avatar, Badge, Button, PageHeader, Card, DragBoard, type DragColumn } from '../../../src';
import { scene, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

interface ItemCard {
  id: string;
  name: string;
}

const TEXT = (t: DemoTranslator['t']) => (t('pages.draggableCards.texts.thereManyVariationsPassages'));

const INITIAL = (t: DemoTranslator['t']): DragColumn<ItemCard>[] => ([
  {
    id: 'esq',
    title: t('pages.draggableCards.texts.leftColumn'),
    items: [
      { id: 'tela-cheia', name: t('pages.draggableCards.texts.cardFullScreen') },
      { id: 'citacao', name: t('pages.draggableCards.texts.quoteCard') },
      { id: 'imagem-1', name: t('pages.draggableCards.texts.cardBackgroundImage') },
      { id: 'perfil-1', name: t('pages.draggableCards.texts.profileCardAtharvaSimao') },
    ],
  },
  {
    id: 'dir',
    title: t('pages.draggableCards.texts.rightColumn'),
    items: [
      { id: 'perfil-2', name: t('pages.draggableCards.texts.profileCardAliciaKeller') },
      { id: 'imagem-2', name: t('pages.draggableCards.texts.cardBackgroundImage2') },
      { id: 'licenca', name: t('pages.draggableCards.texts.leaveCard') },
      { id: 'recolher', name: t('pages.draggableCards.texts.collapsibleCard2') },
      { id: 'fechar', name: t('pages.draggableCards.texts.closableCard2') },
    ],
  },
]);

/** The content of each card; `alca` is the drag button. */
// takes the `t` of whoever renders: it's called by DragBoard, it isn't a component
function content(item: ItemCard, handleNode: ReactNode, t: DemoTranslator['t']) {
  switch (item.id) {
    case 'tela-cheia':
      return (
        <Card title={t('pages.draggableCards.sections.cardFullScreen')} fullScreen tools={handleNode} footer={<Button label={t('pages.draggableCards.texts.readMore')} size="small" format="rectangle" />}>{rich(t('pages.draggableCards.texts.fullScreenCard'))}<p className="demo-drag-text">{TEXT(t)}</p>
        </Card>
      );
    case 'citacao':
      return (
        <Card color="primary" align="center" actions={handleNode}>
          <p className="demo-drag-quote">{t('pages.draggableCards.texts.bestMostBeautifulThings')}</p>{rich(t('pages.draggableCards.texts.helenKeller'))}</Card>
      );
    case 'imagem-1':
    case 'imagem-2':
      return (
        <Card
          media={<img src={item.id === 'imagem-1' ? scene('#4fb3e8', '#15803d') : scene('#f7931e', '#7a2e0e', '#fff3c4')} alt="" />}
          mediaPosition="background"
          title={t('pages.draggableCards.sections.imagesOverlayLookGreat')}
          actions={handleNode}
        >
          <p className="demo-drag-text">{TEXT(t)}</p>{rich(t('pages.draggableCards.texts.updated2MinAgo'))}</Card>
      );
    case 'perfil-1':
      return (
        <Card actions={handleNode}>
          <div className="demo-drag-profile">
            <Avatar name="Atharva Simão" photo={portrait('#7c3aed', 'A')} size="3rem" />
            <div>{rich(t('pages.draggableCards.texts.atharvaSimao'))}<span>{t('pages.draggableCards.texts.correspondingProfessor')}</span>
            </div>
          </div>
        </Card>
      );
    case 'perfil-2':
      return (
        <Card border="info" actions={handleNode}>
          <div className="demo-drag-profile">
            <Avatar name="Alícia Keller" photo={portrait('#0b72aa', 'A')} size="3rem" />
            <div>{rich(t('pages.draggableCards.texts.aliciaKeller'))}<span>{t('pages.draggableCards.texts.salesDepartment')}</span>
              <span className="demo-drag-badges">
                <Badge color="info" appearance="soft" label={t('pages.draggableCards.texts.n24YearsOld')} />
                <Badge color="accent" appearance="soft" label={t('pages.draggableCards.texts.sales')} />
              </span>
            </div>
          </div>
        </Card>
      );
    case 'licenca':
      return (
        <Card color="success" actions={handleNode}>
          <div className="demo-drag-profile">
            <Avatar name="Samanta Dias" photo={portrait('#15803d', 'S')} size="3rem" />
            <div>{rich(t('pages.draggableCards.texts.samantaDias'))}<span>{t('pages.draggableCards.texts.leave1Month')}</span>
            </div>
          </div>
        </Card>
      );
    case 'recolher':
      return (
        <Card title={t('pages.draggableCards.sections.collapsibleCard')} collapsible tools={handleNode}>{rich(t('pages.draggableCards.texts.collapsibleCard'))}<p className="demo-drag-text">{TEXT(t)}</p>
        </Card>
      );
    default:
      return (
        <Card title={t('pages.draggableCards.sections.closableCard')} dismissible tools={handleNode}>{rich(t('pages.draggableCards.texts.closableCard'))}<p className="demo-drag-text">{TEXT(t)}</p>
        </Card>
      );
  }
}

export function DraggableCardsPage() {
  const { t } = useT();
  const [columns, setColumns] = useState(INITIAL(t));

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.draggableCards.title')} icon="grip-vertical" breadcrumb />
      <p className="demo-block-desc demo-drag-help">{t('pages.draggableCards.texts.dragHandle')}<span aria-hidden="true">⋮⋮</span>{t('pages.draggableCards.texts.reorderChangeColumnKeyboard')}</p>
      <DragBoard columns={columns} onChange={setColumns} renderItem={(item, handleNode) => content(item, handleNode, t)} itemName={(i) => i.name} />
      <div>
        <Button label={t('pages.draggableCards.texts.backInitialOrder')} icon="rotate-cw" appearance="text" format="rectangle" onClick={() => setColumns(INITIAL(t))} />
      </div>
    </div>
  );
}
