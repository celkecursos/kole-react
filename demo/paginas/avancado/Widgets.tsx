import { useState } from 'react';
import {
  Tab,
  Tabs,
  Avatar,
  Badge,
  Button,
  PageHeader,
  CurrencyField,
  TextField,
  Card,
  Icon,
  Stat,
  StatGroup,
  ListItem,
  List,
  DropdownMenu,
  Progress,
  useToast,
  type BadgeColor,
  type ProgressColor,
} from '../../../src';
import { retrato } from '../Bloco';
import { useT } from '../../i18n/useT';
import { rico } from '../../i18n/rico';
import { localeAtivo, numeroNoIdioma } from '../../i18n/formatos';

const BRL = numeroNoIdioma({ style: 'currency', currency: 'BRL' });

const PESSOAS = [
  { nome: 'Ana Pereira', cor: '#1f5fe0', cidade: 'São Paulo' },
  { nome: 'Bruno Lima', cor: '#e8590c', cidade: 'Recife' },
  { nome: 'Carla Dias', cor: '#15803d', cidade: 'Curitiba' },
  { nome: 'Diego Rocha', cor: '#7c3aed', cidade: 'Belém' },
  { nome: 'Elisa Moura', cor: '#0b72aa', cidade: 'Porto Alegre' },
];

const foto = (i: number) => retrato(PESSOAS[i].cor, PESSOAS[i].nome[0]);

/** Menu "…" que se repete no canto dos widgets. */
function MaisOpcoes({ rotulo }: { rotulo: string }) {
  const { t } = useT();
  return (
    <DropdownMenu
      icon="ellipsis"
      noArrow
      aria-label={t('paginas.widgets.textos.opcoesDeRotulo', { rotulo })}
      appearance="text"
      severity="secondary"
      size="small"
      align="end"
      items={[
        { id: 'semana', label: t('paginas.widgets.textos.estaSemana') },
        { id: 'mes', label: t('paginas.widgets.textos.esteMes') },
        { id: 'ano', label: t('paginas.widgets.textos.esteAno') },
      ]}
    />
  );
}

