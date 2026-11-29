import { useState, type ReactNode } from 'react';
import { Avatar, Badge, Button, PageHeader, Chip, WithBadge, Icon, LicensePlate, Status, type BadgeProps, type BadgeColor } from '../../../src';
import { Block, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const COLORS = (t: DemoTranslator['t']): { color: BadgeColor; name: string }[] => ([
  { color: 'primary', name: t('pages.badges.texts.primary') },
  { color: 'accent', name: t('pages.badges.texts.accent') },
  { color: 'success', name: t('pages.badges.texts.success') },
  { color: 'danger', name: t('pages.badges.texts.error') },
  { color: 'warning', name: t('pages.badges.texts.warning') },
  { color: 'info', name: t('pages.badges.texts.info') },
  { color: 'neutral', name: t('pages.badges.texts.neutral') },
]);

/** A row with the badge in every color. */
function All(props: Omit<BadgeProps, 'color' | 'label'>) {
  const { t, tc } = useT();
  return (
    <div className="demo-line demo-line--center">
      {COLORS(t).map((c) => (
        <Badge key={c.color} color={c.color} label={tc(c.name)} {...props} />
      ))}
    </div>
  );
}

// takes the component's `t`: the texts live in the dictionary
const titlesOf = (t: DemoTranslator['t']): [string, ReactNode][] => [
  ['h1', <h1 key="1">{t('pages.badges.texts.sampleHeading')}<Badge size="inherit" label={t('pages.badges.texts.new')} /></h1>],
  ['h2', <h2 key="2">{t('pages.badges.texts.sampleHeading')}<Badge size="inherit" label={t('pages.badges.texts.new')} /></h2>],
  ['h3', <h3 key="3">{t('pages.badges.texts.sampleHeading')}<Badge size="inherit" label={t('pages.badges.texts.new')} /></h3>],
  ['h4', <h4 key="4">{t('pages.badges.texts.sampleHeading')}<Badge size="inherit" label={t('pages.badges.texts.new')} /></h4>],
  ['h5', <h5 key="5">{t('pages.badges.texts.sampleHeading')}<Badge size="inherit" label={t('pages.badges.texts.new')} /></h5>],
  ['h6', <h6 key="6">{t('pages.badges.texts.sampleHeading')}<Badge size="inherit" label={t('pages.badges.texts.new')} /></h6>],
];

const CHIPS = (t: DemoTranslator['t']) => ([t('pages.badges.texts.pix'), 'PR', t('pages.badges.texts.paid2')]);

export function BadgesPage() {
  const { t, tc } = useT();
  const [chips, setChips] = useState(CHIPS(t));

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.badges.title')} icon="tag" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.badges.sections.default')}>
          <All />
        </Block>
        <Block title={t('pages.badges.sections.pill')}>
          <All format="pill" />
        </Block>
        <Block title={t('pages.badges.sections.soft')}>
          <All appearance="soft" />
        </Block>
        <Block title={t('pages.badges.sections.softPill')}>
          <All appearance="soft" format="pill" />
        </Block>
        <Block title={t('pages.badges.sections.outline')}>
          <All appearance="outline" />
        </Block>
        <Block title={t('pages.badges.sections.outlinePill')}>
          <All appearance="outline" format="pill" />
        </Block>
        <Block title={t('pages.badges.sections.gradient')}>
          <All appearance="gradient" />
        </Block>
        <Block title={t('pages.badges.sections.gradientPill')}>
          <All appearance="gradient" format="pill" />
        </Block>
      </div>

      <Block title={t('pages.badges.sections.buttonsBadges')} description={t('pages.badges.texts.inverseBadgeLightBackground')}>
        <div className="demo-line">
          <Button severity="danger">{t('pages.badges.texts.notifications')}<Badge color="danger" appearance="inverse" label="777" />
          </Button>
          <Button>{t('pages.badges.texts.notifications')}<Badge color="primary" appearance="inverse" label="4" />
          </Button>
          <Button severity="success">{t('pages.badges.texts.notifications')}<Badge color="success" appearance="inverse" label="12" />
          </Button>
          <Button severity="warning">{t('pages.badges.texts.notifications')}<Badge color="warning" appearance="inverse" label="7" />
          </Button>
          <Button severity="secondary">{t('pages.badges.texts.notifications')}<Badge color="neutral" label="32" />
          </Button>
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.badges.sections.buttonsColoredBadges')}>
          <div className="demo-line">
            <Button>{t('pages.badges.texts.orders')}<Badge color="accent" label="4" />
            </Button>
            <Button severity="success">{t('pages.badges.texts.paid')}<Badge color="primary" label="7" />
            </Button>
            <Button severity="danger">{t('pages.badges.texts.cancelled')}<Badge color="warning" label="12" />
            </Button>
            <Button severity="secondary">{t('pages.badges.texts.drafts')}<Badge color="info" label="32" />
            </Button>
          </div>
        </Block>

        <Block title={t('pages.badges.sections.outlineButtonsBadges')}>
          <div className="demo-line">
            <Button appearance="outline">{t('pages.badges.texts.orders')}<Badge color="primary" label="4" />
            </Button>
            <Button appearance="outline" severity="danger">{t('pages.badges.texts.cancelled')}<Badge color="danger" label="7" />
            </Button>
            <Button appearance="outline" severity="success">{t('pages.badges.texts.paid')}<Badge color="success" label="12" />
            </Button>
            <Button appearance="outline" severity="secondary">{t('pages.badges.texts.drafts')}<Badge color="neutral" appearance="soft" label="32" />
            </Button>
          </div>
        </Block>

        <Block title={t('pages.badges.sections.headings')} description={t('pages.badges.texts.sizeInheritFollowsText')}>
          <div className="demo-badges-titles">{titlesOf(t).map(([, el]) => el)}</div>
        </Block>

        <div className="demo-stack">
          <Block title={t('pages.badges.sections.positioned')} description={t('pages.badges.texts.withbadgePutsDotCount')}>
            <div className="demo-line demo-line--center demo-badges-pos">
              <WithBadge dot color="success" description={t('pages.badges.texts.online')}>
                <Avatar name="Ana Pereira" photo={portrait('#1f5fe0', 'A')} format="square" size="2.5rem" />
              </WithBadge>
              <WithBadge dot color="success" position="bottom-right" description={t('pages.badges.texts.online')}>
                <Avatar name="Bruno Lima" photo={portrait('#f7931e', 'B')} size="2.5rem" />
              </WithBadge>
              <WithBadge content={1240} max={999} color="accent" description={t('pages.badges.texts.newAlerts')}>
                <Avatar name="Carla Dias" photo={portrait('#15803d', 'C')} size="2.5rem" />
              </WithBadge>
              <WithBadge dot color="success" description={t('pages.badges.texts.online')}>
                <Button label={t('pages.badges.texts.profile')} severity="secondary" />
              </WithBadge>
              <WithBadge content={128} description={t('pages.badges.texts.unreadMessages')}>
                <Button label={t('pages.badges.texts.inbox')} appearance="outline" />
              </WithBadge>
            </div>
          </Block>

          <Block title={t('pages.badges.sections.custom')}>
            <div className="demo-line demo-line--center demo-badges-pos">
              <Badge color="info" appearance="outline" size="medium" icon="house" label={t('pages.badges.texts.home')} />
              <Badge color="success" size="medium" icon="house" label={t('pages.badges.texts.home')} />
              <WithBadge content={14} color="success" description={t('pages.badges.texts.notifications2')}>
                <span className="demo-badge-bell">
                  <Icon icon="bell" />
                </span>
              </WithBadge>
              <Badge color="neutral" appearance="soft" size="medium" icon="eye" label={t('pages.badges.texts.n132k')} />
              <WithBadge content={32} color="success" description={t('pages.badges.texts.messages')}>
                <span className="demo-badge-text">{t('pages.badges.texts.inbox')}</span>
              </WithBadge>
            </div>
          </Block>
        </div>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.badges.sections.status')} description={t('pages.badges.texts.recordsStatusColorText')}>
          <div className="demo-line demo-line--center">
            <Status label={t('pages.badges.texts.delivered')} severity="success" />
            <Status label={t('pages.badges.texts.paid2')} severity="info" icon="clock" />
            <Status label={t('pages.badges.texts.awaitingPayment')} severity="warning" />
            <Status label={t('pages.badges.texts.cancelled2')} severity="danger" />
            <Status label={t('pages.badges.texts.shipped')} />
          </div>
        </Block>
        <Block title={t('pages.badges.sections.filterChips')} description={t('pages.badges.texts.appliedFiltersRemovesThem')}>
          <div className="demo-line demo-line--center">
            {chips.map((c) => (
              <Chip key={c} field={tc("Filtro")} label={c} onRemove={() => setChips((l) => l.filter((x) => x !== c))} />
            ))}
            {chips.length === 0 && <Button label={t('pages.badges.texts.restoreFilters')} severity="secondary" appearance="text" onClick={() => setChips(CHIPS(t))} />}
          </div>
        </Block>
        <Block title={t('pages.badges.sections.licensePlate')} description={t('pages.badges.texts.oldFormatMercosurState')}>
          <div className="demo-line demo-line--center">
            <LicensePlate number="QBX-7H42" uf="PR" />
            <LicensePlate number="rta2b19" uf="go" />
            <LicensePlate number="NJU-4021" uf="SP" />
          </div>
        </Block>
      </div>
    </div>
  );
}
