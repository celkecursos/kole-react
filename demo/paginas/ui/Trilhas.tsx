import { Button, PageHeader, ChoiceGroup, Breadcrumb, type BreadcrumbItem, type BreadcrumbStyle } from '../../../src';
import { Bloco } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

/** Ready-made styles — the same ones the "Use in the system" picker applies. */
export const MODELOS_TRILHA: { id: string; nome: string; modelo: BreadcrumbStyle; codigo: string }[] = [
  { id: 'padrao', nome: 'Padrão (›)', modelo: {}, codigo: '{}' },
  { id: 'barra', nome: 'Barra (/)', modelo: { separator: 'bar', icons: 'none' }, codigo: "{ separator: 'bar', icons: 'none' }" },
  { id: 'duplo', nome: 'Duplo (»)', modelo: { separator: 'double', icons: 'none' }, codigo: "{ separator: 'double', icons: 'none' }" },
  { id: 'til', nome: 'Til (~)', modelo: { separator: 'tilde', icons: 'none' }, codigo: "{ separator: 'tilde', icons: 'none' }" },
  { id: 'seta', nome: 'Seta (→)', modelo: { separator: 'arrow', icons: 'none' }, codigo: "{ separator: 'arrow', icons: 'none' }" },
  { id: 'icones', nome: 'Com ícones', modelo: { icons: 'all' }, codigo: "{ icons: 'all' }" },
  { id: 'fundo', nome: 'Com fundo', modelo: { appearance: 'background' }, codigo: "{ appearance: 'background' }" },
];

// sample steps take the `t` of whoever draws them: the labels live in the dictionary
const niveisDe = (t: TradutorDemo['t']): BreadcrumbItem[][] => {
  const inicio: BreadcrumbItem = { label: t('paginas.trilha.textos.inicio'), route: '/', icon: 'house' };
  const pedidos: BreadcrumbItem = { label: t('paginas.trilha.textos.pedidos'), route: '/pedidos', icon: 'shopping-cart' };
  const pedido: BreadcrumbItem = { label: 'PED-2026-0042', icon: 'file-text' };
  return [[inicio], [inicio, pedidos], [inicio, pedidos, pedido]];
};

/** The three levels (1, 2 and 3 steps), in one style — without inheriting the system style. */
function Niveis({ separator: separador = 'chevron', icons: icones = 'start', appearance: aparencia = 'simple' }: BreadcrumbStyle) {
  const { t } = useT();
  return (
    <div className="demo-trilhas">
      {niveisDe(t).map((itens) => (
        <Breadcrumb key={itens.length} items={itens} showSingle separator={separador} icons={icones} appearance={aparencia} />
      ))}
    </div>
  );
}

export function PaginaTrilhas({
  modeloAtual,
  aoMudarModelo,
  navegar,
}: {
  modeloAtual: string;
  aoMudarModelo: (id: string) => void;
  navegar: (r: string) => void;
}) {
  const { t, tc } = useT();
  const escolhido = MODELOS_TRILHA.find((m) => m.id === modeloAtual) ?? MODELOS_TRILHA[0];

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.trilha.titulo')} icon="list" breadcrumb />

      <Bloco
        titulo={t('paginas.trilha.secoes.usarNoSistema')}
        descricao={t('paginas.trilha.textos.oModeloEscolhidoVale')}
      >
        <div className="demo-linha demo-linha--centro">
          <ChoiceGroup label={t('paginas.trilha.textos.modelo')} options={MODELOS_TRILHA.map((m) => ({ value: m.id, label: tc(m.nome) }))} value={escolhido.id} onChange={aoMudarModelo} />
          <Button label={t('paginas.trilha.textos.verEmPedidos')} icon="arrow-right" iconPosition="right" severity="secondary" onClick={() => navegar('/pedidos')} />
        </div>
        <code className="demo-util-res">{`<AppShell breadcrumbTemplate={${escolhido.codigo}} … />`}</code>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.trilha.secoes.padrao')} descricao={t('paginas.trilha.textos.separadorIconeSoNo')}>
          <Niveis />
        </Bloco>
        <Bloco titulo={t('paginas.trilha.secoes.barra')}>
          <Niveis separator="bar" icons="none" />
        </Bloco>
        <Bloco titulo={t('paginas.trilha.secoes.duplo')}>
          <Niveis separator="double" icons="none" />
        </Bloco>
        <Bloco titulo={t('paginas.trilha.secoes.til')}>
          <Niveis separator="tilde" icons="none" />
        </Bloco>
        <Bloco titulo={t('paginas.trilha.secoes.seta')}>
          <Niveis separator="arrow" icons="none" />
        </Bloco>
        <Bloco titulo={t('paginas.trilha.secoes.comIcones')} descricao={t('paginas.trilha.textos.iconesTodosCadaPasso')}>
          <Niveis icons="all" />
        </Bloco>
        <Bloco titulo={t('paginas.trilha.secoes.comFundo')}>
          <Niveis appearance="background" />
        </Bloco>
        <Bloco titulo={t('paginas.trilha.secoes.personalizado')} descricao={t('paginas.trilha.textos.oSeparadorAceitaQualquer')}>
          <Niveis separator="|" icons="none" appearance="background" />
        </Bloco>
      </div>
    </div>
  );
}