/** Gráfico de barras simples em SVG (sem biblioteca de gráficos). */
function Barras({ dados, rotulos }: { dados: Array<[number, number]>; rotulos: string[] }) {
  const { t } = useT();
  const max = 100;
  const larg = 280;
  const alt = 150;
  const passo = larg / dados.length;
  return (
    <svg className="demo-wid-barras" viewBox={`0 0 ${larg} ${alt + 18}`} role="img" aria-label={t('paginas.widgets.textos.candidatosPorDiaDa')}>
      {[0, 25, 50, 75, 100].map((v) => (
        <line key={v} x1="0" x2={larg} y1={alt - (v / max) * alt} y2={alt - (v / max) * alt} className="demo-wid-grade" />
      ))}
      {dados.map(([a, b], i) => {
        const x = i * passo + passo / 2;
        return (
          <g key={i}>
            <rect x={x - 9} y={alt - (a / max) * alt} width="7" height={(a / max) * alt} rx="2" className="demo-wid-barra-a" />
            <rect x={x + 2} y={alt - (b / max) * alt} width="7" height={(b / max) * alt} rx="2" className="demo-wid-barra-b" />
            <text x={x} y={alt + 14} textAnchor="middle" className="demo-wid-eixo">
              {rotulos[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function PaginaWidgets() {
  const { t, tc } = useT();
  const toast = useToast();
  const [tarefasFeitas, setTarefasFeitas] = useState<number[]>([1]);
  const [destino, setDestino] = useState(2);
  const [conta, setConta] = useState('11 96773-1611');
  const [valor, setValor] = useState<number | null>(2000);

  const TAREFAS: Array<[string, string, string, BadgeColor]> = [
    [tc('Página de tarefas do novo modelo'), '12h43', tc('Hoje'), 'primary'],
    [tc('Corrigir a interface do novo modelo'), '11h25', tc('Amanhã'), 'accent'],
    [tc('Preparar os requisitos'), '09h56', tc('Hoje'), 'primary'],
    [tc('Trocar o estilo do painel'), '08h15', tc('Hoje'), 'primary'],
    [tc('Atualizar o tema de cores'), '16h20', tc('Amanhã'), 'accent'],
  ];

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.widgets.titulo')} icon="layout-grid" breadcrumb />

      {/* ---- indicadores com variação ---- */}
      <StatGroup className="demo-wid-linha-ind">
        <Stat label={t('paginas.widgets.textos.produtos')} value={45280} icon="package" color="var(--primary)" change={1.31} />
        <Stat label={t('paginas.widgets.textos.pedidos')} value={12088} icon="shopping-cart" color="var(--danger-solid)" change={-12.05} />
        <Stat label={t('paginas.widgets.textos.vendas')} value={10500} icon="chart-line" color="var(--info-solid)" change={1.14} />
        <Stat label={t('paginas.widgets.textos.receita')} value={BRL.format(69270)} icon="wallet" color="var(--brand)" change={2.58} />
        <Stat label={t('paginas.widgets.textos.despesas')} value={BRL.format(21520)} icon="credit-card" color="var(--success-solid)" change={-14.69} goodChange="low" />
      </StatGroup>

      <StatGroup>
        <Stat label={t('paginas.widgets.textos.projetos')} value="676,90" icon="briefcase" color="var(--info-solid)" change={105.05} description={t('paginas.widgets.textos.ha6Min')} />
        <Stat label={t('paginas.widgets.textos.projetosPendentes')} value="406,90" icon="clock" color="var(--danger-solid)" change={-95.05} description={t('paginas.widgets.textos.ha30Min')} />
        <Stat label={t('paginas.widgets.textos.projetosNovos')} value="716,80" icon="folder" color="var(--brand)" change={6.43} description={t('paginas.widgets.textos.ha1H')} />
        <Stat label={t('paginas.widgets.textos.projetosConcluidos')} value="536,80" icon="circle-check" color="var(--success-solid)" change={-396.03} description={t('paginas.widgets.textos.ha30Min')} />
      </StatGroup>

      <div className="demo-wid-grade-6">
        {(
          [
            [tc('Candidaturas'), 1123, 'users', 'var(--primary)', 1.26, 'high'],
            [tc('Pré-selecionados'), 7123, 'user-plus', 'var(--danger-solid)', 4.26, 'high'],
            [tc('Contratados'), 8123, 'circle-check', 'var(--success-solid)', 6.26, 'high'],
            [tc('Recusados'), 8123, 'circle-x', 'var(--danger-solid)', 9.26, 'low'],
            [tc('Localidades'), 5123, 'map-pin', 'var(--brand)', 0.86, 'high'],
            [tc('Currículos enviados'), 5123, 'file-text', 'var(--info-solid)', 9.68, 'high'],
          ] as const
        ).map(([rotulo, v, icone, cor, variacao, boa]) => (
          <Stat key={rotulo} label={rotulo} value={v} icon={icone} color={cor} change={variacao} goodChange={boa} />
        ))}
      </div>

      {/* ---- metas ---- */}
      <div className="demo-wid-grade-4">
        {(
          [
            ['candidatos', tc('Total no processo seletivo.'), 2460, 2.5, 14, 'primary'],
            ['recrutadores', tc('Equipe ativa neste mês.'), 7539, 3.1, 55, 'accent'],
            ['visualizacoes', tc('Páginas de vagas abertas.'), 13693, 5.4, 24, 'success'],
            ['assinaturas', tc('Planos pagos ativos.'), 1116, -3.2, 67, 'info'],
          ] as const
        ).map(([id, desc, v, variacao, meta, cor]) => (
          <Card key={id} tools={<MaisOpcoes rotulo={t(`paginas.widgets.secoes.${id}`)} />} title={t(`paginas.widgets.secoes.${id}`)} subtitle={desc}>
            <div className="demo-wid-meta">
              {/* o título já está no cabeçalho do card: o rótulo do indicador fica só para leitor de tela */}
              <Stat label={t(`paginas.widgets.secoes.${id}`)} value={v} change={variacao} className="demo-wid-sem-borda demo-wid-sem-rotulo" />
              <Progress value={meta} color={cor as ProgressColor} height="sm" label={t('paginas.widgets.textos.metaDaMeta', { meta })} />
              <small>{t('paginas.widgets.textos.metaDaMeta', { meta })}</small>
            </div>
          </Card>
        ))}
      </div>

      {/* ---- faixa + destaque ---- */}
      <div className="demo-wid-faixa-linha">
        <Card noBodyPadding>
          <div className="demo-wid-faixa">
            {(
              [
                [tc('Produtos'), 45280, 'package', 1.31],
                [tc('Vendas'), 10500, 'chart-line', -1.14],
                [tc('Receita'), BRL.format(69270), 'wallet', 2.58],
                [tc('Pedidos'), 12088, 'shopping-cart', 12.05],
              ] as const
            ).map(([rotulo, v, icone, variacao]) => (
              <div key={rotulo} className="demo-wid-faixa-item">
                <span className="demo-wid-tile">
                  <Icon icon={icone} />
                </span>
                <Stat label={rotulo} value={v} change={variacao} className="demo-wid-sem-borda demo-wid-ind-p" />
              </div>
            ))}
          </div>
        </Card>
        <Card color="primary">
          <div className="demo-wid-destaque">
            <span className="demo-wid-tile demo-wid-tile--claro">
              <Icon icon="credit-card" />
            </span>
            <div>
              <strong>{BRL.format(21520)}</strong>
              <span>{t('paginas.widgets.textos.despesas')}</span>
            </div>
            <Badge color="success" label="↑ 14,69%" />
          </div>
        </Card>
      </div>

      <div className="demo-wid-dois">
        <Card title={t('paginas.widgets.secoes.resumoRh')} subtitle={t('paginas.widgets.textos.comparadoAoMesAnterior')}>
          <div className="demo-wid-mini-grade">
            {(
              [
                [tc('Funcionários'), 256, 'users', -1.05],
                [tc('Candidatos'), 4026, 'user-plus', 0.4],
                [tc('Localidades'), 48, 'map-pin', 0.82],
                [tc('Recrutadores'), 1116, 'briefcase', 0.21],
                [tc('Assinaturas'), 1468, 'bell', -0.153],
                [tc('Currículos/proporção'), '34%', 'file-text', 0.165],
              ] as const
            ).map(([rotulo, v, icone, variacao]) => (
              <div key={rotulo} className="demo-wid-mini">
                <span className="demo-wid-tile">
                  <Icon icon={icone} />
                </span>
                <Stat label={rotulo} value={v} change={variacao} className="demo-wid-sem-borda demo-wid-ind-p" />
              </div>
            ))}
          </div>
        </Card>
        <div className="demo-pilha">
          <Card color="primary" title={t('paginas.widgets.secoes.recrutadoresPremium')} tools={<Icon icon="chevron-right" />}>
            <div className="demo-wid-premium">
              <strong>9.231</strong>
              <span>
                <Icon icon="arrow-up" />{t('paginas.widgets.textos.t23DesdeO')}</span>
            </div>
          </Card>
          <Card>
            <div className="demo-wid-cripto">
              <span className="demo-wid-tile">
                <Icon icon="wallet" />
              </span>
              <div>{rico(t('paginas.widgets.textos.bitcoin'))}<span>{BRL.format(58151.02)}</span>
              </div>
              <div className="demo-wid-cripto-var">
                <Badge color="success" appearance="soft" label="↑ 2,14%" />
                <span>+{BRL.format(5745.62)}</span>
              </div>
            </div>
            <div className="demo-wid-cripto-acoes">
              <Button label={t('paginas.widgets.textos.vender')} severity="secondary" appearance="soft" format="rectangle" block onClick={() => toast.info(t('paginas.widgets.textos.venda'), t('paginas.widgets.textos.simulacao'))} />
              <Button label={t('paginas.widgets.textos.comprar')} appearance="soft" format="rectangle" block onClick={() => toast.success(t('paginas.widgets.textos.compra'), t('paginas.widgets.textos.simulacao'))} />
            </div>
          </Card>
        </div>
      </div>

      <div className="demo-wid-dois">
        <Card title={t('paginas.widgets.secoes.desempenhoEquipe')} footer={<Button label={t('paginas.widgets.textos.verODesempenhoDe')} icon="arrow-right" iconPosition="right" appearance="text" format="rectangle" />}>
          <div className="demo-wid-equipe">
            <div>
              <Avatar name={tc(PESSOAS[0].nome)} photo={foto(0)} size="3.5rem" />
              <strong>{tc(PESSOAS[0].nome)}</strong>
              <span>{t('paginas.widgets.textos.melhorVendedora')}</span>
            </div>
            <div>
              <span className="demo-wid-tile">
                <Icon icon="shopping-cart" />
              </span>
              <strong>71.234</strong>
              <span>{t('paginas.widgets.textos.metasTotais')}</span>
            </div>
            <div>
              <span className="demo-wid-tile">
                <Icon icon="chart-column" />
              </span>
              <strong>66.450</strong>
              <span>{t('paginas.widgets.textos.vendasTotais')}</span>
            </div>
          </div>
        </Card>
        <Card title={t('paginas.widgets.secoes.vendasCategoria')}>
          <div className="demo-wid-categorias">
            <div>
              <span>{t('paginas.widgets.textos.vendasTotais')}</span>{rico(t('paginas.widgets.textos.t55283120Mil'))}</div>
            <Progress
              height="xl"
              showValue="inside"
              label={t('paginas.widgets.textos.vendasPorCategoria')}
              segments={[
                { value: 25, color: 'primary', label: t('paginas.widgets.textos.eletronicos') },
                { value: 40, color: 'accent', label: t('paginas.widgets.textos.casa') },
              ]}
            />
            <div className="demo-wid-legenda">
              <span>
                <i className="demo-wid-ponto" style={{ background: 'var(--primary)' }} />{t('paginas.widgets.textos.eletronicos2')}</span>
              <span>
                <i className="demo-wid-ponto" style={{ background: 'var(--brand)' }} />{t('paginas.widgets.textos.casa2')}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card title={t('paginas.widgets.secoes.principaisOrigens')} tools={<MaisOpcoes rotulo={t('paginas.widgets.textos.principaisOrigens')} />} noBodyPadding>
        <table className="demo-wid-tabela">
          <thead>
            <tr>
              <th>{t('paginas.widgets.textos.navegador')}</th>
              <th>{t('paginas.widgets.textos.visualizacoes')}</th>
              <th>{t('paginas.widgets.textos.participacao')}</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ['Chrome', 37098, true, 62, 'primary'],
                ['Safari', 37098, true, 58, 'info'],
                ['Firefox', 54085, false, 42, 'accent'],
                ['Opera', 74085, true, 48, 'danger'],
                ['Edge', 54085, false, 44, 'success'],
              ] as const
            ).map(([nav, v, subiu, pct, cor]) => (
              <tr key={nav}>
                <td>
                  <span className="demo-wid-nav">
                    <Avatar initials={nav[0]} size="1.75rem" />
                    {nav}
                  </span>
                </td>
                <td>
                  {v.toLocaleString(localeAtivo())}{' '}
                  <Icon icon={subiu ? 'arrow-up' : 'arrow-down'} className={subiu ? 'demo-wid-sobe' : 'demo-wid-desce'} />
                </td>
                <td className="demo-wid-col-prog">
                  <Progress value={pct} color={cor} height="sm" label={`${nav}: ${pct}%`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="demo-wid-dois demo-wid-dois--largo">
        <Card title={t('paginas.widgets.secoes.listaTarefas')} tools={<Button label={t('paginas.widgets.textos.novaTarefa')} icon="plus" size="small" appearance="soft" format="rectangle" />}>
          <Tabs variant="soft" label={t('paginas.widgets.textos.tarefas')}>
            <Tab value="ativas" label={t('paginas.widgets.textos.ativas')}>
              <List label={t('paginas.widgets.textos.tarefasAtivas')}>
                {TAREFAS.map(([t, hora, quando, cor], i) => (
                  <ListItem
                    key={t}
                    checkbox="box"
                    checked={tarefasFeitas.includes(i)}
                    onCheck={(m) => setTarefasFeitas((xs) => (m ? [...xs, i] : xs.filter((x) => x !== i)))}
                    end={
                      <>
                        <span>{hora}</span>
                        <Badge color={cor} appearance="soft" label={quando} />
                      </>
                    }
                  >
                    {t}
                  </ListItem>
                ))}
              </List>
            </Tab>
            <Tab value="concluidas" label={t('paginas.widgets.textos.concluidas')} pendingCount={tarefasFeitas.length}>
              <List label={t('paginas.widgets.textos.tarefasConcluidas')}>
                {tarefasFeitas.length ? (
                  tarefasFeitas.map((i) => (
                    <ListItem key={i} icon="circle-check">
                      {TAREFAS[i][0]}
                    </ListItem>
                  ))
                ) : (
                  <ListItem>{t('paginas.widgets.textos.nenhumaTarefaConcluida')}</ListItem>
                )}
              </List>
            </Tab>
          </Tabs>
        </Card>
        <Card title={t('paginas.widgets.secoes.transacoesRecentes')} tools={<MaisOpcoes rotulo={t('paginas.widgets.textos.transacoesRecentes')} />}>
          <List variant="no-border">
            {(
              [
                [tc('Compras'), tc('Cartão'), -256.99, '12/03/2026', 'shopping-cart'],
                [tc('Bolsa de valores'), tc('Transferência'), 18587, '10/03/2026', 'chart-line'],
                [tc('Mercado'), tc('Cartão'), -256.99, '23/04/2026', 'package'],
                [tc('Livros'), tc('Cartão'), -256.99, '18/03/2026', 'file-text'],
                [tc('Empresa'), tc('Transferência'), 5746, '02/05/2026', 'briefcase'],
              ] as const
            ).map(([t, tipo, v, data, icone]) => (
              <ListItem
                key={t}
                title={t}
                start={
                  <span className="demo-wid-tile">
                    <Icon icon={icone} />
                  </span>
                }
                end={
                  <span className="demo-wid-transacao">
                    <strong className={v < 0 ? 'demo-wid-desce' : 'demo-wid-sobe'}>{(v < 0 ? '' : '+') + BRL.format(v)}</strong>
                    <span>{data}</span>
                  </span>
                }
              >
                {tipo}
              </ListItem>
            ))}
          </List>
        </Card>
      </div>

      <div className="demo-wid-tres">
        <Card
          title={t('paginas.widgets.secoes.statusTarefas')}
          tools={
            <DropdownMenu
              label={t('paginas.widgets.textos.semanal')}
              size="small"
              appearance="soft"
              format="rectangle"
              align="end"
              items={[
                { id: 'semana', label: t('paginas.widgets.textos.semanal'), active: true },
                { id: 'mes', label: t('paginas.widgets.textos.mensal') },
              ]}
            />
          }
        >
          <List variant="no-border">
            {(
              [
                [0, tc('Novo design do site'), 90, 'primary'],
                [1, tc('Novo projeto de anúncios'), 65, 'accent'],
                [2, tc('Novo design do site'), 45, 'success'],
                [3, tc('Relatório de vendas'), 75, 'info'],
                [4, tc('Novo design do site'), 55, 'warning'],
              ] as const
            ).map(([i, t, pct, cor]) => (
              <ListItem key={i} title={tc(PESSOAS[i].nome)} start={<Avatar name={tc(PESSOAS[i].nome)} photo={foto(i)} size="2rem" />} end={<span className="demo-wid-status">{pct}%</span>}>
                <span className="demo-wid-status-linha">
                  {t}
                  <Progress value={pct} color={cor} height="xs" label={`${t}: ${pct}%`} />
                </span>
              </ListItem>
            ))}
          </List>
        </Card>
        <Card title={t('paginas.widgets.secoes.membrosEquipe')} tools={<Button label={t('paginas.widgets.textos.verTodos')} icon="arrow-right" iconPosition="right" size="small" appearance="soft" format="rectangle" />}>
          <List variant="no-border">
            {PESSOAS.map((p, i) => (
              <ListItem
                key={p.nome}
                title={tc(p.nome)}
                start={<Avatar name={tc(p.nome)} photo={foto(i)} size="2rem" />}
                end={
                  <span className="demo-wid-membro">
                    <Badge color="success" appearance="soft" icon="map-pin" label={p.cidade} />
                    <Button icon="message-square" tooltip={t('paginas.widgets.textos.mensagem')} aria-label={t('paginas.widgets.textos.mensagemParaNome', { nome: p.nome })} size="small" appearance="soft" severity="accent" format="rectangle" />
                  </span>
                }
              >{t('paginas.widgets.textos.olaTudoBem')}</ListItem>
            ))}
          </List>
        </Card>
        <Card title={t('paginas.widgets.secoes.novosCandidatos')} tools={<Badge color="primary" appearance="soft" label={t('paginas.widgets.textos.hoje')} />}>
          <List variant="no-border">
            {[tc('Desenvolvedor full-stack'), tc('Designer de interface'), tc('Líder de equipe'), tc('Gerente de produto'), tc('Desenvolvedor web')].map((vaga, i) => (
              <ListItem key={vaga} title={tc(PESSOAS[i].nome)} start={<Avatar name={tc(PESSOAS[i].nome)} photo={foto(i)} size="2rem" />}>{t('paginas.widgets.textos.candidatouSeAVaga', { vaga })}</ListItem>
            ))}
          </List>
        </Card>
      </div>

      <div className="demo-wid-tres">
        <Card title={t('paginas.widgets.secoes.transferenciaRapida')}>
          <div className="demo-wid-transfer">
            <div className="demo-wid-transfer-pessoas" role="radiogroup" aria-label={t('paginas.widgets.textos.enviarPara')}>
              {PESSOAS.map((p, i) => (
                <button
                  key={p.nome}
                  type="button"
                  role="radio"
                  aria-checked={destino === i}
                  aria-label={tc(p.nome)}
                  className={destino === i ? 'is-atual' : undefined}
                  onClick={() => setDestino(i)}
                >
                  <Avatar name={tc(p.nome)} photo={foto(i)} size="2.25rem" />
                </button>
              ))}
            </div>
            <TextField label={t('paginas.widgets.textos.enviarParaNome', { nome: PESSOAS[destino].nome })} value={conta} onChange={setConta} suffix={<Button label={t('paginas.widgets.textos.conferir')} size="small" appearance="text" format="rectangle" />} />
            <CurrencyField label={t('paginas.widgets.textos.valor')} value={valor} onChange={setValor} />
            <Button
              label={t('paginas.widgets.textos.transferir')}
              icon="send"
              format="rectangle"
              block
              onClick={() => toast.success(t('paginas.widgets.textos.transferenciaEnviada'), t('paginas.widgets.textos.valorParaNome', { valor: BRL.format(valor ?? 0), nome: PESSOAS[destino].nome }))}
            />
          </div>
        </Card>
        <Card title={t('paginas.widgets.secoes.candidatosRecentes')} subtitle={t('paginas.widgets.textos.candidaturasEEntrevistasNa')}>
          <Barras
            rotulos={['D', 'S', 'T', 'Q', 'Q', 'S', 'S']}
            dados={[
              [42, 30],
              [40, 22],
              [56, 30],
              [84, 34],
              [56, 22],
              [44, 30],
              [70, 40],
            ]}
          />
          <div className="demo-wid-legenda">
            <span>
              <i className="demo-wid-ponto" style={{ background: 'var(--primary)' }} />{t('paginas.widgets.textos.candidaturas')}</span>
            <span>
              <i className="demo-wid-ponto" style={{ background: 'var(--border-2)' }} />{t('paginas.widgets.textos.entrevistas')}</span>
          </div>
        </Card>
        <Card title={t('paginas.widgets.secoes.contato')} subtitle={t('paginas.widgets.textos.preenchaOFormularioE')}>
          <List variant="no-border">
            {(
              [
                ['phone', tc('Telefone'), '(11) 3123-5678', 'primary'],
                ['mail', tc('E-mail'), 'contato@exemplo.com', 'danger'],
                ['clock', tc('Horário'), tc('Seg a sex, 9h às 18h'), 'success'],
                ['map-pin', tc('Endereço'), 'Av. Paulista, 1000 · São Paulo', 'accent'],
              ] as const
            ).map(([icone, titulo, texto, cor]) => (
              <ListItem
                key={titulo}
                title={titulo}
                start={
                  <span className={`demo-wid-tile demo-wid-tile--${cor}`}>
                    <Icon icon={icone} />
                  </span>
                }
              >
                {texto}
              </ListItem>
            ))}
          </List>
        </Card>
      </div>
    </div>
  );
}
