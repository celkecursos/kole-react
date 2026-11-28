import { useState, type ReactNode } from 'react';
import { Avatar, Badge, Button, PageHeader, Chip, WithBadge, Icon, LicensePlate, Status, type BadgeProps, type BadgeColor } from '../../../src';
import { Bloco, retrato } from '../Bloco';
import { useT, type TradutorDemo } from '../../i18n/useT';

const CORES = (t: TradutorDemo['t']): { cor: BadgeColor; nome: string }[] => ([
  { cor: 'primary', nome: t('paginas.badges.textos.principal') },
  { cor: 'accent', nome: t('paginas.badges.textos.destaque') },
  { cor: 'success', nome: t('paginas.badges.textos.sucesso') },
  { cor: 'danger', nome: t('paginas.badges.textos.erro') },
  { cor: 'warning', nome: t('paginas.badges.textos.atencao') },
  { cor: 'info', nome: t('paginas.badges.textos.info') },
  { cor: 'neutral', nome: t('paginas.badges.textos.neutro') },
]);

/** Uma linha com o badge em todas as cores. */
function Todas(props: Omit<BadgeProps, 'color' | 'label'>) {
  const { t, tc } = useT();
  return (
    <div className="demo-linha demo-linha--centro">
      {CORES(t).map((c) => (
        <Badge key={c.cor} color={c.cor} label={tc(c.nome)} {...props} />
      ))}
    </div>
  );
}

// recebe o `t` do componente: os textos ficam no dicionário
const titulosDe = (t: TradutorDemo['t']): [string, ReactNode][] => [
  ['h1', <h1 key="1">{t('paginas.badges.textos.tituloDeExemplo')}<Badge size="inherit" label={t('paginas.badges.textos.novo')} /></h1>],
  ['h2', <h2 key="2">{t('paginas.badges.textos.tituloDeExemplo')}<Badge size="inherit" label={t('paginas.badges.textos.novo')} /></h2>],
  ['h3', <h3 key="3">{t('paginas.badges.textos.tituloDeExemplo')}<Badge size="inherit" label={t('paginas.badges.textos.novo')} /></h3>],
  ['h4', <h4 key="4">{t('paginas.badges.textos.tituloDeExemplo')}<Badge size="inherit" label={t('paginas.badges.textos.novo')} /></h4>],
  ['h5', <h5 key="5">{t('paginas.badges.textos.tituloDeExemplo')}<Badge size="inherit" label={t('paginas.badges.textos.novo')} /></h5>],
  ['h6', <h6 key="6">{t('paginas.badges.textos.tituloDeExemplo')}<Badge size="inherit" label={t('paginas.badges.textos.novo')} /></h6>],
];

const CHIPS = (t: TradutorDemo['t']) => ([t('paginas.badges.textos.pix'), 'PR', t('paginas.badges.textos.pago')]);

