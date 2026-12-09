import { useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  ChoiceGroup,
  Details,
  Dialog,
  Icon,
  List,
  ListItem,
  PageHeader,
  Status,
  Table,
  TextField,
  useToast,
  type Severity,
} from '../../../../src';
import { EXAMS } from './routes';
import { ACTIVE_GRANT, CANDIDATE, MY_DECKS, PRICES, QUEUED_GRANTS, REDEMPTIONS, REFERRALS, REFERRAL_LINK, examsActions, useExamsState, type ReferralStatus } from './data';
import { useX, type Navigate } from './text';

const REFERRAL_SEV: Record<ReferralStatus, Severity> = { credited: 'success', rejected: 'danger', awaiting: 'warning', review: 'info' };

/* ---------------- Clube Celke ---------------- */

export function Club({ navigate }: { navigate: Navigate }) {
  const { x, date, dateTime, number } = useX();
  const toast = useToast();
  const { points } = useExamsState();
  const [swap, setSwap] = useState<(typeof PRICES)[number] | null>(null);
  const redeem = (p: (typeof PRICES)[number]) => {
    examsActions.spend(p.cost);
    toast.success(x('redeemed'), `${p.role} · ${x('daysN', { n: p.days })}`);
  };
  return (
    <div className="demo-stack">
      <PageHeader title={x('club')} icon="star" breadcrumb>
        {x('clubText')}
      </PageHeader>

      <Card title={x('pointsBalance')} className="exams-balance">
        <p className="exams-big">
          <strong>{number(points)}</strong> {x('pointsWord')}
        </p>
        <p className="exams-muted">
          {x('activePlan')} <strong>{ACTIVE_GRANT.role}</strong> {x('until', { date: date(ACTIVE_GRANT.until) })} ({x(`source_${ACTIVE_GRANT.source}`)})
        </p>
      </Card>

      <Card title={x('swapPoints')} noBodyPadding>
        <Table
          label={x('swapPoints')}
          rows={PRICES}
          getRowKey={(p) => p.id}
          columns={[
            { field: 'role', label: x('plan'), featured: true },
            { field: 'days', label: x('days'), align: 'right', width: '6rem' },
            {
              field: 'cost',
              label: x('cost'),
              align: 'right',
              render: (p) => (
                <span className="exams-cost">
                  {x('pointsN', { n: number(p.cost) })}
                  {p.promo && <Badge color="success" appearance="soft" format="pill" size="small" label={x('promo')} />}
                </span>
              ),
            },
            {
              field: 'id',
              label: x('action'),
              align: 'right',
              width: '11rem',
              render: (p) => {
                const afford = points >= p.cost;
                return (
                  <Button
                    label={afford ? x('redeem') : x('notEnough')}
                    icon={afford ? 'check' : undefined}
                    size="small"
                    severity="success"
                    disabled={!afford}
                    onClick={() => (p.role !== ACTIVE_GRANT.role ? setSwap(p) : redeem(p))}
                  />
                );
              },
            },
          ]}
          emptyTitle={x('noPrices')}
        />
      </Card>

      <Card title={x('referTitle')} noBodyPadding>
        <div className="exams-refer">
          <p>{x('referText')}</p>
          <div className="exams-refer-link">
            <TextField aria-label={x('referLink')} value={REFERRAL_LINK} readOnly onFocus={(e) => e.currentTarget.select()} />
            <Button
              label={x('copy')}
              icon="copy"
              appearance="outline"
              severity="secondary"
              onClick={() => {
                void navigator.clipboard?.writeText(REFERRAL_LINK).catch(() => undefined);
                toast.success(x('linkCopied'));
              }}
            />
          </div>
        </div>
        <Table
          label={x('referrals')}
          rows={REFERRALS}
          getRowKey={(r) => r.name}
          columns={[
            { field: 'name', label: x('referred'), featured: true },
            { field: 'date', label: x('date'), width: '8rem', format: (v) => date(String(v)) },
            { field: 'status', label: x('situation'), render: (r) => <Status label={x(`ref_${r.status}`)} severity={REFERRAL_SEV[r.status]} /> },
          ]}
          emptyTitle={x('noReferrals')}
        />
      </Card>

      <Card title={x('lastRedemptions')} noBodyPadding>
        <Table
          label={x('lastRedemptions')}
          rows={REDEMPTIONS}
          getRowKey={(r) => r.date}
          columns={[
            { field: 'date', label: x('date'), width: '11rem', format: (v) => dateTime(String(v)) },
            { field: 'role', label: x('plan'), format: (_v, r) => `${r.role} (${x('daysN', { n: r.days })})` },
            { field: 'points', label: x('pointsSpent'), align: 'right', format: (v) => number(Number(v)) },
          ]}
          emptyTitle={x('noRedemptions')}
        />
      </Card>
      <Button label={x('myPlan')} icon="credit-card" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.plan)} className="exams-self-start" />
      {swap && (
        <SwapDialog
          price={swap}
          onClose={() => setSwap(null)}
          onConfirm={() => {
            redeem(swap);
            setSwap(null);
          }}
        />
      )}
    </div>
  );
}

