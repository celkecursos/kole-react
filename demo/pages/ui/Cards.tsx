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
import { scene, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const IMG = {
  mar: scene('#1f5fe0', '#0b1a36'),
  afternoon: scene('#f7931e', '#7a2e0e', '#fff3c4'),
  field: scene('#4fb3e8', '#15803d'),
  night: scene('#0b1a36', '#1f2a44', '#e8eef8'),
  pink: scene('#e879a6', '#5b2140'),
  desert: scene('#f2c86b', '#a85d1e', '#fff8e1'),
};

function Image({ src, height = '10rem' }: { src: string; height?: string }) {
  return <img src={src} alt="" style={{ height }} />;
}

const LOREM = 'Acompanhe pedidos, pagamentos e entregas num só lugar, com os números reais da operação.';

/** Page section title (outside a card), as in Velvet. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="demo-section-cards">
      <h2 className="demo-section-title">{title}</h2>
      {children}
    </section>
  );
}

const PEOPLE = (t: DemoTranslator['t']) => ([
  [t('pages.cards.texts.anaPereira2'), '#1f5fe0', t('pages.cards.texts.endsToday')],
  [t('pages.cards.texts.brunoLima'), '#f7931e', t('pages.cards.texts.done2DaysAgo')],
  [t('pages.cards.texts.carlaDias'), '#15803d', t('pages.cards.texts.doneToday')],
  [t('pages.cards.texts.danielMoreira'), '#0b72aa', t('pages.cards.texts.pending4Days')],
  [t('pages.cards.texts.eduardaMartins'), '#b45309', t('pages.cards.texts.vacationUntilFriday')],
  [t('pages.cards.texts.fabioAndrade'), '#b42318', t('pages.cards.texts.doneTomorrow')],
  [t('pages.cards.texts.gabrielaRocha'), '#55627a', t('pages.cards.texts.ends24th')],
  [t('pages.cards.texts.henriqueAlves'), '#0e1726', t('pages.cards.texts.done24th')],
] as const);
const CARD_COLORS: CardColor[] = ['primary', 'accent', 'warning', 'info', 'success', 'danger', 'neutral', 'neutral'];

interface Vehicle {
  id: number;
  plate: string;
  uf: string;
  template: string;
  color: string;
  year: number;
  status: 'Regular' | 'Licenciamento vencido' | 'Em manutenção';
  owner: string;
}

const VEHICLES: Vehicle[] = ([
  { id: 1, plate: 'QBX-7H42', uf: 'PR', template: 'Fiat Strada', color: 'Branca', year: 2022, status: 'Regular', owner: 'Ana Pereira' },
  { id: 2, plate: 'NJU-4021', uf: 'PR', template: 'Toyota Hilux', color: 'Prata', year: 2018, status: 'Licenciamento vencido', owner: 'Bruno Lima' },
  { id: 3, plate: 'RTA-2B19', uf: 'GO', template: 'VW Gol', color: 'Vermelha', year: 2020, status: 'Em manutenção', owner: 'Carla Dias' },
  { id: 4, plate: 'QCD-9E07', uf: 'PR', template: 'Honda CG 160', color: 'Preta', year: 2023, status: 'Regular', owner: 'Daniel Moreira' },
  { id: 5, plate: 'OAK-3311', uf: 'MS', template: 'Chevrolet Onix', color: 'Cinza', year: 2019, status: 'Regular', owner: 'Eduarda Martins' },
  { id: 6, plate: 'QBZ-1F88', uf: 'PR', template: 'Renault Duster', color: 'Azul', year: 2021, status: 'Licenciamento vencido', owner: 'Fábio Andrade' },
]);

/** The status is the key (severity, filters); the displayed text comes from the dictionary. */
const statusLabel = (t: DemoTranslator['t'], s: Vehicle['status']) =>
  ({ Regular: t('pages.cards.texts.upDate'), 'Licenciamento vencido': t('pages.cards.texts.registrationExpired'), 'Em manutenção': t('pages.cards.texts.underMaintenance') })[s];

const VEHICLE_SEV = { Regular: 'success', 'Licenciamento vencido': 'danger', 'Em manutenção': 'warning' } as const;

export function CardsPage() {
  const { t: tx, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const [listState, setListState] = useState('normal');
  const [tab, setTab] = useState<string | null>('ativo');

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.cards.title')} icon="layers" breadcrumb />

      <div className="demo-cards-4">
        <Card media={<Image src={IMG.mar} />} footer={<span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
          <div className="demo-card-title">{t('pages.cards.texts.cardTitle')}</div>
          <p className="demo-cards-text">{tc(LOREM)}</p>
          <Button label={t('pages.cards.texts.seeMore')} format="rectangle" />
        </Card>
        <div className="demo-stack">
          <Card title={t('pages.cards.sections.featured')}>
            <div className="demo-card-title">{t('pages.cards.texts.specialTitleTreatment')}</div>
            <p className="demo-cards-text">{tc(LOREM)}</p>
            <Button label={t('pages.cards.texts.seeMore')} format="rectangle" />
          </Card>
          <Card
            footer={
              <div className="demo-line">
                <a className="demo-cards-link" href="#/orders">{t('pages.cards.texts.buyNow')}</a>
                <a className="demo-cards-link" href="#/ui/cards">{t('pages.cards.texts.reviews')}</a>
              </div>
            }
          >
            <div className="demo-card-title" style={{ marginBottom: 0 }}>{t('pages.cards.texts.cardTitle')}</div>
            <div className="demo-cards-muted" style={{ marginBottom: '0.5rem' }}>{t('pages.cards.texts.cardSubtitle')}</div>
            <p className="demo-cards-text">{tc(LOREM)}</p>
          </Card>
        </div>
        <div className="demo-stack">
          <Card media={<Image src={IMG.pink} />}>
            <p className="demo-cards-text">{t('pages.cards.texts.shortSampleTextMake')}</p>
          </Card>
          <div className="demo-section-title">{t('pages.cards.texts.bodyOnly')}</div>
          <Card>
            <p className="demo-cards-text">{t('pages.cards.texts.cardOnlyBodyNo')}</p>
          </Card>
        </div>
        <Card
          media={<Image src={IMG.afternoon} />}
          noBodyPadding
          footer={
            <div className="demo-line">
              <a className="demo-cards-link" href="#/ui/cards">{t('pages.cards.texts.cardLink')}</a>
              <a className="demo-cards-link demo-cards-link--accent" href="#/ui/cards">{t('pages.cards.texts.anotherLink')}</a>
            </div>
          }
        >
          <div className="demo-cards-pad">
            <div className="demo-card-title">{t('pages.cards.texts.cardTitle')}</div>
            <p className="demo-cards-text">{t('pages.cards.texts.sampleTextBeforeList')}</p>
          </div>
          <ul className="demo-cards-list">
            <li>{t('pages.cards.texts.item')}</li>
            <li>{t('pages.cards.texts.secondItem')}</li>
          </ul>
        </Card>
      </div>

      <div className="demo-cards-alignment">
        <Section title={t('pages.cards.sections.textAlignment')}>
          <div className="demo-cards-3">
            {(['left', 'center', 'right'] as const).map((a, i) => (
              <Card key={a} align={a}>
                <div className="demo-cards-avatar" style={{ justifyContent: a === 'center' ? 'center' : a === 'right' ? 'flex-end' : 'flex-start' }}>
                  <Avatar name={PEOPLE(t)[i][0]} photo={portrait(PEOPLE(t)[i][1], PEOPLE(t)[i][0][0])} format="square" size="2rem" />
                </div>
                <div className="demo-card-title">{[tc('De onde vem'), tc('Por que usar?'), tc('O que tem de especial?')][i]}</div>
                <p className="demo-cards-text">{tc(LOREM)}</p>
                <Button label={t('pages.cards.texts.open')} format="rectangle" />
              </Card>
            ))}
          </div>
        </Section>
        <Section title={t('pages.cards.sections.coloredBorder')}>
          <Card border="success" title={t('pages.cards.sections.header')} footer={<span className="demo-cards-muted">{t('pages.cards.texts.footer')}</span>}>
            <div className="demo-card-title" style={{ color: 'var(--success-fg)' }}>{t('pages.cards.texts.lookingResults')}</div>
            <p className="demo-cards-text" style={{ color: 'var(--success-fg)' }}>
              {tc(LOREM)}
            </p>
          </Card>
        </Section>
      </div>

      <div className="demo-columns">
        <div className="demo-stack">
          <Section title={t('pages.cards.sections.quote')}>
            <Card align="center">
              <blockquote className="demo-cards-quote">
                <p>{t('pages.cards.texts.greatestGloryLivingLies')}</p>
                <footer>{t('pages.cards.texts.someoneFamous')}<cite>{t('pages.cards.texts.sourceText')}</cite></footer>
              </blockquote>
            </Card>
          </Section>
          <Section title={t('pages.cards.sections.listGroup')}>
            <div className="demo-cards-3">
              <Card noBodyPadding>
                <ul className="demo-cards-list">
                  <li>{t('pages.cards.texts.item')}</li>
                  <li>{t('pages.cards.texts.secondItem')}</li>
                  <li>{t('pages.cards.texts.thirdItem')}</li>
                  <li>{t('pages.cards.texts.fourthItem')}</li>
                </ul>
              </Card>
              <Card title={t('pages.cards.sections.featured')} noBodyPadding>
                <ul className="demo-cards-list">
                  <li>{t('pages.cards.texts.item')}</li>
                  <li>{t('pages.cards.texts.secondItem')}</li>
                  <li>{t('pages.cards.texts.thirdItem')}</li>
                </ul>
              </Card>
              <Card noBodyPadding footer={<span className="demo-cards-muted">{t('pages.cards.texts.cardFooter')}</span>}>
                <ul className="demo-cards-list">
                  <li>{t('pages.cards.texts.item')}</li>
                  <li>{t('pages.cards.texts.secondItem')}</li>
                  <li>{t('pages.cards.texts.thirdItem')}</li>
                </ul>
              </Card>
            </div>
          </Section>
        </div>
        <Section title={t('pages.cards.sections.productGrid')}>
          <div className="demo-cards-3">
            {(
              [
                [tc('Produto A'), IMG.night, 'primary'],
                [tc('Produto B'), IMG.desert, 'accent'],
                [tc('Produto C'), IMG.field, 'secondary'],
              ] as const
            ).map(([name, img, color]) => (
              <Card key={name}>
                <div className="demo-cards-thumb">
                  <img src={img} alt="" />
                </div>
                <div className="demo-card-title">{name}</div>
                <p className="demo-cards-text">{t('pages.cards.texts.supportingTextBelowIntroduction')}</p>
                <Button label={t('pages.cards.texts.buy')} severity={color} format="rectangle" onClick={() => toast.success(t('pages.cards.texts.cart', { name }))} />
              </Card>
            ))}
          </div>
        </Section>
      </div>

      <Section title={t('pages.cards.sections.headerFooter2')}>
        <div className="demo-cards-4">
          <Card
            title={
              <span className="demo-cards-person">
                <Avatar name="Ana Pereira" photo={portrait('#1f5fe0', 'A')} size="2.25rem" />
                <span>
                  Ana Pereira
                  <span className="demo-cards-muted">{tc('Gerente comercial')}</span>
                </span>
              </span>
            }
            tools={<Button icon="ellipsis-vertical" severity="secondary" appearance="soft" size="small" format="rectangle" tooltip={t('pages.cards.texts.more')} aria-label={t('pages.cards.texts.moreOptions')} />}
            footer={
              <div className="demo-line" style={{ justifyContent: 'space-between' }}>
                <span className="demo-cards-muted">{t('pages.cards.texts.nov282026')}</span>
                <span style={{ color: 'var(--success-fg)', fontWeight: 700, fontSize: 'var(--fs-caption)' }}>{t('pages.cards.texts.salesManager')}</span>
              </div>
            }
          >
            <p className="demo-cards-text">{tc(LOREM)}</p>
          </Card>
          <Card
            footer={
              <span className="demo-cards-person">
                <Avatar name="Bruno Lima" photo={portrait('#f7931e', 'B')} size="1.75rem" />{t('pages.cards.texts.brunoLima')}</span>
            }
          >
            <div className="demo-cards-stars" aria-label={t('pages.cards.texts.n45Stars')}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Icon key={n} icon="star" className={n <= 4 ? 'is-on' : undefined} />
              ))}
            </div>
            <div className="demo-cards-muted">{t('pages.cards.texts.n1YearAgo')}</div>
            <div className="demo-card-title" style={{ marginTop: '0.5rem' }}>{t('pages.cards.texts.veryGood')}</div>
            <p className="demo-cards-text">{t('pages.cards.texts.fastDeliveryOrderArrived')}</p>
          </Card>
          <Card align="center" actions={<Button icon="heart" severity="danger" appearance="text" size="small" tooltip={t('pages.cards.texts.addFavorites')} aria-label={t('pages.cards.texts.addFavorites')} />}>
            <div className="demo-cards-avatar" style={{ justifyContent: 'center' }}>
              <Avatar name="Carla Dias" photo={portrait('#15803d', 'C')} size="3.5rem" />
            </div>
            <div className="demo-card-title" style={{ marginBottom: 0 }}>{t('pages.cards.texts.carlaDias')}</div>
            <div className="demo-cards-muted">{t('pages.cards.texts.salesperson')}</div>
            <div className="demo-line" style={{ justifyContent: 'center', marginTop: '0.75rem' }}>
              <Button icon="mail" severity="primary" format="rectangle" size="small" tooltip={t('pages.cards.texts.email')} aria-label={t('pages.cards.texts.email')} />
              <Button icon="phone" severity="info" format="rectangle" size="small" tooltip={t('pages.cards.texts.phone')} aria-label={t('pages.cards.texts.phone')} />
              <Button icon="message-square" severity="accent" format="rectangle" size="small" tooltip={t('pages.cards.texts.message')} aria-label={t('pages.cards.texts.message')} />
            </div>
          </Card>
          <Card border="primary" footer={<span className="demo-cards-muted">{t('pages.cards.texts.updatedToday')}</span>}>
            <span className="demo-cards-icon-large">
              <Icon icon="calculator" />
            </span>
            <div className="demo-card-title" style={{ fontSize: 'var(--fs-title)' }}>{t('pages.cards.texts.calculations')}</div>
            <p className="demo-cards-text">{t('pages.cards.texts.totalsDiscountsShippingCalculated')}</p>
          </Card>
        </div>
      </Section>

      <div className="demo-cards-5">
        {(
          [
            [tc('Montanhas'), IMG.pink, tc('Novo'), 'primary'],
            [tc('Morros'), IMG.afternoon, tc('Promoção'), 'accent'],
            [tc('Natureza'), IMG.field, tc('Oferta'), 'neutral'],
          ] as const
        ).map(([name, img, badge, color]) => (
          <Card key={name}>
            <div className="demo-cards-thumb">
              <img src={img} alt="" />
            </div>
            <div className="demo-line" style={{ justifyContent: 'space-between', margin: '0.625rem 0 0.25rem' }}>
              <span className="demo-card-title" style={{ margin: 0 }}>
                {name}
              </span>
              <Badge color={color} appearance={color === 'neutral' ? 'soft' : 'solid'} format="pill" label={badge} />
            </div>
            <p className="demo-cards-text">{t('pages.cards.texts.supportingTextIntroduction')}</p>
          </Card>
        ))}
        <Card title={t('pages.cards.sections.featured')} align="center" footer={<span className="demo-cards-muted">11:32</span>}>
          <div className="demo-card-title">{t('pages.cards.texts.breakingNews')}</div>
          <p className="demo-cards-text">{t('pages.cards.texts.supportingTextIntroductionContent')}</p>
          <div className="demo-line" style={{ justifyContent: 'center' }}>
            <Button label={t('pages.cards.texts.seeMore')} format="rectangle" />
            <Button label={t('pages.cards.texts.close')} severity="accent" appearance="outline" format="rectangle" />
          </div>
        </Card>
        <Card noBodyPadding>
          <div className="demo-cards-profile">
            <Avatar name="Daniel Moreira" photo={portrait('#0b72aa', 'D')} size="3rem" />
            <dl className="demo-cards-numbers">
              <div>
                <dt>{t('pages.cards.texts.orders')}</dt>
                <dd>25</dd>
              </div>
              <div>
                <dt>{t('pages.cards.texts.customers')}</dt>
                <dd>1.253</dd>
              </div>
              <div>
                <dt>{t('pages.cards.texts.targets')}</dt>
                <dd>367</dd>
              </div>
            </dl>
          </div>
          <div className="demo-cards-pad">
            <div className="demo-card-title" style={{ marginBottom: 0 }}>{t('pages.cards.texts.danielMoreira')}</div>
            <div className="demo-cards-muted">{t('pages.cards.texts.salesAnalyst')}</div>
            <div className="demo-card-title" style={{ margin: '0.75rem 0 0.25rem', fontSize: 'var(--fs-body)' }}>{t('pages.cards.texts.about')}</div>
            <p className="demo-cards-text">{t('pages.cards.texts.hasServedCustomersSouth')}</p>
          </div>
        </Card>
      </div>

      <div className="demo-cards-3">
        <Card title={t('pages.cards.sections.cardCollapse')} collapsible footer={<Button label={t('pages.cards.texts.seeMore')} format="rectangle" />}>
          <div className="demo-card-title">{t('pages.cards.texts.collapsibleCard')}</div>
          <p className="demo-cards-text">{tc(LOREM)}</p>
        </Card>
        <Card title={t('pages.cards.sections.cardClose')} dismissible onClose={() => toast.info(t('pages.cards.texts.cardClosed'))} footer={<Button label={t('pages.cards.texts.seeMore')} format="rectangle" />}>
          <div className="demo-card-title">{t('pages.cards.texts.closableCard')}</div>
          <p className="demo-cards-text">{tc(LOREM)}</p>
        </Card>
        <Card title={t('pages.cards.sections.cardFullScreen')} fullScreen footer={<Button label={t('pages.cards.texts.seeMore')} format="rectangle" />}>
          <div className="demo-card-title">{t('pages.cards.texts.fullScreenCard')}</div>
          <p className="demo-cards-text">{t('pages.cards.texts.pressEscGoBack', { LOREM })}</p>
        </Card>
      </div>

      <Section title={t('pages.cards.sections.imagePosition')}>
        <div className="demo-cards-3">
          <Card media={<Image src={IMG.desert} height="12rem" />} footer={<span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
            <div className="demo-card-title">{t('pages.cards.texts.imageTop')}</div>
            <p className="demo-cards-text">{tc(LOREM)}</p>
          </Card>
          <Card media={<Image src={IMG.field} height="12rem" />} mediaPosition="base">
            <div className="demo-card-title">{t('pages.cards.texts.imageBottom')}</div>
            <p className="demo-cards-text">{tc(LOREM)}</p>
            <span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>
          </Card>
          <Card title={t('pages.cards.sections.header2')} media={<Image src={IMG.mar} height="12rem" />} mediaPosition="base" footer={<span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
            <p className="demo-cards-text">{tc(LOREM)}</p>
          </Card>
        </div>
      </Section>

      <Section title={t('pages.cards.sections.textOverImage')}>
        <div className="demo-cards-3">
          <Card media={<img src={IMG.mar} alt="" />} mediaPosition="background" title={t('pages.cards.sections.overlaidImagesLookGreat')}>
            <p className="demo-cards-text">{tc(LOREM)}</p>
            <span className="demo-cards-muted-light">{t('pages.cards.texts.updated3MinutesAgo')}</span>
          </Card>
          <Card media={<img src={IMG.field} alt="" />} mediaPosition="background" footer={<span className="demo-cards-muted-light">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
            <div className="demo-card-title">{t('pages.cards.texts.overlaidImagesLookGreat')}</div>
            <p className="demo-cards-text">{tc(LOREM)}</p>
          </Card>
          <Card media={<img src={IMG.night} alt="" />} mediaPosition="background" title={t('pages.cards.sections.headerFooter')} footer={<span className="demo-cards-muted-light">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
            <p className="demo-cards-text">{tc(LOREM)}</p>
          </Card>
        </div>
      </Section>

      <div className="demo-columns">
        <Section title={t('pages.cards.sections.widths')}>
          <div className="demo-line" style={{ alignItems: 'stretch' }}>
            <Card title={t('pages.cards.sections.n75Width')} style={{ width: '38%' }} footer={<Button label={t('pages.cards.texts.button')} block format="rectangle" />}>
              <p className="demo-cards-text">{t('pages.cards.texts.widthSetAppsStyle')}</p>
            </Card>
            <Card title={t('pages.cards.sections.n50Width')} style={{ width: '26%' }} footer={<Button label={t('pages.cards.texts.button')} format="rectangle" />}>
              <p className="demo-cards-text">{t('pages.cards.texts.narrower')}</p>
            </Card>
          </div>
        </Section>
        <Section title={t('pages.cards.sections.navigation')}>
          <div className="demo-cards-2">
            {(['secondary', 'primary'] as const).map((color) => (
              <Card
                key={color}
                align="center"
                title={
                  <ToggleGroup
                    label={tc("Abas do card")}
                    severity={color}
                    appearance="text"
                    size="small"
                    format="rectangle"
                    options={[
                      { value: 'ativo', label: tc('Ativo') },
                      { value: 'link', label: tc('Link') },
                      { value: 'off', label: tc('Desativado'), disabled: true },
                    ]}
                    value={tab}
                    onChange={setTab}
                  />
                }
              >
                <div className="demo-card-title">{t('pages.cards.texts.specialTitleTreatment')}</div>
                <p className="demo-cards-text">{t('pages.cards.texts.supportingTextIntroduction')}</p>
                <Button label={t('pages.cards.texts.open')} format="rectangle" />
              </Card>
            ))}
          </div>
        </Section>
      </div>

      <Section title={t('pages.cards.sections.horizontalCards2')}>
        <div className="demo-cards-3">
          <Card media={<img src={IMG.afternoon} alt="" />} mediaPosition="left" title={t('pages.cards.sections.horizontalCards')} footer={<span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
            <div className="demo-card-title">{t('pages.cards.texts.horizontalCardsGreat')}</div>
            <p className="demo-cards-text">{t('pages.cards.texts.widerCardSupportingText')}</p>
          </Card>
          <Card media={<img src={IMG.mar} alt="" />} mediaPosition="right" title={t('pages.cards.sections.horizontalCards')} footer={<span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
            <div className="demo-card-title">{t('pages.cards.texts.horizontalCardsGreat')}</div>
            <p className="demo-cards-text">{t('pages.cards.texts.widerCardSlightlyLonger')}</p>
          </Card>
          <Card media={<img src={IMG.desert} alt="" />} mediaPosition="right" footer={<span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
            <div className="demo-card-title" style={{ marginBottom: 0 }}>{t('pages.cards.texts.horizontalCards')}</div>
            <div className="demo-cards-muted" style={{ marginBottom: '0.5rem' }}>{t('pages.cards.texts.great')}</div>
            <p className="demo-cards-text">{t('pages.cards.texts.widerCardSupportingText')}</p>
          </Card>
        </div>
      </Section>

      <Section title={t('pages.cards.sections.cardGroupFooter')}>
        <CardGroup>
          {(
            [
              [tc('Comida boa é uma bênção!'), IMG.pink],
              [tc('O escritório é o melhor lugar para aprender?'), IMG.desert],
              [tc('Escrever é uma arte.'), IMG.night],
            ] as const
          ).map(([t, img]) => (
            <Card key={t} media={<Image src={img} height="11rem" />} footer={<span className="demo-cards-muted">{tx('pages.cards.texts.updated3MinutesAgo')}</span>}>
              <div className="demo-card-title">{t}</div>
              <p className="demo-cards-text">{tc(LOREM)}</p>
            </Card>
          ))}
        </CardGroup>
      </Section>

      <Section title={t('pages.cards.sections.coloredBackground')}>
        <div className="demo-cards-4">
          {PEOPLE(t).map(([name, avatarColor, status], i) => (
            <Card key={name} color={CARD_COLORS[i]} style={i === 6 ? { background: 'var(--surf-3)', borderColor: 'var(--surf-3)', color: 'var(--ink)' } : undefined}>
              <div className="demo-cards-person">
                <Avatar name={name} photo={portrait(avatarColor, name[0])} size="2.25rem" />
                <span style={{ flex: 1 }}>
                  <strong>{name}</strong>
                  <span className="demo-cards-muted-inherit">{status}</span>
                </span>
                <Icon icon="ellipsis-vertical" />
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={t('pages.cards.sections.coloredBorder')}>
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
          ).map(([title, tags, color], i) => (
            <Card key={title} border={i === 6 ? undefined : color}>
              <div className="demo-line" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="demo-card-title">{title}</span>
                <span style={{ color: i === 6 ? 'var(--t3)' : 'var(--tone-fg)' }} data-color={color}>
                  <Icon icon="circle-plus" />
                </span>
              </div>
              <div className="demo-line" style={{ gap: '0.25rem' }}>
                {tags.map((t, j) => (
                  <Badge key={t} color={(['primary', 'accent', 'info'] as const)[j % 3]} appearance="soft" format="pill" label={t} />
                ))}
              </div>
              <div className="demo-cards-avatars">
                {PEOPLE(t).slice(i % 3, (i % 3) + 3).map(([n, c]) => (
                  <Avatar key={n} name={n} photo={portrait(c, n[0])} size="1.75rem" />
                ))}
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={t('pages.cards.sections.cardGrid')}>
        <div className="demo-cards-4">
          {(
            [
              [tc('Morfologia de uma fruta típica.'), IMG.afternoon],
              [tc('Pesquisa melhora a agilidade!'), IMG.desert],
              [tc('Áreas tropicais são adequadas'), IMG.field],
              [tc('São frutas da estação?'), IMG.pink],
            ] as const
          ).map(([t, img]) => (
            <Card key={t} media={<Image src={img} height="9rem" />}>
              <div className="demo-card-title">{t}</div>
              <p className="demo-cards-text">{tc(LOREM)}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={t('pages.cards.sections.cardLink')}>
        <div className="demo-cards-link-grid">
          <Card media={<Image src={IMG.pink} height="10rem" />} onClick={() => toast.info(t('pages.cards.texts.openForestsGreat'))}>
            <div className="demo-card-title" style={{ margin: 0 }}>{t('pages.cards.texts.forestsGreat')}</div>
          </Card>
          <div className="demo-stack">
            <Card color="primary" align="center" onClick={() => toast.info(t('pages.cards.texts.openQuote'))}>
              <blockquote className="demo-cards-quote" style={{ color: 'inherit' }}>
                <p>{t('pages.cards.texts.bestMostBeautifulThings')}</p>
                <footer style={{ color: 'inherit', opacity: 0.85 }}>{t('pages.cards.texts.helenKeller')}</footer>
              </blockquote>
            </Card>
            <div className="demo-cards-2">
              <div className="demo-stack">
                <Card onClick={() => toast.info(t('pages.cards.texts.openAnaPereira'))}>
                  <div className="demo-cards-person">
                    <Avatar name="Ana Pereira" photo={portrait('#1f5fe0', 'A')} format="square" size="2.25rem" />
                    <span>{rich(t('pages.cards.texts.anaPereira'))}<span className="demo-cards-muted">{t('pages.cards.texts.salesManager')}</span>
                    </span>
                  </div>
                </Card>
                <Card border="info" onClick={() => toast.info(t('pages.cards.texts.openBrunoLima'))}>
                  <div className="demo-cards-person">
                    <Avatar name="Bruno Lima" photo={portrait('#f7931e', 'B')} format="square" size="3rem" />
                    <span>
                      <strong style={{ color: 'var(--info-fg)' }}>{t('pages.cards.texts.brunoLima')}</strong>
                      <span className="demo-cards-muted">{t('pages.cards.texts.salesDepartment')}</span>
                    </span>
                  </div>
                </Card>
              </div>
              <Card media={<img src={IMG.afternoon} alt="" />} mediaPosition="right" onClick={() => toast.info(t('pages.cards.texts.openFoxPretty'))} footer={<span className="demo-cards-muted">{t('pages.cards.texts.updated3MinutesAgo')}</span>}>
                <div className="demo-card-title">{t('pages.cards.texts.foxPretty')}</div>
                <p className="demo-cards-text">{t('pages.cards.texts.wildAnimalKnownHunting')}</p>
              </Card>
            </div>
          </div>
          <Card media={<Image src={IMG.mar} height="8rem" />} onClick={() => toast.info(t('pages.cards.texts.openTropicalAreas'))}>
            <div className="demo-card-title">{t('pages.cards.texts.tropicalAreasSuitable')}</div>
            <p className="demo-cards-text">{tc(LOREM)}</p>
          </Card>
        </div>
      </Section>

      <Section title={t('pages.cards.sections.recordCard')}>
        <div className="demo-cards-4">
          <Card
            onClick={() => toast.info(t('pages.cards.texts.cardClicked'))}
            actions={
              <>
                <RowAction icon="pencil" label={t('pages.cards.texts.edit')} severity="accent" />
                <RowAction icon="trash-2" label={t('pages.cards.texts.delete')} severity="danger" />
              </>
            }
            footer={<Status label={t('pages.cards.texts.paid')} severity="info" />}
          >
            <div className="demo-card-title">{t('pages.cards.texts.farmaciaVidaPlena')}</div>
            <Details label={t('pages.cards.texts.order')} value="PED-2026-0054" layout="row" />
            <Details label={t('pages.cards.texts.total')} value="R$ 1.239,90" layout="row" />
          </Card>
        </div>
      </Section>

      <Section title={t('pages.cards.sections.listCards')}>
        <p className="demo-block-desc">{t('pages.cards.texts.deliveryFleetHoverFocus')}</p>
        <ChoiceGroup
          label={t('pages.cards.texts.state')}
          value={listState}
          onChange={setListState}
          options={[
            { value: 'normal', label: t('pages.cards.texts.normal') },
            { value: 'carregando', label: t('pages.cards.texts.loading') },
            { value: 'atualizando', label: t('pages.cards.texts.refreshing') },
            { value: 'erro', label: t('pages.cards.texts.error') },
            { value: 'vazio', label: t('pages.cards.texts.empty') },
          ]}
        />
        <CardList<Vehicle>
          label={t('pages.cards.texts.deliveryFleet')}
          items={listState === 'vazio' ? [] : VEHICLES}
          loading={listState === 'carregando'}
          refreshing={listState === 'atualizando'}
          error={listState === 'erro'}
          onReload={() => setListState('normal')}
          cardHeight="7.5rem"
          minWidth="15rem"
          emptyTitle={t('pages.cards.texts.noVehiclesFleet')}
          card={(v) => (
            <Card
              actions={
                <>
                  <RowAction icon="eye" label={t('pages.cards.texts.view')} severity="primary" onClick={() => toast.info(v.plate)} />
                  <RowAction icon="pencil" label={t('pages.cards.texts.edit')} severity="accent" onClick={() => toast.info(t('pages.cards.texts.edit'), v.plate)} />
                </>
              }
              footer={<Status label={statusLabel(t, v.status)} severity={VEHICLE_SEV[v.status]} />}
              details={
                <>
                  <Details label={t('pages.cards.texts.owner')} value={v.owner} layout="row" />
                  <Details label={t('pages.cards.texts.color')} value={tc(v.color)} layout="row" />
                  <Details label={t('pages.cards.texts.year')} value={v.year} layout="row" />
                </>
              }
            >
              <div className="demo-stack-p">
                <LicensePlate number={v.plate} uf={v.uf} />
                <div className="demo-card-title" style={{ marginBottom: 0 }}>
                  {v.template} · {v.year}
                </div>
              </div>
            </Card>
          )}
        />
      </Section>
    </div>
  );
}
