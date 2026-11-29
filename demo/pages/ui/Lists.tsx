import { useState } from 'react';
import { Avatar, Badge, PageHeader, Icon, ListItem, List, useToast, type BadgeColor, type ListItemColor } from '../../../src';
import { Block, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const PEOPLE = (t: DemoTranslator['t']): Array<[string, string]> => ([
  [t('pages.lists.texts.aliciaSerra'), '#1f5fe0'],
  [t('pages.lists.texts.samantaMelo'), '#e8590c'],
  [t('pages.lists.texts.julianaPena'), '#15803d'],
  [t('pages.lists.texts.adaoSilva'), '#7c3aed'],
  [t('pages.lists.texts.faridAmaral'), '#0b72aa'],
]);

const COLORS = (t: DemoTranslator['t']): Array<{ color?: ListItemColor; name: string }> => ([
  { name: t('pages.lists.texts.default') },
  { color: 'primary', name: t('pages.lists.texts.primary') },
  { color: 'secondary', name: t('pages.lists.texts.secondary') },
  { color: 'success', name: t('pages.lists.texts.success') },
  { color: 'danger', name: t('pages.lists.texts.danger') },
  { color: 'warning', name: t('pages.lists.texts.warning') },
  { color: 'info', name: 'informativa' },
  { color: 'accent', name: t('pages.lists.texts.accent') },
  { color: 'dark', name: 'escura' },
]);

const PHRASES = (t: DemoTranslator['t']) => ([
  t('pages.lists.texts.orderPickedReadyShip'),
  t('pages.lists.texts.thereManyDeliveryOptions'),
  t('pages.lists.texts.allLabelGeneratorsActive'),
  t('pages.lists.texts.allReportsHaveBeen'),
  t('pages.lists.texts.monthEndClosingDone'),
]);

const TASKS = (t: DemoTranslator['t']) => ([
  t('pages.lists.texts.checkTodaysStock'),
  t('pages.lists.texts.replyMorningsCustomers'),
  t('pages.lists.texts.setYourOwnSales'),
  t('pages.lists.texts.reviewOverdueOrders'),
  t('pages.lists.texts.issuePendingInvoices'),
  t('pages.lists.texts.sendWeeklyReport'),
]);

export function ListsPage() {
  const { t: tx, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const [city, setCity] = useState('sp');
  const [buttonNode, setButton] = useState(0);
  const [checked, setChecked] = useState<number[]>([0, 2, 4]);
  const [plan, setPlan] = useState(2);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.lists.title')} icon="list" breadcrumb />

      <div className="demo-columns-3">
        <Block title={t('pages.lists.sections.basicList')}>
          <List label={t('pages.lists.texts.team')}>
            {PEOPLE(t).map(([name, color]) => (
              <ListItem key={name} start={<Avatar name={name} photo={portrait(color, name[0])} size="1.75rem" />}>
                {name}
              </ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.activeItem')}>
          <List label={t('pages.lists.texts.sections')}>
            {[
              ['house', tc('Início')],
              ['bell', tc('Notificações')],
              ['send', tc('Mensagens enviadas')],
              ['user-plus', tc('Novas solicitações')],
              ['trash-2', tc('Mensagens excluídas')],
            ].map(([icon, label], i) => (
              <ListItem key={label} active={i === 0} start={
                  <span className="demo-list-box">
                    <Icon icon={icon} />
                  </span>
                }>
                {label}
              </ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.disabledItem')}>
          <List>
            <ListItem disabled>{t('pages.lists.texts.itemDisabledPurpose')}</ListItem>
            {PHRASES(t).map((f) => (
              <ListItem key={f}>{f}</ListItem>
            ))}
          </List>
        </Block>

        <Block title={t('pages.lists.sections.noBorder')} description={t('pages.lists.texts.flushContainerUseInside')}>
          <List variant="no-border" label={t('pages.lists.texts.contacts')}>
            {[
              ['mail', 'Ana Trindade', '(11) 91023-8453'],
              ['phone', 'Alexandre Russo', '(21) 97546-1234'],
              ['message-square', 'Karen Souza', '(31) 99944-5663'],
              ['users', 'Melissa Brito', '(41) 91023-3432'],
              ['camera', 'Camila Rios', '(51) 96342-1100'],
            ].map(([icon, name, tel]) => (
              <ListItem key={name} icon={icon} end={tel}>
                <strong>{name}</strong>
              </ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.links')} description={t('pages.lists.texts.eachItemLinkActive')}>
          <List label={t('pages.lists.texts.cities')}>
            {[
              ['sp', 'São Paulo'],
              ['rj', 'Rio de Janeiro'],
              ['bh', 'Belo Horizonte'],
              ['ctba', 'Curitiba'],
              ['poa', 'Porto Alegre'],
            ].map(([id, name]) => (
              <ListItem
                key={id}
                href="#/ui/lists"
                active={city === id}
                disabled={id === 'poa'}
                start={<Avatar initials={name[0]} size="1.75rem" />}
                onClick={(e) => {
                  e.preventDefault();
                  setCity(id);
                }}
              >
                {name}
              </ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.buttons')} description={t('pages.lists.texts.clickableItemsDontNavigate')}>
          <List>
            {PHRASES(t).map((f, i) => (
              <ListItem key={f} active={buttonNode === i} disabled={i === PHRASES(t).length - 1} onClick={() => setButton(i)}>
                {f}
              </ListItem>
            ))}
          </List>
        </Block>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.lists.sections.colors')}>
          <List>
            {COLORS(t).map((c) => (
              <ListItem key={c.name} color={c.color}>{t('pages.lists.texts.simpleItemColor', { name: c.name })}</ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.colorsHover')} description={t('pages.lists.texts.linksButtonsHoverStrengthens')}>
          <List>
            {COLORS(t).map((c) => (
              <ListItem key={c.name} color={c.color} onClick={() => toast.info(t('pages.lists.texts.item'), tc(c.name))}>{t('pages.lists.texts.clickableItemColor', { name: c.name })}</ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.solidColors')}>
          <List>
            {COLORS(t).map((c) => (
              <ListItem key={c.name} color={c.color} solid>{t('pages.lists.texts.solidItemColor', { name: c.name })}</ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.customContent')} description={t('pages.lists.texts.titleTextInformationRight')}>
          <List>
            {[
              [tc('Como os editores de página usam texto de exemplo?'), tc('há 3 dias'), tc('Existem muitas variações de passagens disponíveis, mas a maioria sofreu alterações.')],
              [tc('Quem foi o professor que achou a origem?'), tc('há 4 h'), tc('Ao contrário da crença popular, o texto de exemplo não é aleatório.')],
              [tc('Ele usa um dicionário com mais de 200 palavras?'), tc('há 15 h'), tc('O texto de exemplo é o padrão da indústria desde o século XVI.')],
              [tc('Por que usamos texto de exemplo?'), tc('há 2 dias'), tc('Um leitor se distrai com o conteúdo legível ao olhar o layout.')],
            ].map(([title, time, text], i) => (
              <ListItem key={title} title={title} end={time} active={i === 0} href="#/ui/lists" onClick={(e) => e.preventDefault()}>
                {text}
              </ListItem>
            ))}
          </List>
        </Block>
      </div>

      <div className="demo-columns-3">
        <Block title={t('pages.lists.sections.subheadings')} description={t('pages.lists.texts.numberedTitleDescriptionBadge')}>
          <List numbered>
            {(
              [
                [tc('O que aconteceu?'), tc('Especialistas sugerem que pode existir.'), tc('32 visitas'), 'primary'],
                [tc('Foi incrível!'), tc('A ideia envolvia pegar o vermelho.'), tc('52 visitas'), 'info'],
                [tc('Notícia é uma grande arma.'), tc('Notícias influenciam de muitas formas.'), tc('1.204 visitas'), 'success'],
                [tc('Uma pessoa feliz'), tc('Bem-estar começa com bons hábitos.'), tc('24 visitas'), 'danger'],
              ] as Array<[string, string, string, BadgeColor]>
            ).map(([title, desc, visits, color]) => (
              <ListItem key={title} title={title} end={<Badge color={color} appearance="soft" label={visits} />}>
                {desc}
              </ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.numberedList')}>
          <List numbered>
            {PHRASES(t).concat(tc('Escrito em 45 a.C., um tratado sobre a teoria.')).map((f) => (
              <ListItem key={f}>{f}</ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.checkboxes')}>
          <List label={t('pages.lists.texts.tasks')}>
            {TASKS(t).map((t, i) => (
              <ListItem
                key={t}
                checkbox="box"
                checked={checked.includes(i)}
                disabled={i === TASKS(tx).length - 1}
                onCheck={(m) => setChecked((xs) => (m ? [...xs, i] : xs.filter((x) => x !== i)))}
              >
                {t}
              </ListItem>
            ))}
          </List>
          <code className="demo-util-result">marcadas: {JSON.stringify([...checked].sort())}</code>
        </Block>

        <Block title={t('pages.lists.sections.radios')}>
          <List label={t('pages.lists.texts.plan')}>
            {TASKS(t).map((t, i) => (
              <ListItem key={t} checkbox="radio" name="demo-list-radio" checked={plan === i} disabled={i === TASKS(tx).length - 1} onCheck={() => setPlan(i)}>
                {t}
              </ListItem>
            ))}
          </List>
        </Block>
        <Block title={t('pages.lists.sections.badges')}>
          <List>
            <ListItem end={<Badge color="primary" label={t('pages.lists.texts.available')} />}>{t('pages.lists.texts.grocery')}</ListItem>
            <ListItem end={<Badge color="accent" label={t('pages.lists.texts.buy')} />}>{t('pages.lists.texts.furniture')}</ListItem>
            <ListItem end={<Badge color="danger" format="pill" label="32" />}>{t('pages.lists.texts.beauty')}</ListItem>
            <ListItem end={<Badge color="success" appearance="soft" label={t('pages.lists.texts.new')} />}>{t('pages.lists.texts.books')}</ListItem>
            <ListItem end={<Badge color="info" appearance="outline" label={t('pages.lists.texts.trending')} />}>{t('pages.lists.texts.sports')}</ListItem>
            <ListItem end={<Badge color="warning" format="pill" label="5" />}>{t('pages.lists.texts.toys')}</ListItem>
          </List>
        </Block>
        <Block title={t('pages.lists.sections.horizontal')} description={t('pages.lists.texts.alwaysOnlyCertainScreen')}>
          <div className="demo-stack-p">
            <List horizontal>
              <ListItem>{t('pages.lists.texts.item2')}</ListItem>
              <ListItem>{t('pages.lists.texts.second')}</ListItem>
              <ListItem>{t('pages.lists.texts.third')}</ListItem>
            </List>
            {(['sm', 'md', 'lg', 'xl'] as const).map((bp) => (
              <List key={bp} horizontal={bp}>
                <ListItem>{t('pages.lists.texts.item2')}</ListItem>
                <ListItem>{t('pages.lists.texts.second')}</ListItem>
                <ListItem>{bp}</ListItem>
              </List>
            ))}
          </div>
        </Block>
      </div>
    </div>
  );
}