/** Already has another plan active: recover points of the current one, or queue the new one. */
function SwapDialog({ price, onClose, onConfirm }: { price: (typeof PRICES)[number]; onClose: () => void; onConfirm: () => void }) {
  const { x } = useX();
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <Dialog
      open
      onClose={onClose}
      title={x('redeemPlan', { plan: price.role })}
      icon="star"
      size="medium"
      footer={
        <>
          <Button label={x('cancel')} severity="secondary" onClick={onClose} />
          <Button label={x('redeem')} icon="check" severity="success" disabled={!choice} onClick={onConfirm} />
        </>
      }
    >
      <ChoiceGroup
        label={x('swapChoose', { plan: ACTIVE_GRANT.role })}
        appearance="radio"
        value={choice}
        onChange={setChoice}
        options={[
          { value: 'recover', label: x('swapRecover') },
          { value: 'keep', label: x('swapKeep', { plan: ACTIVE_GRANT.role }) },
        ]}
      />
    </Dialog>
  );
}

/* ---------------- Meu plano ---------------- */

export function MyPlan({ navigate }: { navigate: Navigate }) {
  const { x, date, number } = useX();
  const toast = useToast();
  const { points } = useExamsState();
  return (
    <div className="demo-stack">
      <PageHeader title={x('myPlan')} icon="credit-card" breadcrumb />
      <div className="exams-grid exams-grid--2">
        <Card title={x('currentPlan')} className="exams-balance">
          <p className="exams-big">
            <strong>{ACTIVE_GRANT.role}</strong>
          </p>
          <p className="exams-muted">
            {x('validUntil')} <strong>{date(ACTIVE_GRANT.until)}</strong> ({x(`source_${ACTIVE_GRANT.source}`)})
          </p>
          <div className="exams-card-actions exams-card-actions--flat">
            <Button label={x('changePlan')} icon="credit-card" onClick={() => toast.info(x('changePlan'), x('changePlanText'))} />
            <Button label={x('refund')} icon="rotate-ccw" appearance="outline" severity="secondary" onClick={() => toast.info(x('refund'))} />
          </div>
        </Card>
        <Card title={x('club')}>
          <p className="exams-big">
            <strong>{number(points)}</strong> {x('pointsWord')}
          </p>
          <p className="exams-muted">{x('clubPlanText')}</p>
          <Button label={x('swapPointsLink')} icon="star" appearance="outline" severity="secondary" size="small" onClick={() => navigate(EXAMS.club)} />
        </Card>
      </div>
      <Card title={x('queueTitle')} noBodyPadding>
        <Table
          label={x('queueTitle')}
          rows={QUEUED_GRANTS}
          getRowKey={(g) => g.role}
          columns={[
            { field: 'role', label: x('plan'), featured: true },
            { field: 'days', label: x('days'), align: 'right', width: '6rem' },
            { field: 'source', label: x('origin'), format: (_v, g) => x(`source_${g.source}`) },
          ]}
        />
      </Card>
      <Alert severity="info" message={x('queueText')} />
    </div>
  );
}

/* ---------------- Perfil ---------------- */

export function Profile({ navigate }: { navigate: Navigate }) {
  const { x, xp, number } = useX();
  const toast = useToast();
  const { myExams } = useExamsState();
  return (
    <div className="demo-stack">
      <PageHeader title={x('myProfile')} icon="user" breadcrumb actions={<Button label={x('edit')} icon="pencil" severity="warning" onClick={() => toast.info(x('edit'))} />} />
      <div className="exams-profile">
        <Card className="exams-profile-card">
          <div className="exams-photo">
            <Avatar name={CANDIDATE.name} size="6rem" />
            <button type="button" className="exams-photo-edit" aria-label={x('editPhoto')} title={x('editPhoto')} onClick={() => toast.info(x('editPhoto'))}>
              <Icon icon="camera" />
            </button>
          </div>
          <h2>
            {CANDIDATE.name} <Badge color="success" appearance="soft" format="pill" size="small" icon="circle-check" label={x('verified')} />
          </h2>
          <p className="exams-reviews">
            <strong>{number(CANDIDATE.reviews)}</strong> {xp('cardReviews', CANDIDATE.reviews)}
          </p>
          <h3>{x('aboutMe')}</h3>
          <div className="exams-about">
            <Details label={x('alias')} value={CANDIDATE.alias} layout="row" />
            <Details label={x('email')} value={CANDIDATE.email} layout="row" />
            <Details label="CPF" value={x('notInformed')} layout="row" />
          </div>
        </Card>
        <div className="demo-stack">
          <Card title={x('myLatestExams')} noBodyPadding>
            <List variant="no-border" label={x('myLatestExams')}>
              {myExams.slice(0, 2).map((p) => (
                <ListItem key={p.id} icon="file-text" title={x(p.role)} href={`#${EXAMS.ranking}`}>
                  {p.exam}
                </ListItem>
              ))}
            </List>
            {myExams.length > 2 && (
              <div className="exams-card-actions">
                <Button label={x('seeMyExams', { n: myExams.length })} icon="list" appearance="outline" severity="secondary" size="small" onClick={() => navigate(EXAMS.myExams)} />
              </div>
            )}
          </Card>
          <Card title={x('myLatestDecks')} noBodyPadding>
            <List variant="no-border" label={x('myLatestDecks')}>
              {MY_DECKS.slice(0, 2).map((d) => (
                <ListItem key={d.id} icon="layers" title={x(d.title)} href={`#${EXAMS.deck}`}>
                  {xp('cards', d.cards)}
                </ListItem>
              ))}
            </List>
            <div className="exams-card-actions">
              <Button label={x('seeMyDecks', { n: MY_DECKS.length })} icon="list" appearance="outline" severity="secondary" size="small" onClick={() => navigate(EXAMS.decks)} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
