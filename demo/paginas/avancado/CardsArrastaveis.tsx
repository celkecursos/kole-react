import { useState, type ReactNode } from 'react';
import { Avatar, Badge, Button, PageHeader, Card, DragBoard, type DragColumn } from '../../../src';
import { cena, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

interface ItemCard {
  id: string;
  nome: string;
}

const TEXTO = (t: TradutorDemo['t']) => (t('paginas.cardsArrastaveis.textos.existemMuitasVariacoesDe'));

const INICIAL = (t: TradutorDemo['t']): DragColumn<ItemCard>[] => ([
  {
    id: 'esq',
    title: t('paginas.cardsArrastaveis.textos.colunaDaEsquerda'),
    items: [
      { id: 'tela-cheia', nome: t('paginas.cardsArrastaveis.textos.cardComTelaCheia') },
      { id: 'citacao', nome: t('paginas.cardsArrastaveis.textos.cardDeCitacao') },
      { id: 'imagem-1', nome: t('paginas.cardsArrastaveis.textos.cardComImagemDe') },
      { id: 'perfil-1', nome: t('paginas.cardsArrastaveis.textos.cardDePerfilDe') },
    ],
  },
  {
    id: 'dir',
    title: t('paginas.cardsArrastaveis.textos.colunaDaDireita'),
    items: [
      { id: 'perfil-2', nome: t('paginas.cardsArrastaveis.textos.cardDePerfilDe2') },
      { id: 'imagem-2', nome: t('paginas.cardsArrastaveis.textos.cardComImagemDe2') },
      { id: 'licenca', nome: t('paginas.cardsArrastaveis.textos.cardDeLicenca') },
      { id: 'recolher', nome: t('paginas.cardsArrastaveis.textos.cardRecolhivel2') },
      { id: 'fechar', nome: t('paginas.cardsArrastaveis.textos.cardQueFecha') },
    ],
  },
]);

/** O conteúdo de cada card; `alca` é o botão de arrastar. */
// recebe o `t` de quem renderiza: é chamada pelo QuadroArrastavel, não é um componente
function conteudo(item: ItemCard, alca: ReactNode, t: TradutorDemo['t']) {
  switch (item.id) {
    case 'tela-cheia':
      return (
        <Card title={t('paginas.cardsArrastaveis.secoes.telaCheia')} fullScreen tools={alca} footer={<Button label={t('paginas.cardsArrastaveis.textos.lerMais')} size="small" format="rectangle" />}>{rico(t('paginas.cardsArrastaveis.textos.cardEmTelaCheia'))}<p className="demo-arrasta-texto">{TEXTO(t)}</p>
        </Card>
      );
    case 'citacao':
      return (
        <Card color="primary" align="center" actions={alca}>
          <p className="demo-arrasta-citacao">{t('paginas.cardsArrastaveis.textos.asCoisasMaisLindas')}</p>{rico(t('paginas.cardsArrastaveis.textos.helenKeller'))}</Card>
      );
    case 'imagem-1':
    case 'imagem-2':
      return (
        <Card
          media={<img src={item.id === 'imagem-1' ? cena('#4fb3e8', '#15803d') : cena('#f7931e', '#7a2e0e', '#fff3c4')} alt="" />}
          mediaPosition="background"
          title={t('paginas.cardsArrastaveis.secoes.imagensVeu')}
          actions={alca}
        >
          <p className="demo-arrasta-texto">{TEXTO(t)}</p>{rico(t('paginas.cardsArrastaveis.textos.atualizadoHa2Min'))}</Card>
      );
    case 'perfil-1':
      return (
        <Card actions={alca}>
          <div className="demo-arrasta-perfil">
            <Avatar name="Atharva Simão" photo={retrato('#7c3aed', 'A')} size="3rem" />
            <div>{rico(t('paginas.cardsArrastaveis.textos.atharvaSimao'))}<span>{t('paginas.cardsArrastaveis.textos.professorCorrespondente')}</span>
            </div>
          </div>
        </Card>
      );
    case 'perfil-2':
      return (
        <Card border="info" actions={alca}>
          <div className="demo-arrasta-perfil">
            <Avatar name="Alícia Keller" photo={retrato('#0b72aa', 'A')} size="3rem" />
            <div>{rico(t('paginas.cardsArrastaveis.textos.aliciaKeller'))}<span>{t('paginas.cardsArrastaveis.textos.departamentoComercial')}</span>
              <span className="demo-arrasta-badges">
                <Badge color="info" appearance="soft" label={t('paginas.cardsArrastaveis.textos.t24Anos')} />
                <Badge color="accent" appearance="soft" label={t('paginas.cardsArrastaveis.textos.vendas')} />
              </span>
            </div>
          </div>
        </Card>
      );
    case 'licenca':
      return (
        <Card color="success" actions={alca}>
          <div className="demo-arrasta-perfil">
            <Avatar name="Samanta Dias" photo={retrato('#15803d', 'S')} size="3rem" />
            <div>{rico(t('paginas.cardsArrastaveis.textos.samantaDias'))}<span>{t('paginas.cardsArrastaveis.textos.deLicencaPor1')}</span>
            </div>
          </div>
        </Card>
      );
    case 'recolher':
      return (
        <Card title={t('paginas.cardsArrastaveis.secoes.recolhivel')} collapsible tools={alca}>{rico(t('paginas.cardsArrastaveis.textos.cardRecolhivel'))}<p className="demo-arrasta-texto">{TEXTO(t)}</p>
        </Card>
      );
    default:
      return (
        <Card title={t('paginas.cardsArrastaveis.secoes.fecha')} dismissible tools={alca}>{rico(t('paginas.cardsArrastaveis.textos.cardFechavel'))}<p className="demo-arrasta-texto">{TEXTO(t)}</p>
        </Card>
      );
  }
}

export function PaginaCardsArrastaveis() {
  const { t } = useT();
  const [colunas, setColunas] = useState(INICIAL(t));

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.cardsArrastaveis.titulo')} icon="grip-vertical" breadcrumb />
      <p className="demo-bloco-desc demo-arrasta-ajuda">{t('paginas.cardsArrastaveis.textos.arrastePelaAlca')}<span aria-hidden="true">⋮⋮</span>{t('paginas.cardsArrastaveis.textos.paraReordenarOuTrocar')}</p>
      <DragBoard columns={colunas} onChange={setColunas} renderItem={(item, alca) => conteudo(item, alca, t)} itemName={(i) => i.nome} />
      <div>
        <Button label={t('paginas.cardsArrastaveis.textos.voltarAOrdemInicial')} icon="rotate-cw" appearance="text" format="rectangle" onClick={() => setColunas(INICIAL(t))} />
      </div>
    </div>
  );
}
