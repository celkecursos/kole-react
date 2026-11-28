import { Tab, Tabs, Avatar, Badge, PageHeader, Details, ListItem, List } from '../../../src';
import { Bloco, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const TEXTOS = (t: TradutorDemo['t']) => ([
  t('paginas.abas.textos.comoUmBomAtendimento'),
  t('paginas.abas.textos.porQueOControle'),
  t('paginas.abas.textos.dicasParaOrganizarA'),
  t('paginas.abas.textos.comoPlanejarPromocoesSem'),
]);

function Texto({ n = 0, paragrafos = 1 }: { n?: number; paragrafos?: number }) {
  const { t } = useT();
  return (
    <div className="demo-abas-texto">
      {Array.from({ length: paragrafos }, (_, i) => (
        <p key={i}>{TEXTOS(t)[(n + i) % TEXTOS(t).length]}</p>
      ))}
    </div>
  );
}

/** As 4 abas de exemplo (Início, Sobre, Serviços, Contato), cada uma com um texto. */
function abasPadrao(icones = false, paragrafos = 1) {
  return [
    ['inicio', 'Início', 'house'],
    ['sobre', 'Sobre', 'info'],
    ['servicos', 'Serviços', 'briefcase'],
    ['contato', 'Contato', 'phone'],
  ].map(([valor, rotulo, icone], i) => (
    <Tab key={valor} value={valor} label={rotulo} icon={icones ? icone : undefined}>
      <Texto n={i} paragrafos={paragrafos} />
    </Tab>
  ));
}

export function PaginaAbasNavegacao() {
  const { t, tc } = useT();
  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.abas.titulo')} icon="panel-right" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.abas.secoes.abasEstaticas')} descricao={t('paginas.abas.textos.soABarraSem')}>
          <Tabs variant="classic" label={t('paginas.abas.textos.abasEstaticas')}>
            <Tab value="ativa" label={t('paginas.abas.textos.ativa')} />
            <Tab value="link1" label={t('paginas.abas.textos.link')} />
            <Tab value="link2" label={t('paginas.abas.textos.outroLink')} />
            <Tab value="desab" label={t('paginas.abas.textos.desabilitada')} disabled />
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.pilulasEstaticas')}>
          <Tabs variant="pills" label={t('paginas.abas.textos.pilulasEstaticas')}>
            <Tab value="ativa" label={t('paginas.abas.textos.ativa')} />
            <Tab value="link1" label={t('paginas.abas.textos.link')} />
            <Tab value="link2" label={t('paginas.abas.textos.outroLink')} />
            <Tab value="desab" label={t('paginas.abas.textos.desabilitada')} disabled />
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.pilulasComBadges')}>
          <Tabs variant="pills" panel="box" label={t('paginas.abas.textos.loja')}>
            <Tab value="produtos" label={t('paginas.abas.textos.produtos')}>
              <Texto n={0} />
            </Tab>
            <Tab value="carrinho" label={t('paginas.abas.textos.carrinho')} badge={<Badge color="danger" format="pill" label="32" />}>
              <Texto n={1} />
            </Tab>
            <Tab value="pedidos" label={t('paginas.abas.textos.pedidos')} badge={<Badge color="success" format="pill" label="4" />}>
              <Texto n={2} />
            </Tab>
            <Tab value="ofertas" label={t('paginas.abas.textos.ofertas')}>
              <Texto n={3} />
            </Tab>
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.contornoJustificado')} descricao={t('paginas.abas.textos.todasAsAbasCom')}>
          <Tabs variant="outline" align="justified" panel="box" label={t('paginas.abas.textos.loja')}>
            <Tab value="produtos" label={t('paginas.abas.textos.produtos')}>
              <Texto n={1} />
            </Tab>
            <Tab value="carrinho" label={t('paginas.abas.textos.carrinho')} badge={<Badge color="info" appearance="soft" label={t('paginas.abas.textos.cheio')} />}>
              <Texto n={2} />
            </Tab>
            <Tab value="pedidos" label={t('paginas.abas.textos.pedidos')}>
              <Texto n={3} />
            </Tab>
            <Tab value="ofertas" label={t('paginas.abas.textos.ofertas')} pendingCount={7}>
              <Texto n={0} />
            </Tab>
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.centralizadas')}>
          <Tabs variant="soft" align="center" panel="box" label={t('paginas.abas.textos.centralizadas')}>
            {abasPadrao()}
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.aDireita')}>
          <Tabs variant="underline" align="end" panel="box" label={t('paginas.abas.textos.aDireita')}>
            {abasPadrao()}
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.abasNoCabecalho')} descricao={t('paginas.abas.textos.tituloEAbasNa')}>
          <Tabs variant="soft" header={t('paginas.abas.textos.relatorio')} panel="box" label={t('paginas.abas.textos.secoesDoRelatorio')}>
            <Tab value="inicio" label={t('paginas.abas.textos.inicio')}>
              <Texto n={0} paragrafos={2} />
            </Tab>
            <Tab value="sobre" label={t('paginas.abas.textos.sobre')}>
              <Texto n={1} paragrafos={2} />
            </Tab>
            <Tab value="servicos" label={t('paginas.abas.textos.servicos')}>
              <Texto n={2} paragrafos={2} />
            </Tab>
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.abasNoRodape')} descricao={t('paginas.abas.textos.aBarraFicaAbaixo')}>
          <Tabs variant="outline" align="end" barPosition="base" panel="box" label={t('paginas.abas.textos.abasNoRodape')}>
            <Tab value="inicio" label={t('paginas.abas.textos.inicio')}>
              <Texto n={3} />
            </Tab>
            <Tab value="sobre" label={t('paginas.abas.textos.sobre')}>
              <Texto n={0} />
            </Tab>
            <Tab value="servicos" label={t('paginas.abas.textos.servicos')}>
              <Texto n={1} />
            </Tab>
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.abasClassicas')} descricao={t('paginas.abas.textos.aAbaAtivaSe')}>
          <Tabs variant="classic" panel="box" label={t('paginas.abas.textos.abasClassicas')}>
            {abasPadrao()}
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.justificadas')}>
          <Tabs variant="soft" align="justified" panel="box" label={t('paginas.abas.textos.justificadas')}>
            {abasPadrao()}
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.vertical')}>
          <Tabs variant="soft" orientation="vertical" panel="box" label={t('paginas.abas.textos.vertical')}>
            {abasPadrao(false, 2)}
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.verticalComIcones')}>
          <Tabs variant="pills" orientation="vertical" panel="box" label={t('paginas.abas.textos.verticalComIcones')}>
            {abasPadrao(true, 2)}
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.blocosVerticais')} descricao={t('paginas.abas.textos.iconeEmCimaE')}>
          <Tabs variant="blocks" orientation="vertical" panel="box" label={t('paginas.abas.textos.blocosVerticais')}>
            <Tab value="inicio" label={t('paginas.abas.textos.inicio')} icon="house">
              <Texto n={0} paragrafos={2} />
            </Tab>
            <Tab value="sobre" label={t('paginas.abas.textos.sobre')} icon="phone">
              <Texto n={1} paragrafos={2} />
            </Tab>
            <Tab value="servicos" label={t('paginas.abas.textos.servicos')} icon="briefcase">
              <Texto n={2} paragrafos={2} />
            </Tab>
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.contornoVerticalComIcone')}>
          <Tabs variant="outline" orientation="vertical" iconOnTop panel="box" label={t('paginas.abas.textos.equipeEClientes')}>
            <Tab value="func" label={t('paginas.abas.textos.funcionarios')} icon="map-pin">
              <Texto n={3} paragrafos={2} />
            </Tab>
            <Tab value="clientes" label={t('paginas.abas.textos.clientes')} icon="users">
              <Texto n={0} paragrafos={2} />
            </Tab>
            <Tab value="produtos" label={t('paginas.abas.textos.produtos')} icon="package">
              <Texto n={1} paragrafos={2} />
            </Tab>
          </Tabs>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.abas.secoes.segmentado')} descricao={t('paginas.abas.textos.trilhoCinzaComA')}>
        <Tabs variant="segmented" panel="box" label={t('paginas.abas.textos.situacaoDosPedidos')}>
          <Tab value="pedidos" label={t('paginas.abas.textos.pedidos')}>
            <Texto n={0} />
          </Tab>
          <Tab value="aceitos" label={t('paginas.abas.textos.aceitos')}>
            <Texto n={1} />
          </Tab>
          <Tab value="recusados" label={t('paginas.abas.textos.recusados')}>
            <Texto n={2} />
          </Tab>
        </Tabs>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.abas.secoes.passos')} descricao={t('paginas.abas.textos.circulosNumeradosParaEtapas')}>
          <Tabs variant="steps" align="center" panel="box" label={t('paginas.abas.textos.etapas')}>
            <Tab value="inicio" label={t('paginas.abas.textos.inicio')}>
              <Texto n={0} />
            </Tab>
            <Tab value="sobre" label={t('paginas.abas.textos.sobre')}>
              <Texto n={1} />
            </Tab>
            <Tab value="servicos" label={t('paginas.abas.textos.servicos')}>
              <Texto n={2} />
            </Tab>
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.sublinhadoComIconeAcima')}>
          <Tabs variant="underline" align="justified" iconOnTop panel="box" label={t('paginas.abas.textos.situacaoDaEntrega')}>
            <Tab value="pedido" label={t('paginas.abas.textos.pedido')} icon="shopping-cart">
              <Texto n={0} />
            </Tab>
            <Tab value="confirmado" label={t('paginas.abas.textos.confirmado')} icon="circle-check">
              <Texto n={1} />
            </Tab>
            <Tab value="enviado" label={t('paginas.abas.textos.enviado')} icon="package">
              <Texto n={2} />
            </Tab>
            <Tab value="entregue" label={t('paginas.abas.textos.entregue')} icon="truck">
              <Texto n={3} />
            </Tab>
          </Tabs>
        </Bloco>
      </div>

      <div className="demo-colunas-3">
        <Bloco titulo={t('paginas.abas.secoes.pilulasComIcones')}>
          <Tabs variant="pills" label={t('paginas.abas.textos.catalogo')}>
            {(
              [
                ['produtos', tc('Produtos'), 'package'],
                ['vendas', tc('Vendas'), 'chart-line'],
                ['lucro', tc('Lucro'), 'wallet'],
                ['despesas', tc('Despesas'), 'credit-card'],
              ] as const
            ).map(([valor, rotulo, icone], i) => (
              <Tab key={valor} value={valor} label={rotulo} icon={icone}>
                <List>
                  {[
                    [tc('Relógio de parede'), tc('Decoração'), 'R$ 129,00'],
                    [tc('Câmera compacta'), tc('Eletrônicos'), 'R$ 1.249,00'],
                    [tc('Tênis de corrida'), tc('Calçados'), 'R$ 399,00'],
                  ]
                    .slice(i % 2)
                    .map(([nome, cat, preco]) => (
                      <ListItem key={nome} title={nome} end={<strong>{preco}</strong>}>
                        {cat}
                      </ListItem>
                    ))}
                </List>
              </Tab>
            ))}
          </Tabs>
        </Bloco>
        <div className="demo-span-2">
          <Bloco titulo={t('paginas.abas.secoes.verticalComPerfil')}>
            <Tabs variant="pills" orientation="vertical" label={t('paginas.abas.textos.conta')}>
              <Tab value="perfil" label={t('paginas.abas.textos.perfil')} icon="user">
                <div className="demo-abas-perfil">
                  <Avatar name="Adão Silva" photo={retrato('#1f5fe0', 'A')} format="square" size="5rem" />
                  <div>
                    <h3>{t('paginas.abas.textos.adaoSilva')}</h3>
                    <Details label={t('paginas.abas.textos.cargo')} value={tc('Designer de interfaces')} layout="row" />
                    <Details label={t('paginas.abas.textos.telefone')} value="(11) 91234-5678" layout="row" />
                    <Details label={t('paginas.abas.textos.eMail')} value="adao@exemplo.com" layout="row" />
                  </div>
                </div>
              </Tab>
              <Tab value="senha" label={t('paginas.abas.textos.senha')} icon="lock">
                <Texto n={1} />
              </Tab>
              <Tab value="equipe" label={t('paginas.abas.textos.equipe')} icon="users">
                <Texto n={2} />
              </Tab>
              <Tab value="cobranca" label={t('paginas.abas.textos.cobranca')} icon="credit-card">
                <Texto n={3} />
              </Tab>
              <Tab value="email" label={t('paginas.abas.textos.eMail')} icon="mail">
                <Texto n={0} />
              </Tab>
            </Tabs>
          </Bloco>
        </div>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.abas.secoes.cartao')} descricao={t('paginas.abas.textos.aAbaAtivaE')}>
          <Tabs variant="card" align="justified" label={t('paginas.abas.textos.cartao')}>
            {abasPadrao()}
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.segmentadoJustificado')}>
          <Tabs variant="segmented" align="justified" panel="box" label={t('paginas.abas.textos.segmentadoJustificado')}>
            {abasPadrao()}
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.abasComMenu')} descricao={t('paginas.abas.textos.abasVizinhasComO')}>
          <Tabs variant="classic" panel="box" label={t('paginas.abas.textos.abasComMenu')}>
            <Tab value="inicio" label={t('paginas.abas.textos.inicio')}>
              <Texto n={0} />
            </Tab>
            <Tab value="sobre" label={t('paginas.abas.textos.sobreNos')} group={tc("Empresa")}>
              <Texto n={1} />
            </Tab>
            <Tab value="equipe" label={t('paginas.abas.textos.equipe')} group={tc("Empresa")}>
              <Texto n={2} />
            </Tab>
            <Tab value="produtos" label={t('paginas.abas.textos.produtos')}>
              <Texto n={3} />
            </Tab>
            <Tab value="servicos" label={t('paginas.abas.textos.servicos')} disabled />
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.pilulasComMenu')}>
          <Tabs variant="pills" panel="box" label={t('paginas.abas.textos.pilulasComMenu')}>
            <Tab value="produtos" label={t('paginas.abas.textos.produtos')}>
              <Texto n={3} />
            </Tab>
            <Tab value="carrinho" label={t('paginas.abas.textos.itens')} group={tc("Carrinho")}>
              <Texto n={0} />
            </Tab>
            <Tab value="frete" label={t('paginas.abas.textos.frete')} group={tc("Carrinho")}>
              <Texto n={1} />
            </Tab>
            <Tab value="pedidos" label={t('paginas.abas.textos.pedidos')}>
              <Texto n={2} />
            </Tab>
            <Tab value="ofertas" label={t('paginas.abas.textos.ofertas')} disabled />
          </Tabs>
        </Bloco>

        <Bloco titulo={t('paginas.abas.secoes.preencher')} descricao={t('paginas.abas.textos.ocupamALarguraToda')}>
          <Tabs variant="pills" align="fill" label={t('paginas.abas.textos.preencher')}>
            <Tab value="ativa" label={t('paginas.abas.textos.ativa')} />
            <Tab value="longo" label={t('paginas.abas.textos.linkBemMaisComprido')} />
            <Tab value="link" label={t('paginas.abas.textos.link')} />
            <Tab value="desab" label={t('paginas.abas.textos.desabilitada')} disabled />
          </Tabs>
        </Bloco>
        <Bloco titulo={t('paginas.abas.secoes.justificado')} descricao={t('paginas.abas.textos.ocupamALarguraToda2')}>
          <Tabs variant="pills" align="justified" label={t('paginas.abas.textos.justificado')}>
            <Tab value="ativa" label={t('paginas.abas.textos.ativa')} />
            <Tab value="longo" label={t('paginas.abas.textos.linkBemMaisComprido')} />
            <Tab value="link" label={t('paginas.abas.textos.link')} />
            <Tab value="desab" label={t('paginas.abas.textos.desabilitada')} disabled />
          </Tabs>
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.abas.secoes.responsiva')} descricao={t('paginas.abas.textos.empilhadasNoCelularLado')}>
        <Tabs variant="pills" orientation="responsive" align="fill" label={t('paginas.abas.textos.responsiva')}>
          <Tab value="ativa" label={t('paginas.abas.textos.ativa')} />
          <Tab value="longo" label={t('paginas.abas.textos.linkBemMaisComprido')} />
          <Tab value="link" label={t('paginas.abas.textos.link')} />
          <Tab value="desab" label={t('paginas.abas.textos.desabilitada')} disabled />
        </Tabs>
      </Bloco>
    </div>
  );
}
