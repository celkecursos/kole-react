import { useState, type ReactNode } from 'react';
import {
  RowAction,
  Avatar,
  Badge,
  Button,
  PageHeader,
  Card,
  Details,
  ChoiceGroup,
  ToggleGroup,
  CardGroup,
  Icon,
  CardList,
  LicensePlate,
  Status,
  useToast,
  type CardColor,
} from '../../../src';
import { cena, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

const IMG = {
  mar: cena('#1f5fe0', '#0b1a36'),
  tarde: cena('#f7931e', '#7a2e0e', '#fff3c4'),
  campo: cena('#4fb3e8', '#15803d'),
  noite: cena('#0b1a36', '#1f2a44', '#e8eef8'),
  rosa: cena('#e879a6', '#5b2140'),
  deserto: cena('#f2c86b', '#a85d1e', '#fff8e1'),
};

function Imagem({ src, altura = '10rem' }: { src: string; altura?: string }) {
  return <img src={src} alt="" style={{ height: altura }} />;
}

const LOREM = 'Acompanhe pedidos, pagamentos e entregas num só lugar, com os números reais da operação.';

/** Page section title (outside a card), as in Velvet. */
function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="demo-secao-cards">
      <h2 className="demo-secao-titulo">{titulo}</h2>
      {children}
    </section>
  );
}

const PESSOAS = (t: TradutorDemo['t']) => ([
  [t('paginas.cards.textos.anaPereira2'), '#1f5fe0', t('paginas.cards.textos.finalizaHoje')],
  [t('paginas.cards.textos.brunoLima'), '#f7931e', t('paginas.cards.textos.concluidoHa2Dias')],
  [t('paginas.cards.textos.carlaDias'), '#15803d', t('paginas.cards.textos.concluidoHoje')],
  [t('paginas.cards.textos.danielMoreira'), '#0b72aa', t('paginas.cards.textos.pendenteHa4Dias')],
  [t('paginas.cards.textos.eduardaMartins'), '#b45309', t('paginas.cards.textos.emFeriasAteSexta')],
  [t('paginas.cards.textos.fabioAndrade'), '#b42318', t('paginas.cards.textos.concluidoAmanha')],
  [t('paginas.cards.textos.gabrielaRocha'), '#55627a', t('paginas.cards.textos.finalizaDia24')],
  [t('paginas.cards.textos.henriqueAlves'), '#0e1726', t('paginas.cards.textos.concluidoDia24')],
] as const);
const CORES_CARD: CardColor[] = ['primary', 'accent', 'warning', 'info', 'success', 'danger', 'neutral', 'neutral'];

interface Veiculo {
  id: number;
  placa: string;
  uf: string;
  modelo: string;
  cor: string;
  ano: number;
  situacao: 'Regular' | 'Licenciamento vencido' | 'Em manutenção';
  proprietario: string;
}

const VEICULOS: Veiculo[] = ([
  { id: 1, placa: 'QBX-7H42', uf: 'PR', modelo: 'Fiat Strada', cor: 'Branca', ano: 2022, situacao: 'Regular', proprietario: 'Ana Pereira' },
  { id: 2, placa: 'NJU-4021', uf: 'PR', modelo: 'Toyota Hilux', cor: 'Prata', ano: 2018, situacao: 'Licenciamento vencido', proprietario: 'Bruno Lima' },
  { id: 3, placa: 'RTA-2B19', uf: 'GO', modelo: 'VW Gol', cor: 'Vermelha', ano: 2020, situacao: 'Em manutenção', proprietario: 'Carla Dias' },
  { id: 4, placa: 'QCD-9E07', uf: 'PR', modelo: 'Honda CG 160', cor: 'Preta', ano: 2023, situacao: 'Regular', proprietario: 'Daniel Moreira' },
  { id: 5, placa: 'OAK-3311', uf: 'MS', modelo: 'Chevrolet Onix', cor: 'Cinza', ano: 2019, situacao: 'Regular', proprietario: 'Eduarda Martins' },
  { id: 6, placa: 'QBZ-1F88', uf: 'PR', modelo: 'Renault Duster', cor: 'Azul', ano: 2021, situacao: 'Licenciamento vencido', proprietario: 'Fábio Andrade' },
]);

