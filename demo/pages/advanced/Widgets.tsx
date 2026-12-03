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
import { portrait } from '../Block';
import { useT } from '../../i18n/useT';
import { rich } from '../../i18n/rich';
import { activeLocale, numberInLanguage } from '../../i18n/formats';

const BRL = numberInLanguage({ style: 'currency', currency: 'BRL' });

const PEOPLE = [
  { name: 'Ana Pereira', color: '#1f5fe0', city: 'São Paulo' },
  { name: 'Bruno Lima', color: '#e8590c', city: 'Recife' },
  { name: 'Carla Dias', color: '#15803d', city: 'Curitiba' },
  { name: 'Diego Rocha', color: '#7c3aed', city: 'Belém' },
  { name: 'Elisa Moura', color: '#0b72aa', city: 'Porto Alegre' },
];

const photo = (i: number) => portrait(PEOPLE[i].color, PEOPLE[i].name[0]);

/** "…" menu repeated in the widgets' corner. */
function MoreOptions({ label }: { label: string }) {
  const { t } = useT();
  return (
    <DropdownMenu
      icon="ellipsis"
      noArrow
      aria-label={t('pages.widgets.texts.options', { label })}
      appearance="text"
      severity="secondary"
      size="small"
      align="end"
      items={[
        { id: 'week', label: t('pages.widgets.texts.week') },
        { id: 'month', label: t('pages.widgets.texts.month') },
        { id: 'year', label: t('pages.widgets.texts.year') },
      ]}
    />
  );
}