export function PaginaBadges() {
  const { t, tc } = useT();
  const [chips, setChips] = useState(CHIPS(t));

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.badges.titulo')} icon="tag" breadcrumb />

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.badges.secoes.padrao')}>
          <Todas />
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.pilula')}>
          <Todas format="pill" />
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.suaves')}>
          <Todas appearance="soft" />
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.suavesEmPilula')}>
          <Todas appearance="soft" format="pill" />
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.contorno')}>
          <Todas appearance="outline" />
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.contornoEmPilula')}>
          <Todas appearance="outline" format="pill" />
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.gradiente')}>
          <Todas appearance="gradient" />
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.gradienteEmPilula')}>
          <Todas appearance="gradient" format="pill" />
        </Bloco>
      </div>

      <Bloco titulo={t('paginas.badges.secoes.botoesComBadges')} descricao={t('paginas.badges.textos.badgeInversoFundoClaro')}>
        <div className="demo-linha">
          <Button severity="danger">{t('paginas.badges.textos.notificacoes')}<Badge color="danger" appearance="inverse" label="777" />
          </Button>
          <Button>{t('paginas.badges.textos.notificacoes')}<Badge color="primary" appearance="inverse" label="4" />
          </Button>
          <Button severity="success">{t('paginas.badges.textos.notificacoes')}<Badge color="success" appearance="inverse" label="12" />
          </Button>
          <Button severity="warning">{t('paginas.badges.textos.notificacoes')}<Badge color="warning" appearance="inverse" label="7" />
          </Button>
          <Button severity="secondary">{t('paginas.badges.textos.notificacoes')}<Badge color="neutral" label="32" />
          </Button>
        </div>
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.badges.secoes.botoesComBadgesColoridos')}>
          <div className="demo-linha">
            <Button>{t('paginas.badges.textos.pedidos')}<Badge color="accent" label="4" />
            </Button>
            <Button severity="success">{t('paginas.badges.textos.pagos')}<Badge color="primary" label="7" />
            </Button>
            <Button severity="danger">{t('paginas.badges.textos.cancelados')}<Badge color="warning" label="12" />
            </Button>
            <Button severity="secondary">{t('paginas.badges.textos.rascunhos')}<Badge color="info" label="32" />
            </Button>
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.badges.secoes.botoesDeContornoCom')}>
          <div className="demo-linha">
            <Button appearance="outline">{t('paginas.badges.textos.pedidos')}<Badge color="primary" label="4" />
            </Button>
            <Button appearance="outline" severity="danger">{t('paginas.badges.textos.cancelados')}<Badge color="danger" label="7" />
            </Button>
            <Button appearance="outline" severity="success">{t('paginas.badges.textos.pagos')}<Badge color="success" label="12" />
            </Button>
            <Button appearance="outline" severity="secondary">{t('paginas.badges.textos.rascunhos')}<Badge color="neutral" appearance="soft" label="32" />
            </Button>
          </div>
        </Bloco>

        <Bloco titulo={t('paginas.badges.secoes.emTitulos')} descricao={t('paginas.badges.textos.tamanhoHerdarAcompanhaO')}>
          <div className="demo-badges-titulos">{titulosDe(t).map(([, el]) => el)}</div>
        </Bloco>

        <div className="demo-pilha">
          <Bloco titulo={t('paginas.badges.secoes.posicionados')} descricao={t('paginas.badges.textos.combadgePoeOPonto')}>
            <div className="demo-linha demo-linha--centro demo-badges-pos">
              <WithBadge dot color="success" description={t('paginas.badges.textos.online')}>
                <Avatar name="Ana Pereira" photo={retrato('#1f5fe0', 'A')} format="square" size="2.5rem" />
              </WithBadge>
              <WithBadge dot color="success" position="bottom-right" description={t('paginas.badges.textos.online')}>
                <Avatar name="Bruno Lima" photo={retrato('#f7931e', 'B')} size="2.5rem" />
              </WithBadge>
              <WithBadge content={1240} max={999} color="accent" description={t('paginas.badges.textos.novosAlertas')}>
                <Avatar name="Carla Dias" photo={retrato('#15803d', 'C')} size="2.5rem" />
              </WithBadge>
              <WithBadge dot color="success" description={t('paginas.badges.textos.online')}>
                <Button label={t('paginas.badges.textos.perfil')} severity="secondary" />
              </WithBadge>
              <WithBadge content={128} description={t('paginas.badges.textos.mensagensNaoLidas')}>
                <Button label={t('paginas.badges.textos.caixaDeEntrada')} appearance="outline" />
              </WithBadge>
            </div>
          </Bloco>

          <Bloco titulo={t('paginas.badges.secoes.personalizados')}>
            <div className="demo-linha demo-linha--centro demo-badges-pos">
              <Badge color="info" appearance="outline" size="medium" icon="house" label={t('paginas.badges.textos.inicio')} />
              <Badge color="success" size="medium" icon="house" label={t('paginas.badges.textos.inicio')} />
              <WithBadge content={14} color="success" description={t('paginas.badges.textos.notificacoes2')}>
                <span className="demo-badge-sino">
                  <Icon icon="bell" />
                </span>
              </WithBadge>
              <Badge color="neutral" appearance="soft" size="medium" icon="eye" label={t('paginas.badges.textos.t132Mil')} />
              <WithBadge content={32} color="success" description={t('paginas.badges.textos.mensagens')}>
                <span className="demo-badge-texto">{t('paginas.badges.textos.caixaDeEntrada')}</span>
              </WithBadge>
            </div>
          </Bloco>
        </div>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.badges.secoes.status')} descricao={t('paginas.badges.textos.situacaoDeUmRegistro')}>
          <div className="demo-linha demo-linha--centro">
            <Status label={t('paginas.badges.textos.entregue')} severity="success" />
            <Status label={t('paginas.badges.textos.pago')} severity="info" icon="clock" />
            <Status label={t('paginas.badges.textos.aguardandoPagamento')} severity="warning" />
            <Status label={t('paginas.badges.textos.cancelado')} severity="danger" />
            <Status label={t('paginas.badges.textos.enviado')} />
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.chipsDeFiltro')} descricao={t('paginas.badges.textos.filtrosAplicadosORemove')}>
          <div className="demo-linha demo-linha--centro">
            {chips.map((c) => (
              <Chip key={c} field={tc("Filtro")} label={c} onRemove={() => setChips((l) => l.filter((x) => x !== c))} />
            ))}
            {chips.length === 0 && <Button label={t('paginas.badges.textos.restaurarFiltros')} severity="secondary" appearance="text" onClick={() => setChips(CHIPS(t))} />}
          </div>
        </Bloco>
        <Bloco titulo={t('paginas.badges.secoes.placaDeVeiculo')} descricao={t('paginas.badges.textos.padraoAntigoOuMercosul')}>
          <div className="demo-linha demo-linha--centro">
            <LicensePlate number="QBX-7H42" uf="PR" />
            <LicensePlate number="rta2b19" uf="go" />
            <LicensePlate number="NJU-4021" uf="SP" />
          </div>
        </Bloco>
      </div>
    </div>
  );
}