/** The status is the key (severity, filters); the displayed text comes from the dictionary. */
const rotuloSituacao = (t: TradutorDemo['t'], s: Veiculo['situacao']) =>
  ({ Regular: t('paginas.cards.textos.regular'), 'Licenciamento vencido': t('paginas.cards.textos.licenciamentoVencido'), 'Em manutenção': t('paginas.cards.textos.emManutencao') })[s];

const SEV_VEICULO = { Regular: 'success', 'Licenciamento vencido': 'danger', 'Em manutenção': 'warning' } as const;

export function PaginaCards() {
  const { t: tx, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const [estadoLista, setEstadoLista] = useState('normal');
  const [aba, setAba] = useState<string | null>('ativo');

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.cards.titulo')} icon="layers" breadcrumb />

      <div className="demo-cards-4">
        <Card media={<Imagem src={IMG.mar} />} footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
          <div className="demo-card-titulo">{t('paginas.cards.textos.tituloDoCard')}</div>
          <p className="demo-cards-texto">{tc(LOREM)}</p>
          <Button label={t('paginas.cards.textos.verMais')} format="rectangle" />
        </Card>
        <div className="demo-pilha">
          <Card title={t('paginas.cards.secoes.destaque')}>
            <div className="demo-card-titulo">{t('paginas.cards.textos.tratamentoEspecialDoTitulo')}</div>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
            <Button label={t('paginas.cards.textos.verMais')} format="rectangle" />
          </Card>
          <Card
            footer={
              <div className="demo-linha">
                <a className="demo-cards-link" href="#/pedidos">{t('paginas.cards.textos.comprarAgora')}</a>
                <a className="demo-cards-link" href="#/ui/cards">{t('paginas.cards.textos.avaliacoes')}</a>
              </div>
            }
          >
            <div className="demo-card-titulo" style={{ marginBottom: 0 }}>{t('paginas.cards.textos.tituloDoCard')}</div>
            <div className="demo-cards-mudo" style={{ marginBottom: '0.5rem' }}>{t('paginas.cards.textos.subtituloDoCard')}</div>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
          </Card>
        </div>
        <div className="demo-pilha">
          <Card media={<Imagem src={IMG.rosa} />}>
            <p className="demo-cards-texto">{t('paginas.cards.textos.umTextoCurtoDe')}</p>
          </Card>
          <div className="demo-secao-titulo">{t('paginas.cards.textos.soCorpo')}</div>
          <Card>
            <p className="demo-cards-texto">{t('paginas.cards.textos.umCardSoCom')}</p>
          </Card>
        </div>
        <Card
          media={<Imagem src={IMG.tarde} />}
          noBodyPadding
          footer={
            <div className="demo-linha">
              <a className="demo-cards-link" href="#/ui/cards">{t('paginas.cards.textos.linkDoCard')}</a>
              <a className="demo-cards-link demo-cards-link--destaque" href="#/ui/cards">{t('paginas.cards.textos.outroLink')}</a>
            </div>
          }
        >
          <div className="demo-cards-pad">
            <div className="demo-card-titulo">{t('paginas.cards.textos.tituloDoCard')}</div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.umTextoDeExemplo')}</p>
          </div>
          <ul className="demo-cards-lista">
            <li>{t('paginas.cards.textos.umItem')}</li>
            <li>{t('paginas.cards.textos.umSegundoItem')}</li>
          </ul>
        </Card>
      </div>

      <div className="demo-cards-alinha">
        <Secao titulo={t('paginas.cards.secoes.alinhamentoDoTexto')}>
          <div className="demo-cards-3">
            {(['left', 'center', 'right'] as const).map((a, i) => (
              <Card key={a} align={a}>
                <div className="demo-cards-avatar" style={{ justifyContent: a === 'center' ? 'center' : a === 'right' ? 'flex-end' : 'flex-start' }}>
                  <Avatar name={PESSOAS(t)[i][0]} photo={retrato(PESSOAS(t)[i][1], PESSOAS(t)[i][0][0])} format="square" size="2rem" />
                </div>
                <div className="demo-card-titulo">{[tc('De onde vem'), tc('Por que usar?'), tc('O que tem de especial?')][i]}</div>
                <p className="demo-cards-texto">{tc(LOREM)}</p>
                <Button label={t('paginas.cards.textos.abrir')} format="rectangle" />
              </Card>
            ))}
          </div>
        </Secao>
        <Secao titulo={t('paginas.cards.secoes.bordaColorida')}>
          <Card border="success" title={t('paginas.cards.secoes.cabecalho')} footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.rodape')}</span>}>
            <div className="demo-card-titulo" style={{ color: 'var(--success-fg)' }}>{t('paginas.cards.textos.procurandoResultado')}</div>
            <p className="demo-cards-texto" style={{ color: 'var(--success-fg)' }}>
              {tc(LOREM)}
            </p>
          </Card>
        </Secao>
      </div>

      <div className="demo-colunas">
        <div className="demo-pilha">
          <Secao titulo={t('paginas.cards.secoes.citacao')}>
            <Card align="center">
              <blockquote className="demo-cards-citacao">
                <p>{t('paginas.cards.textos.aMaiorGloriaDa')}</p>
                <footer>{t('paginas.cards.textos.alguemFamosoEm')}<cite>{t('paginas.cards.textos.fonteDoTexto')}</cite></footer>
              </blockquote>
            </Card>
          </Secao>
          <Secao titulo={t('paginas.cards.secoes.grupoDeLista')}>
            <div className="demo-cards-3">
              <Card noBodyPadding>
                <ul className="demo-cards-lista">
                  <li>{t('paginas.cards.textos.umItem')}</li>
                  <li>{t('paginas.cards.textos.umSegundoItem')}</li>
                  <li>{t('paginas.cards.textos.umTerceiroItem')}</li>
                  <li>{t('paginas.cards.textos.umQuartoItem')}</li>
                </ul>
              </Card>
              <Card title={t('paginas.cards.secoes.destaque')} noBodyPadding>
                <ul className="demo-cards-lista">
                  <li>{t('paginas.cards.textos.umItem')}</li>
                  <li>{t('paginas.cards.textos.umSegundoItem')}</li>
                  <li>{t('paginas.cards.textos.umTerceiroItem')}</li>
                </ul>
              </Card>
              <Card noBodyPadding footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.rodapeDoCard')}</span>}>
                <ul className="demo-cards-lista">
                  <li>{t('paginas.cards.textos.umItem')}</li>
                  <li>{t('paginas.cards.textos.umSegundoItem')}</li>
                  <li>{t('paginas.cards.textos.umTerceiroItem')}</li>
                </ul>
              </Card>
            </div>
          </Secao>
        </div>
        <Secao titulo={t('paginas.cards.secoes.gradeDeProdutos')}>
          <div className="demo-cards-3">
            {(
              [
                [tc('Produto A'), IMG.noite, 'primary'],
                [tc('Produto B'), IMG.deserto, 'accent'],
                [tc('Produto C'), IMG.campo, 'secondary'],
              ] as const
            ).map(([nome, img, cor]) => (
              <Card key={nome}>
                <div className="demo-cards-thumb">
                  <img src={img} alt="" />
                </div>
                <div className="demo-card-titulo">{nome}</div>
                <p className="demo-cards-texto">{t('paginas.cards.textos.textoDeApoioAbaixo')}</p>
                <Button label={t('paginas.cards.textos.comprar')} severity={cor} format="rectangle" onClick={() => toast.success(t('paginas.cards.textos.nomeNoCarrinho', { nome }))} />
              </Card>
            ))}
          </div>
        </Secao>
      </div>

      <Secao titulo={t('paginas.cards.secoes.cabecalhoERodape')}>
        <div className="demo-cards-4">
          <Card
            title={
              <span className="demo-cards-pessoa">
                <Avatar name="Ana Pereira" photo={retrato('#1f5fe0', 'A')} size="2.25rem" />
                <span>
                  Ana Pereira
                  <span className="demo-cards-mudo">{tc('Gerente comercial')}</span>
                </span>
              </span>
            }
            tools={<Button icon="ellipsis-vertical" severity="secondary" appearance="soft" size="small" format="rectangle" tooltip={t('paginas.cards.textos.mais')} aria-label={t('paginas.cards.textos.maisOpcoes')} />}
            footer={
              <div className="demo-linha" style={{ justifyContent: 'space-between' }}>
                <span className="demo-cards-mudo">{t('paginas.cards.textos.t28Nov2026')}</span>
                <span style={{ color: 'var(--success-fg)', fontWeight: 700, fontSize: 'var(--fs-caption)' }}>{t('paginas.cards.textos.gerenteComercial')}</span>
              </div>
            }
          >
            <p className="demo-cards-texto">{tc(LOREM)}</p>
          </Card>
          <Card
            footer={
              <span className="demo-cards-pessoa">
                <Avatar name="Bruno Lima" photo={retrato('#f7931e', 'B')} size="1.75rem" />{t('paginas.cards.textos.brunoLima')}</span>
            }
          >
            <div className="demo-cards-estrelas" aria-label={t('paginas.cards.textos.t4De5Estrelas')}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Icon key={n} icon="star" className={n <= 4 ? 'is-on' : undefined} />
              ))}
            </div>
            <div className="demo-cards-mudo">{t('paginas.cards.textos.ha1Ano')}</div>
            <div className="demo-card-titulo" style={{ marginTop: '0.5rem' }}>{t('paginas.cards.textos.muitoBom')}</div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.entregaRapidaEO')}</p>
          </Card>
          <Card align="center" actions={<Button icon="heart" severity="danger" appearance="text" size="small" tooltip={t('paginas.cards.textos.favoritar')} aria-label={t('paginas.cards.textos.favoritar')} />}>
            <div className="demo-cards-avatar" style={{ justifyContent: 'center' }}>
              <Avatar name="Carla Dias" photo={retrato('#15803d', 'C')} size="3.5rem" />
            </div>
            <div className="demo-card-titulo" style={{ marginBottom: 0 }}>{t('paginas.cards.textos.carlaDias')}</div>
            <div className="demo-cards-mudo">{t('paginas.cards.textos.vendedora')}</div>
            <div className="demo-linha" style={{ justifyContent: 'center', marginTop: '0.75rem' }}>
              <Button icon="mail" severity="primary" format="rectangle" size="small" tooltip={t('paginas.cards.textos.eMail')} aria-label={t('paginas.cards.textos.eMail')} />
              <Button icon="phone" severity="info" format="rectangle" size="small" tooltip={t('paginas.cards.textos.telefone')} aria-label={t('paginas.cards.textos.telefone')} />
              <Button icon="message-square" severity="accent" format="rectangle" size="small" tooltip={t('paginas.cards.textos.mensagem')} aria-label={t('paginas.cards.textos.mensagem')} />
            </div>
          </Card>
          <Card border="primary" footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHoje')}</span>}>
            <span className="demo-cards-icone-grande">
              <Icon icon="calculator" />
            </span>
            <div className="demo-card-titulo" style={{ fontSize: 'var(--fs-title)' }}>{t('paginas.cards.textos.calculos')}</div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.totaisDescontosEFrete')}</p>
          </Card>
        </div>
      </Secao>

      <div className="demo-cards-5">
        {(
          [
            [tc('Montanhas'), IMG.rosa, tc('Novo'), 'primary'],
            [tc('Morros'), IMG.tarde, tc('Promoção'), 'accent'],
            [tc('Natureza'), IMG.campo, tc('Oferta'), 'neutral'],
          ] as const
        ).map(([nome, img, selo, cor]) => (
          <Card key={nome}>
            <div className="demo-cards-thumb">
              <img src={img} alt="" />
            </div>
            <div className="demo-linha" style={{ justifyContent: 'space-between', margin: '0.625rem 0 0.25rem' }}>
              <span className="demo-card-titulo" style={{ margin: 0 }}>
                {nome}
              </span>
              <Badge color={cor} appearance={cor === 'neutral' ? 'soft' : 'solid'} format="pill" label={selo} />
            </div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.textoDeApoioComo')}</p>
          </Card>
        ))}
        <Card title={t('paginas.cards.secoes.destaque')} align="center" footer={<span className="demo-cards-mudo">11:32</span>}>
          <div className="demo-card-titulo">{t('paginas.cards.textos.noticiaUrgente')}</div>
          <p className="demo-cards-texto">{t('paginas.cards.textos.textoDeApoioComo2')}</p>
          <div className="demo-linha" style={{ justifyContent: 'center' }}>
            <Button label={t('paginas.cards.textos.verMais')} format="rectangle" />
            <Button label={t('paginas.cards.textos.fechar')} severity="accent" appearance="outline" format="rectangle" />
          </div>
        </Card>
        <Card noBodyPadding>
          <div className="demo-cards-perfil">
            <Avatar name="Daniel Moreira" photo={retrato('#0b72aa', 'D')} size="3rem" />
            <dl className="demo-cards-numeros">
              <div>
                <dt>{t('paginas.cards.textos.pedidos')}</dt>
                <dd>25</dd>
              </div>
              <div>
                <dt>{t('paginas.cards.textos.clientes')}</dt>
                <dd>1.253</dd>
              </div>
              <div>
                <dt>{t('paginas.cards.textos.metas')}</dt>
                <dd>367</dd>
              </div>
            </dl>
          </div>
          <div className="demo-cards-pad">
            <div className="demo-card-titulo" style={{ marginBottom: 0 }}>{t('paginas.cards.textos.danielMoreira')}</div>
            <div className="demo-cards-mudo">{t('paginas.cards.textos.analistaComercial')}</div>
            <div className="demo-card-titulo" style={{ margin: '0.75rem 0 0.25rem', fontSize: 'var(--fs-body)' }}>{t('paginas.cards.textos.sobre')}</div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.atendeOsClientesDa')}</p>
          </div>
        </Card>
      </div>

      <div className="demo-cards-3">
        <Card title={t('paginas.cards.secoes.comRecolher')} collapsible footer={<Button label={t('paginas.cards.textos.verMais')} format="rectangle" />}>
          <div className="demo-card-titulo">{t('paginas.cards.textos.cardRecolhivel')}</div>
          <p className="demo-cards-texto">{tc(LOREM)}</p>
        </Card>
        <Card title={t('paginas.cards.secoes.comFechar')} dismissible onClose={() => toast.info(t('paginas.cards.textos.cardFechado'))} footer={<Button label={t('paginas.cards.textos.verMais')} format="rectangle" />}>
          <div className="demo-card-titulo">{t('paginas.cards.textos.cardQueFecha')}</div>
          <p className="demo-cards-texto">{tc(LOREM)}</p>
        </Card>
        <Card title={t('paginas.cards.secoes.comTelaCheia')} fullScreen footer={<Button label={t('paginas.cards.textos.verMais')} format="rectangle" />}>
          <div className="demo-card-titulo">{t('paginas.cards.textos.cardEmTelaCheia')}</div>
          <p className="demo-cards-texto">{t('paginas.cards.textos.loremPressioneEscPara', { LOREM })}</p>
        </Card>
      </div>

      <Secao titulo={t('paginas.cards.secoes.posicaoDaImagem')}>
        <div className="demo-cards-3">
          <Card media={<Imagem src={IMG.deserto} altura="12rem" />} footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
            <div className="demo-card-titulo">{t('paginas.cards.textos.imagemNoTopo')}</div>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
          </Card>
          <Card media={<Imagem src={IMG.campo} altura="12rem" />} mediaPosition="base">
            <div className="demo-card-titulo">{t('paginas.cards.textos.imagemEmbaixo')}</div>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
            <span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>
          </Card>
          <Card title={t('paginas.cards.secoes.comCabecalho')} media={<Imagem src={IMG.mar} altura="12rem" />} mediaPosition="base" footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
          </Card>
        </div>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.textoSobreAImagem')}>
        <div className="demo-cards-3">
          <Card media={<img src={IMG.mar} alt="" />} mediaPosition="background" title={t('paginas.cards.secoes.imagensSobrepostas')}>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
            <span className="demo-cards-mudo-claro">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>
          </Card>
          <Card media={<img src={IMG.campo} alt="" />} mediaPosition="background" footer={<span className="demo-cards-mudo-claro">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
            <div className="demo-card-titulo">{t('paginas.cards.textos.imagensSobrepostasSaoOtimas')}</div>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
          </Card>
          <Card media={<img src={IMG.noite} alt="" />} mediaPosition="background" title={t('paginas.cards.secoes.comCabecalhoRodape')} footer={<span className="demo-cards-mudo-claro">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
          </Card>
        </div>
      </Secao>

      <div className="demo-colunas">
        <Secao titulo={t('paginas.cards.secoes.larguras')}>
          <div className="demo-linha" style={{ alignItems: 'stretch' }}>
            <Card title={t('paginas.cards.secoes.largura75')} style={{ width: '38%' }} footer={<Button label={t('paginas.cards.textos.botao')} block format="rectangle" />}>
              <p className="demo-cards-texto">{t('paginas.cards.textos.larguraDefinidaPorStyle')}</p>
            </Card>
            <Card title={t('paginas.cards.secoes.largura50')} style={{ width: '26%' }} footer={<Button label={t('paginas.cards.textos.botao')} format="rectangle" />}>
              <p className="demo-cards-texto">{t('paginas.cards.textos.maisEstreito')}</p>
            </Card>
          </div>
        </Secao>
        <Secao titulo={t('paginas.cards.secoes.navegacao')}>
          <div className="demo-cards-2">
            {(['secondary', 'primary'] as const).map((cor) => (
              <Card
                key={cor}
                align="center"
                title={
                  <ToggleGroup
                    label={tc("Abas do card")}
                    severity={cor}
                    appearance="text"
                    size="small"
                    format="rectangle"
                    options={[
                      { value: 'ativo', label: tc('Ativo') },
                      { value: 'link', label: tc('Link') },
                      { value: 'off', label: tc('Desativado'), disabled: true },
                    ]}
                    value={aba}
                    onChange={setAba}
                  />
                }
              >
                <div className="demo-card-titulo">{t('paginas.cards.textos.tratamentoEspecialDoTitulo')}</div>
                <p className="demo-cards-texto">{t('paginas.cards.textos.textoDeApoioComo')}</p>
                <Button label={t('paginas.cards.textos.abrir')} format="rectangle" />
              </Card>
            ))}
          </div>
        </Secao>
      </div>

      <Secao titulo={t('paginas.cards.secoes.cardsHorizontais')}>
        <div className="demo-cards-3">
          <Card media={<img src={IMG.tarde} alt="" />} mediaPosition="left" title={t('paginas.cards.secoes.horizontais')} footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
            <div className="demo-card-titulo">{t('paginas.cards.textos.cardsHorizontaisSaoOtimos')}</div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.umCardMaisLargo')}</p>
          </Card>
          <Card media={<img src={IMG.mar} alt="" />} mediaPosition="right" title={t('paginas.cards.secoes.horizontais')} footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
            <div className="demo-card-titulo">{t('paginas.cards.textos.cardsHorizontaisSaoOtimos')}</div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.umCardMaisLargo2')}</p>
          </Card>
          <Card media={<img src={IMG.deserto} alt="" />} mediaPosition="right" footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
            <div className="demo-card-titulo" style={{ marginBottom: 0 }}>{t('paginas.cards.textos.cardsHorizontais')}</div>
            <div className="demo-cards-mudo" style={{ marginBottom: '0.5rem' }}>{t('paginas.cards.textos.saoOtimos')}</div>
            <p className="demo-cards-texto">{t('paginas.cards.textos.umCardMaisLargo')}</p>
          </Card>
        </div>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.grupoDeCardsCom')}>
        <CardGroup>
          {(
            [
              [tc('Comida boa é uma bênção!'), IMG.rosa],
              [tc('O escritório é o melhor lugar para aprender?'), IMG.deserto],
              [tc('Escrever é uma arte.'), IMG.noite],
            ] as const
          ).map(([t, img]) => (
            <Card key={t} media={<Imagem src={img} altura="11rem" />} footer={<span className="demo-cards-mudo">{tx('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
              <div className="demo-card-titulo">{t}</div>
              <p className="demo-cards-texto">{tc(LOREM)}</p>
            </Card>
          ))}
        </CardGroup>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.fundoColorido')}>
        <div className="demo-cards-4">
          {PESSOAS(t).map(([nome, corAvatar, status], i) => (
            <Card key={nome} color={CORES_CARD[i]} style={i === 6 ? { background: 'var(--surf-3)', borderColor: 'var(--surf-3)', color: 'var(--ink)' } : undefined}>
              <div className="demo-cards-pessoa">
                <Avatar name={nome} photo={retrato(corAvatar, nome[0])} size="2.25rem" />
                <span style={{ flex: 1 }}>
                  <strong>{nome}</strong>
                  <span className="demo-cards-mudo-herda">{status}</span>
                </span>
                <Icon icon="ellipsis-vertical" />
              </div>
            </Card>
          ))}
        </div>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.bordaColorida')}>
        <div className="demo-cards-4">
          {(
            [
              [tc('Página inicial'), ['React', 'Vite', 'TypeScript'], 'primary'],
              [tc('Página de vendas'), ['Laravel', 'MySQL'], 'accent'],
              [tc('Atualizar projeto'), ['HTML', 'CSS', 'React'], 'warning'],
              [tc('Discussão de projeto'), ['React', 'TypeScript'], 'info'],
              [tc('Testes recentes'), ['UI', 'Vitest'], 'danger'],
              [tc('Página institucional'), ['HTML', 'PHP'], 'success'],
              [tc('Novos colaboradores'), ['RH', tc('Treinamento')], 'neutral'],
              [tc('Colaboradores desligados'), ['RH'], 'neutral'],
            ] as const
          ).map(([titulo, tags, cor], i) => (
            <Card key={titulo} border={i === 6 ? undefined : cor}>
              <div className="demo-linha" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="demo-card-titulo">{titulo}</span>
                <span style={{ color: i === 6 ? 'var(--t3)' : 'var(--tone-fg)' }} data-color={cor}>
                  <Icon icon="circle-plus" />
                </span>
              </div>
              <div className="demo-linha" style={{ gap: '0.25rem' }}>
                {tags.map((t, j) => (
                  <Badge key={t} color={(['primary', 'accent', 'info'] as const)[j % 3]} appearance="soft" format="pill" label={t} />
                ))}
              </div>
              <div className="demo-cards-avatares">
                {PESSOAS(t).slice(i % 3, (i % 3) + 3).map(([n, c]) => (
                  <Avatar key={n} name={n} photo={retrato(c, n[0])} size="1.75rem" />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.gradeDeCards')}>
        <div className="demo-cards-4">
          {(
            [
              [tc('Morfologia de uma fruta típica.'), IMG.tarde],
              [tc('Pesquisa melhora a agilidade!'), IMG.deserto],
              [tc('Áreas tropicais são adequadas'), IMG.campo],
              [tc('São frutas da estação?'), IMG.rosa],
            ] as const
          ).map(([t, img]) => (
            <Card key={t} media={<Imagem src={img} altura="9rem" />}>
              <div className="demo-card-titulo">{t}</div>
              <p className="demo-cards-texto">{tc(LOREM)}</p>
            </Card>
          ))}
        </div>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.cardComoLink')}>
        <div className="demo-cards-link-grade">
          <Card media={<Imagem src={IMG.rosa} altura="10rem" />} onClick={() => toast.info(t('paginas.cards.textos.abrirFlorestasSaoOtimas'))}>
            <div className="demo-card-titulo" style={{ margin: 0 }}>{t('paginas.cards.textos.florestasSaoOtimas')}</div>
          </Card>
          <div className="demo-pilha">
            <Card color="primary" align="center" onClick={() => toast.info(t('paginas.cards.textos.abrirCitacao'))}>
              <blockquote className="demo-cards-citacao" style={{ color: 'inherit' }}>
                <p>{t('paginas.cards.textos.asCoisasMaisBelas')}</p>
                <footer style={{ color: 'inherit', opacity: 0.85 }}>{t('paginas.cards.textos.helenKeller')}</footer>
              </blockquote>
            </Card>
            <div className="demo-cards-2">
              <div className="demo-pilha">
                <Card onClick={() => toast.info(t('paginas.cards.textos.abrirAnaPereira'))}>
                  <div className="demo-cards-pessoa">
                    <Avatar name="Ana Pereira" photo={retrato('#1f5fe0', 'A')} format="square" size="2.25rem" />
                    <span>{rico(t('paginas.cards.textos.anaPereira'))}<span className="demo-cards-mudo">{t('paginas.cards.textos.gerenteComercial')}</span>
                    </span>
                  </div>
                </Card>
                <Card border="info" onClick={() => toast.info(t('paginas.cards.textos.abrirBrunoLima'))}>
                  <div className="demo-cards-pessoa">
                    <Avatar name="Bruno Lima" photo={retrato('#f7931e', 'B')} format="square" size="3rem" />
                    <span>
                      <strong style={{ color: 'var(--info-fg)' }}>{t('paginas.cards.textos.brunoLima')}</strong>
                      <span className="demo-cards-mudo">{t('paginas.cards.textos.departamentoComercial')}</span>
                    </span>
                  </div>
                </Card>
              </div>
              <Card media={<img src={IMG.tarde} alt="" />} mediaPosition="right" onClick={() => toast.info(t('paginas.cards.textos.abrirARaposaE'))} footer={<span className="demo-cards-mudo">{t('paginas.cards.textos.atualizadoHa3Minutos')}</span>}>
                <div className="demo-card-titulo">{t('paginas.cards.textos.aRaposaEBonita')}</div>
                <p className="demo-cards-texto">{t('paginas.cards.textos.umAnimalSelvagemConhecido')}</p>
              </Card>
            </div>
          </div>
          <Card media={<Imagem src={IMG.mar} altura="8rem" />} onClick={() => toast.info(t('paginas.cards.textos.abrirAreasTropicais'))}>
            <div className="demo-card-titulo">{t('paginas.cards.textos.areasTropicaisSaoAdequadas')}</div>
            <p className="demo-cards-texto">{tc(LOREM)}</p>
          </Card>
        </div>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.cardDeRegistro')}>
        <div className="demo-cards-4">
          <Card
            onClick={() => toast.info(t('paginas.cards.textos.cardClicado'))}
            actions={
              <>
                <RowAction icon="pencil" label={t('paginas.cards.textos.editar')} severity="accent" />
                <RowAction icon="trash-2" label={t('paginas.cards.textos.excluir')} severity="danger" />
              </>
            }
            footer={<Status label={t('paginas.cards.textos.pago')} severity="info" />}
          >
            <div className="demo-card-titulo">{t('paginas.cards.textos.farmaciaVidaPlena')}</div>
            <Details label={t('paginas.cards.textos.pedido')} value="PED-2026-0054" layout="row" />
            <Details label={t('paginas.cards.textos.total')} value="R$ 1.239,90" layout="row" />
          </Card>
        </div>
      </Secao>

      <Secao titulo={t('paginas.cards.secoes.listaEmCards')}>
        <p className="demo-bloco-desc">{t('paginas.cards.textos.frotaDeEntregaPasse')}</p>
        <ChoiceGroup
          label={t('paginas.cards.textos.estado')}
          value={estadoLista}
          onChange={setEstadoLista}
          options={[
            { value: 'normal', label: t('paginas.cards.textos.normal') },
            { value: 'carregando', label: t('paginas.cards.textos.carregando') },
            { value: 'atualizando', label: t('paginas.cards.textos.atualizando') },
            { value: 'erro', label: t('paginas.cards.textos.erro') },
            { value: 'vazio', label: t('paginas.cards.textos.vazio') },
          ]}
        />
        <CardList<Veiculo>
          label={t('paginas.cards.textos.frotaDeEntrega')}
          items={estadoLista === 'vazio' ? [] : VEICULOS}
          loading={estadoLista === 'carregando'}
          refreshing={estadoLista === 'atualizando'}
          error={estadoLista === 'erro'}
          onReload={() => setEstadoLista('normal')}
          cardHeight="7.5rem"
          minWidth="15rem"
          emptyTitle={t('paginas.cards.textos.nenhumVeiculoNaFrota')}
          card={(v) => (
            <Card
              actions={
                <>
                  <RowAction icon="eye" label={t('paginas.cards.textos.visualizar')} severity="primary" onClick={() => toast.info(v.placa)} />
                  <RowAction icon="pencil" label={t('paginas.cards.textos.editar')} severity="accent" onClick={() => toast.info(t('paginas.cards.textos.editar'), v.placa)} />
                </>
              }
              footer={<Status label={rotuloSituacao(t, v.situacao)} severity={SEV_VEICULO[v.situacao]} />}
              details={
                <>
                  <Details label={t('paginas.cards.textos.proprietario')} value={v.proprietario} layout="row" />
                  <Details label={t('paginas.cards.textos.cor')} value={tc(v.cor)} layout="row" />
                  <Details label={t('paginas.cards.textos.ano')} value={v.ano} layout="row" />
                </>
              }
            >
              <div className="demo-pilha-p">
                <LicensePlate number={v.placa} uf={v.uf} />
                <div className="demo-card-titulo" style={{ marginBottom: 0 }}>
                  {v.modelo} · {v.ano}
                </div>
              </div>
            </Card>
          )}
        />
      </Secao>
    </div>
  );
}