/** Simple SVG bar chart (no chart library). */
function Bars({ data, labels }: { data: Array<[number, number]>; labels: string[] }) {
  const { t } = useT();
  const max = 100;
  const width = 280;
  const alt = 150;
  const step = width / data.length;
  return (
    <svg className="demo-widget-bars" viewBox={`0 0 ${width} ${alt + 18}`} role="img" aria-label={t('pages.widgets.texts.candidatesDayWeekApplications')}>
      {[0, 25, 50, 75, 100].map((v) => (
        <line key={v} x1="0" x2={width} y1={alt - (v / max) * alt} y2={alt - (v / max) * alt} className="demo-widget-grid" />
      ))}
      {data.map(([a, b], i) => {
        const x = i * step + step / 2;
        return (
          <g key={i}>
            <rect x={x - 9} y={alt - (a / max) * alt} width="7" height={(a / max) * alt} rx="2" className="demo-widget-bar-a" />
            <rect x={x + 2} y={alt - (b / max) * alt} width="7" height={(b / max) * alt} rx="2" className="demo-widget-bar-b" />
            <text x={x} y={alt + 14} textAnchor="middle" className="demo-widget-axis">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function WidgetsPage() {
  const { t, tc } = useT();
  const toast = useToast();
  const [doneTasks, setDoneTasks] = useState<number[]>([1]);
  const [dest, setTarget] = useState(2);
  const [account, setAccount] = useState('11 96773-1611');
  const [value, setValue] = useState<number | null>(2000);

  const TASKS: Array<[string, string, string, BadgeColor]> = [
    [tc('Página de tarefas do novo modelo'), '12h43', tc('Hoje'), 'primary'],
    [tc('Corrigir a interface do novo modelo'), '11h25', tc('Amanhã'), 'accent'],
    [tc('Preparar os requisitos'), '09h56', tc('Hoje'), 'primary'],
    [tc('Trocar o estilo do painel'), '08h15', tc('Hoje'), 'primary'],
    [tc('Atualizar o tema de cores'), '16h20', tc('Amanhã'), 'accent'],
  ];

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.widgets.title')} icon="layout-grid" breadcrumb />

      {/* ---- stats with change ---- */}
      <StatGroup className="demo-widget-line-stat">
        <Stat label={t('pages.widgets.texts.products')} value={45280} icon="package" color="var(--primary)" change={1.31} />
        <Stat label={t('pages.widgets.texts.orders')} value={12088} icon="shopping-cart" color="var(--danger-solid)" change={-12.05} />
        <Stat label={t('pages.widgets.texts.sales')} value={10500} icon="chart-line" color="var(--info-solid)" change={1.14} />
        <Stat label={t('pages.widgets.texts.revenue')} value={BRL.format(69270)} icon="wallet" color="var(--brand)" change={2.58} />
        <Stat label={t('pages.widgets.texts.expenses')} value={BRL.format(21520)} icon="credit-card" color="var(--success-solid)" change={-14.69} goodChange="low" />
      </StatGroup>

      <StatGroup>
        <Stat label={t('pages.widgets.texts.projects')} value="676,90" icon="briefcase" color="var(--info-solid)" change={105.05} description={t('pages.widgets.texts.n6MinAgo')} />
        <Stat label={t('pages.widgets.texts.pendingProjects')} value="406,90" icon="clock" color="var(--danger-solid)" change={-95.05} description={t('pages.widgets.texts.n30MinAgo')} />
        <Stat label={t('pages.widgets.texts.newProjects')} value="716,80" icon="folder" color="var(--brand)" change={6.43} description={t('pages.widgets.texts.n1HAgo')} />
        <Stat label={t('pages.widgets.texts.completedProjects')} value="536,80" icon="circle-check" color="var(--success-solid)" change={-396.03} description={t('pages.widgets.texts.n30MinAgo')} />
      </StatGroup>

      <div className="demo-widget-grid-6">
        {(
          [
            [tc('Candidaturas'), 1123, 'users', 'var(--primary)', 1.26, 'high'],
            [tc('Pré-selecionados'), 7123, 'user-plus', 'var(--danger-solid)', 4.26, 'high'],
            [tc('Contratados'), 8123, 'circle-check', 'var(--success-solid)', 6.26, 'high'],
            [tc('Recusados'), 8123, 'circle-x', 'var(--danger-solid)', 9.26, 'low'],
            [tc('Localidades'), 5123, 'map-pin', 'var(--brand)', 0.86, 'high'],
            [tc('Currículos enviados'), 5123, 'file-text', 'var(--info-solid)', 9.68, 'high'],
          ] as const
        ).map(([label, v, icon, color, change, good]) => (
          <Stat key={label} label={label} value={v} icon={icon} color={color} change={change} goodChange={good} />
        ))}
      </div>

      {/* ---- metas ---- */}
      <div className="demo-widget-grid-4">
        {(
          [
            ['candidates', tc('Total no processo seletivo.'), 2460, 2.5, 14, 'primary'],
            ['recruiters', tc('Equipe ativa neste mês.'), 7539, 3.1, 55, 'accent'],
            ['views', tc('Páginas de vagas abertas.'), 13693, 5.4, 24, 'success'],
            ['subscriptions', tc('Planos pagos ativos.'), 1116, -3.2, 67, 'info'],
          ] as const
        ).map(([id, desc, v, change, goal, color]) => (
          <Card key={id} tools={<MoreOptions label={t(`pages.widgets.sections.${id}`)} />} title={t(`pages.widgets.sections.${id}`)} subtitle={desc}>
            <div className="demo-widget-goal">
              {/* the title is already in the card header: the stat's label is only for screen readers */}
              <Stat label={t(`pages.widgets.sections.${id}`)} value={v} change={change} className="demo-widget-no-border demo-widget-no-label" />
              <Progress value={goal} color={color as ProgressColor} height="sm" label={t('pages.widgets.texts.target', { goal })} />
              <small>{t('pages.widgets.texts.target', { goal })}</small>
            </div>
          </Card>
        ))}
      </div>

      {/* ---- band + highlight ---- */}
      <div className="demo-widget-band-line">
        <Card noBodyPadding>
          <div className="demo-widget-band">
            {(
              [
                [tc('Produtos'), 45280, 'package', 1.31],
                [tc('Vendas'), 10500, 'chart-line', -1.14],
                [tc('Receita'), BRL.format(69270), 'wallet', 2.58],
                [tc('Pedidos'), 12088, 'shopping-cart', 12.05],
              ] as const
            ).map(([label, v, icon, change]) => (
              <div key={label} className="demo-widget-band-item">
                <span className="demo-widget-tile">
                  <Icon icon={icon} />
                </span>
                <Stat label={label} value={v} change={change} className="demo-widget-no-border demo-widget-stat-p" />
              </div>
            ))}
          </div>
        </Card>
        <Card color="primary">
          <div className="demo-widget-accent">
            <span className="demo-widget-tile demo-widget-tile--light">
              <Icon icon="credit-card" />
            </span>
            <div>
              <strong>{BRL.format(21520)}</strong>
              <span>{t('pages.widgets.texts.expenses')}</span>
            </div>
            <Badge color="success" label="↑ 14,69%" />
          </div>
        </Card>
      </div>

      <div className="demo-widget-two">
        <Card title={t('pages.widgets.sections.hrSummary')} subtitle={t('pages.widgets.texts.comparedPreviousMonth')}>
          <div className="demo-widget-mini-grid">
            {(
              [
                [tc('Funcionários'), 256, 'users', -1.05],
                [tc('Candidatos'), 4026, 'user-plus', 0.4],
                [tc('Localidades'), 48, 'map-pin', 0.82],
                [tc('Recrutadores'), 1116, 'briefcase', 0.21],
                [tc('Assinaturas'), 1468, 'bell', -0.153],
                [tc('Currículos/proporção'), '34%', 'file-text', 0.165],
              ] as const
            ).map(([label, v, icon, change]) => (
              <div key={label} className="demo-widget-mini">
                <span className="demo-widget-tile">
                  <Icon icon={icon} />
                </span>
                <Stat label={label} value={v} change={change} className="demo-widget-no-border demo-widget-stat-p" />
              </div>
            ))}
          </div>
        </Card>
        <div className="demo-stack">
          <Card color="primary" title={t('pages.widgets.sections.premiumRecruiters')} tools={<Icon icon="chevron-right" />}>
            <div className="demo-widget-premium">
              <strong>9.231</strong>
              <span>
                <Icon icon="arrow-up" />{t('pages.widgets.texts.n23SinceLast')}</span>
            </div>
          </Card>
          <Card>
            <div className="demo-widget-crypto">
              <span className="demo-widget-tile">
                <Icon icon="wallet" />
              </span>
              <div>{rich(t('pages.widgets.texts.bitcoin'))}<span>{BRL.format(58151.02)}</span>
              </div>
              <div className="demo-widget-crypto-var">
                <Badge color="success" appearance="soft" label="↑ 2,14%" />
                <span>+{BRL.format(5745.62)}</span>
              </div>
            </div>
            <div className="demo-widget-crypto-actions">
              <Button label={t('pages.widgets.texts.sell')} severity="secondary" appearance="soft" format="rectangle" block onClick={() => toast.info(t('pages.widgets.texts.sale'), t('pages.widgets.texts.simulation'))} />
              <Button label={t('pages.widgets.texts.buy')} appearance="soft" format="rectangle" block onClick={() => toast.success(t('pages.widgets.texts.purchase'), t('pages.widgets.texts.simulation'))} />
            </div>
          </Card>
        </div>
      </div>

      <div className="demo-widget-two">
        <Card title={t('pages.widgets.sections.teamPerformance')} footer={<Button label={t('pages.widgets.texts.seeEveryonesPerformance')} icon="arrow-right" iconPosition="right" appearance="text" format="rectangle" />}>
          <div className="demo-widget-team">
            <div>
              <Avatar name={tc(PEOPLE[0].name)} photo={photo(0)} size="3.5rem" />
              <strong>{tc(PEOPLE[0].name)}</strong>
              <span>{t('pages.widgets.texts.topSeller')}</span>
            </div>
            <div>
              <span className="demo-widget-tile">
                <Icon icon="shopping-cart" />
              </span>
              <strong>71.234</strong>
              <span>{t('pages.widgets.texts.totalTargets')}</span>
            </div>
            <div>
              <span className="demo-widget-tile">
                <Icon icon="chart-column" />
              </span>
              <strong>66.450</strong>
              <span>{t('pages.widgets.texts.totalSales')}</span>
            </div>
          </div>
        </Card>
        <Card title={t('pages.widgets.sections.salesCategory')}>
          <div className="demo-widget-categories">
            <div>
              <span>{t('pages.widgets.texts.totalSales')}</span>{rich(t('pages.widgets.texts.n55283120k'))}</div>
            <Progress
              height="xl"
              showValue="inside"
              label={t('pages.widgets.texts.salesCategory')}
              segments={[
                { value: 25, color: 'primary', label: t('pages.widgets.texts.electronics') },
                { value: 40, color: 'accent', label: t('pages.widgets.texts.home') },
              ]}
            />
            <div className="demo-widget-legend">
              <span>
                <i className="demo-widget-dot" style={{ background: 'var(--primary)' }} />{t('pages.widgets.texts.electronics2')}</span>
              <span>
                <i className="demo-widget-dot" style={{ background: 'var(--brand)' }} />{t('pages.widgets.texts.home2')}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card title={t('pages.widgets.sections.topSources')} tools={<MoreOptions label={t('pages.widgets.texts.topSources')} />} noBodyPadding>
        <table className="demo-widget-table">
          <thead>
            <tr>
              <th>{t('pages.widgets.texts.browser')}</th>
              <th>{t('pages.widgets.texts.views')}</th>
              <th>{t('pages.widgets.texts.share')}</th>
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
            ).map(([nav, v, wentUp, pct, color]) => (
              <tr key={nav}>
                <td>
                  <span className="demo-widget-nav">
                    <Avatar initials={nav[0]} size="1.75rem" />
                    {nav}
                  </span>
                </td>
                <td>
                  {v.toLocaleString(activeLocale())}{' '}
                  <Icon icon={wentUp ? 'arrow-up' : 'arrow-down'} className={wentUp ? 'demo-widget-up' : 'demo-widget-down'} />
                </td>
                <td className="demo-widget-col-progress">
                  <Progress value={pct} color={color} height="sm" label={`${nav}: ${pct}%`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="demo-widget-two demo-widget-two--wide">
        <Card title={t('pages.widgets.sections.taskList')} tools={<Button label={t('pages.widgets.texts.newTask')} icon="plus" size="small" appearance="soft" format="rectangle" />}>
          <Tabs variant="soft" label={t('pages.widgets.texts.tasks')}>
            <Tab value="ativas" label={t('pages.widgets.texts.active')}>
              <List label={t('pages.widgets.texts.activeTasks')}>
                {TASKS.map(([t, time, whenText, color], i) => (
                  <ListItem
                    key={t}
                    checkbox="box"
                    checked={doneTasks.includes(i)}
                    onCheck={(m) => setDoneTasks((xs) => (m ? [...xs, i] : xs.filter((x) => x !== i)))}
                    end={
                      <>
                        <span>{time}</span>
                        <Badge color={color} appearance="soft" label={whenText} />
                      </>
                    }
                  >
                    {t}
                  </ListItem>
                ))}
              </List>
            </Tab>
            <Tab value="concluidas" label={t('pages.widgets.texts.completed')} pendingCount={doneTasks.length}>
              <List label={t('pages.widgets.texts.completedTasks')}>
                {doneTasks.length ? (
                  doneTasks.map((i) => (
                    <ListItem key={i} icon="circle-check">
                      {TASKS[i][0]}
                    </ListItem>
                  ))
                ) : (
                  <ListItem>{t('pages.widgets.texts.noCompletedTasks')}</ListItem>
                )}
              </List>
            </Tab>
          </Tabs>
        </Card>
        <Card title={t('pages.widgets.sections.recentTransactions')} tools={<MoreOptions label={t('pages.widgets.texts.recentTransactions')} />}>
          <List variant="no-border">
            {(
              [
                [tc('Compras'), tc('Cartão'), -256.99, '12/03/2026', 'shopping-cart'],
                [tc('Bolsa de valores'), tc('Transferência'), 18587, '10/03/2026', 'chart-line'],
                [tc('Mercado'), tc('Cartão'), -256.99, '23/04/2026', 'package'],
                [tc('Livros'), tc('Cartão'), -256.99, '18/03/2026', 'file-text'],
                [tc('Empresa'), tc('Transferência'), 5746, '02/05/2026', 'briefcase'],
              ] as const
            ).map(([t, type, v, data, icon]) => (
              <ListItem
                key={t}
                title={t}
                start={
                  <span className="demo-widget-tile">
                    <Icon icon={icon} />
                  </span>
                }
                end={
                  <span className="demo-widget-transaction">
                    <strong className={v < 0 ? 'demo-widget-down' : 'demo-widget-up'}>{(v < 0 ? '' : '+') + BRL.format(v)}</strong>
                    <span>{data}</span>
                  </span>
                }
              >
                {type}
              </ListItem>
            ))}
          </List>
        </Card>
      </div>

      <div className="demo-widget-three">
        <Card
          title={t('pages.widgets.sections.taskStatus')}
          tools={
            <DropdownMenu
              label={t('pages.widgets.texts.weekly')}
              size="small"
              appearance="soft"
              format="rectangle"
              align="end"
              items={[
                { id: 'week', label: t('pages.widgets.texts.weekly'), active: true },
                { id: 'month', label: t('pages.widgets.texts.monthly') },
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
            ).map(([i, t, pct, color]) => (
              <ListItem key={i} title={tc(PEOPLE[i].name)} start={<Avatar name={tc(PEOPLE[i].name)} photo={photo(i)} size="2rem" />} end={<span className="demo-widget-status">{pct}%</span>}>
                <span className="demo-widget-status-line">
                  {t}
                  <Progress value={pct} color={color} height="xs" label={`${t}: ${pct}%`} />
                </span>
              </ListItem>
            ))}
          </List>
        </Card>
        <Card title={t('pages.widgets.sections.teamMembers')} tools={<Button label={t('pages.widgets.texts.seeAll')} icon="arrow-right" iconPosition="right" size="small" appearance="soft" format="rectangle" />}>
          <List variant="no-border">
            {PEOPLE.map((p, i) => (
              <ListItem
                key={p.name}
                title={tc(p.name)}
                start={<Avatar name={tc(p.name)} photo={photo(i)} size="2rem" />}
                end={
                  <span className="demo-widget-member">
                    <Badge color="success" appearance="soft" icon="map-pin" label={p.city} />
                    <Button icon="message-square" tooltip={t('pages.widgets.texts.message')} aria-label={t('pages.widgets.texts.message2', { name: p.name })} size="small" appearance="soft" severity="accent" format="rectangle" />
                  </span>
                }
              >{t('pages.widgets.texts.hiHowYou')}</ListItem>
            ))}
          </List>
        </Card>
        <Card title={t('pages.widgets.sections.newCandidates')} tools={<Badge color="primary" appearance="soft" label={t('pages.widgets.texts.today')} />}>
          <List variant="no-border">
            {[tc('Desenvolvedor full-stack'), tc('Designer de interface'), tc('Líder de equipe'), tc('Gerente de produto'), tc('Desenvolvedor web')].map((spot, i) => (
              <ListItem key={spot} title={tc(PEOPLE[i].name)} start={<Avatar name={tc(PEOPLE[i].name)} photo={photo(i)} size="2rem" />}>{t('pages.widgets.texts.applied', { spot })}</ListItem>
            ))}
          </List>
        </Card>
      </div>

      <div className="demo-widget-three">
        <Card title={t('pages.widgets.sections.quickTransfer')}>
          <div className="demo-widget-transfer">
            <div className="demo-widget-transfer-people" role="radiogroup" aria-label={t('pages.widgets.texts.send')}>
              {PEOPLE.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  role="radio"
                  aria-checked={dest === i}
                  aria-label={tc(p.name)}
                  className={dest === i ? 'is-current' : undefined}
                  onClick={() => setTarget(i)}
                >
                  <Avatar name={tc(p.name)} photo={photo(i)} size="2.25rem" />
                </button>
              ))}
            </div>
            <TextField label={t('pages.widgets.texts.send2', { name: PEOPLE[dest].name })} value={account} onChange={setAccount} suffix={<Button label={t('pages.widgets.texts.review')} size="small" appearance="text" format="rectangle" />} />
            <CurrencyField label={t('pages.widgets.texts.amount')} value={value} onChange={setValue} />
            <Button
              label={t('pages.widgets.texts.transfer')}
              icon="send"
              format="rectangle"
              block
              onClick={() => toast.success(t('pages.widgets.texts.transferSent'), t('pages.widgets.texts.to', { value: BRL.format(value ?? 0), name: PEOPLE[dest].name }))}
            />
          </div>
        </Card>
        <Card title={t('pages.widgets.sections.recentCandidates')} subtitle={t('pages.widgets.texts.applicationsInterviewsWeek')}>
          <Bars
            labels={['D', 'S', 'T', 'Q', 'Q', 'S', 'S']}
            data={[
              [42, 30],
              [40, 22],
              [56, 30],
              [84, 34],
              [56, 22],
              [44, 30],
              [70, 40],
            ]}
          />
          <div className="demo-widget-legend">
            <span>
              <i className="demo-widget-dot" style={{ background: 'var(--primary)' }} />{t('pages.widgets.texts.applications')}</span>
            <span>
              <i className="demo-widget-dot" style={{ background: 'var(--border-2)' }} />{t('pages.widgets.texts.interviews')}</span>
          </div>
        </Card>
        <Card title={t('pages.widgets.sections.contact')} subtitle={t('pages.widgets.texts.fillFormOurTeam')}>
          <List variant="no-border">
            {(
              [
                ['phone', tc('Telefone'), '(11) 3123-5678', 'primary'],
                ['mail', tc('E-mail'), 'contato@exemplo.com', 'danger'],
                ['clock', tc('Horário'), tc('Seg a sex, 9h às 18h'), 'success'],
                ['map-pin', tc('Endereço'), 'Av. Paulista, 1000 · São Paulo', 'accent'],
              ] as const
            ).map(([icon, title, text, color]) => (
              <ListItem
                key={title}
                title={title}
                start={
                  <span className={`demo-widget-tile demo-widget-tile--${color}`}>
                    <Icon icon={icon} />
                  </span>
                }
              >
                {text}
              </ListItem>
            ))}
          </List>
        </Card>
      </div>
    </div>
  );
}
