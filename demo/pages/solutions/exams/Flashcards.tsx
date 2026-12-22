import { useState, type ReactNode } from 'react';
import {
  Alert,
  BarChart,
  Badge,
  Button,
  Card,
  DropdownMenu,
  EmptyState,
  Icon,
  LineChart,
  List,
  ListItem,
  PageHeader,
  Pagination,
  Stat,
  StatGroup,
  TextField,
  useConfirm,
  useToast,
} from '../../../../src';
import { EXAMS } from './routes';
import { CARDS, DAILY_MINUTES, DAILY_REVIEWS, FORECAST, MY_DECKS, PUBLIC_DECKS, RATINGS, SLOWEST, SUBDECKS, WEEKLY_RETENTION, dayFrom, examsActions, useExamsState, type Deck } from './data';
import { useX, type Navigate } from './text';

/** "48 cards · 3 subflashcards · Gerado com IA" (and, in public decks, where and how much is open). */
function DeckMeta({ deck }: { deck: Deck }) {
  const { x, xp } = useX();
  const parts = [
    deck.path ? x('inPath', { path: x(deck.path) }) : null,
    deck.path ? (deck.preview ? x('preview20') : x('complete')) : xp('cards', deck.cards),
    deck.children ? xp('subdecks', deck.children) : null,
  ].filter(Boolean);
  return (
    <>
      {parts.join(' · ')}
      {deck.ai && (
        <>
          {' · '}
          <Badge color="accent" appearance="soft" format="pill" size="small" icon="sparkles" label={x('aiGenerated')} />
        </>
      )}
    </>
  );
}

/* ---------------- Meus decks ---------------- */

export function Decks({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const toast = useToast();
  const { favorites } = useExamsState();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const q = search.trim().toLowerCase();
  const publicList = PUBLIC_DECKS.filter((d) => !q || x(d.title).toLowerCase().includes(q));
  const favoriteList = PUBLIC_DECKS.filter((d) => favorites.includes(d.id));
  const toggle = (d: Deck) => {
    const on = !favorites.includes(d.id);
    examsActions.toggleFavorite(d.id);
    toast.success(on ? x('favorited') : x('unfavorited'), x(d.title));
  };
  const heart = (d: Deck) => {
    const on = favorites.includes(d.id);
    return (
      <Button
        icon="heart"
        size="small"
        appearance={on ? 'soft' : 'text'}
        severity={on ? 'danger' : 'secondary'}
        pressed={on}
        aria-label={on ? x('unfavoriteOf', { name: x(d.title) }) : x('favoriteOf', { name: x(d.title) })}
        tooltip={on ? x('unfavorite') : x('favorite')}
        onClick={() => toggle(d)}
      />
    );
  };

  return (
    <div className="demo-stack">
      <PageHeader
        title={x('myFlashcards')}
        icon="layers"
        breadcrumb
        actions={
          <>
            <Button label={x('review')} icon="rotate-ccw" onClick={() => navigate(EXAMS.study)} />
            <Button label={x('newFlashcards')} icon="circle-plus" severity="success" onClick={() => toast.info(x('newFlashcards'))} />
            <Button label={x('importJson')} icon="upload" appearance="outline" severity="secondary" onClick={() => toast.info(x('importJson'))} />
          </>
        }
      >
        {x('remainingCards')} <strong>180</strong>
      </PageHeader>

      <Card title={x('myFlashcards')} noBodyPadding>
        {MY_DECKS.length ? (
          <List variant="no-border" label={x('myFlashcards')}>
            {MY_DECKS.map((d) => (
              <ListItem key={d.id} icon="layers" title={x(d.title)} href={`#${EXAMS.deck}`} end={<Icon icon="chevron-right" />}>
                <DeckMeta deck={d} />
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState title={x('noDecks')} icon="layers" />
        )}
      </Card>

      <Card title={x('favoriteDecks')} noBodyPadding>
        {favoriteList.length ? (
          <List variant="no-border" label={x('favoriteDecks')}>
            {favoriteList.map((d) => (
              <ListItem key={d.id} icon="heart" title={<a className="exams-link" href={`#${EXAMS.deck}`}>{x(d.title)}</a>} end={heart(d)}>
                <DeckMeta deck={d} />
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState title={x('noFavorites')} icon="heart" />
        )}
      </Card>

      <Card title={x('publicDecks')} noBodyPadding>
        <form
          className="exams-filter exams-filter--one"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(term);
            setPage(1);
          }}
        >
          <TextField aria-label={x('searchTitle')} placeholder={x('searchTitle')} value={term} onChange={setTerm} />
          <div className="exams-filter-actions">
            <Button type="submit" label={x('filter')} icon="search" />
            <Button
              label={x('clear')}
              icon="x"
              appearance="outline"
              severity="secondary"
              onClick={() => {
                setTerm('');
                setSearch('');
              }}
            />
          </div>
        </form>
        {publicList.length ? (
          <List variant="no-border" label={x('publicDecks')}>
            {publicList.slice((page - 1) * 5, page * 5).map((d) => (
              <ListItem key={d.id} icon="layers" title={<a className="exams-link" href={`#${EXAMS.deck}`}>{x(d.title)}</a>} end={heart(d)}>
                <DeckMeta deck={d} />
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState title={x('noPublicDecks')} icon="layers" />
        )}
        {publicList.length > 5 && <Pagination className="exams-pagination" total={publicList.length} page={page} size={5} onPageChange={setPage} />}
      </Card>
    </div>
  );
}

/* ---------------- Card de estudo (decks/show e review/study) ---------------- */

/** Front → "Ver dica" → "Mostrar resposta" (flips) → Errei/Difícil/Bom/Fácil. */
function StudyCard({ done, onRated, doneText, doneAction }: { done: boolean; onRated: () => void; doneText: string; doneAction?: ReactNode }) {
  const { x } = useX();
  const toast = useToast();
  const { studied } = useExamsState();
  const [flipped, setFlipped] = useState(false);
  const [hint, setHint] = useState(false);
  const card = CARDS[studied % CARDS.length];
  if (done)
    return (
      <Card>
        <EmptyState title={doneText} icon="circle-check">
          {doneAction}
        </EmptyState>
      </Card>
    );
  return (
    <div className="exams-study">
      <div className={`exams-flip${flipped ? ' is-flipped' : ''}`}>
        <div className="exams-flip-inner">
          <section className="exams-face exams-face--front" aria-hidden={flipped} aria-label={x('question')}>
            <small>{x('question')}</small>
            <p>{x(card.front)}</p>
            {card.hint && hint && (
              <p className="exams-hint">
                <b>{x('hint')}</b> {x(card.hint)}
              </p>
            )}
          </section>
          <section className="exams-face exams-face--back" aria-hidden={!flipped} aria-label={x('answer')}>
            <small>{x('answer')}</small>
            <p className="exams-face-q">{x(card.front)}</p>
            <p>{x(card.back)}</p>
          </section>
        </div>
      </div>
      {!flipped ? (
        <div className="exams-study-actions">
          {card.hint && !hint && <Button label={x('seeHint')} icon="info" appearance="outline" severity="secondary" onClick={() => setHint(true)} />}
          <Button
            label={x('showAnswer')}
            icon="eye"
            onClick={() => {
              setHint(true);
              setFlipped(true);
            }}
          />
        </div>
      ) : (
        <div className="exams-study-actions">
          <div className="exams-ratings" role="group" aria-label={x('howWasIt')}>
            {RATINGS.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`exams-rating is-${r.severity}`}
                onClick={() => {
                  setFlipped(false);
                  setHint(false);
                  examsActions.study();
                  onRated();
                }}
              >
                <span>{x(r.label)}</span>
                <small>{x(r.next)}</small>
              </button>
            ))}
          </div>
          <Button label={x('suggestFix')} icon="pencil" appearance="text" severity="secondary" size="small" onClick={() => toast.info(x('suggestFix'), x(card.front))} />
        </div>
      )}
    </div>
  );
}

/* ---------------- Deck ---------------- */

const DECK_DUE = 12;

export function DeckPage({ navigate }: { navigate: Navigate }) {
  const { x, xp } = useX();
  const toast = useToast();
  const confirm = useConfirm();
  const { studied } = useExamsState();
  const deck = MY_DECKS[0];
  const due = Math.max(0, DECK_DUE - studied);
  return (
    <div className="demo-stack">
      <PageHeader
        title={x(deck.title)}
        icon="layers"
        breadcrumb
        actions={
          <>
            <Button label={x('add')} icon="circle-plus" severity="success" onClick={() => toast.info(x('add'))} />
            <Button label={x('subdeck')} icon="folder" severity="success" appearance="outline" onClick={() => toast.info(x('subdeck'))} />
            <Button label={x('statistics')} icon="chart-column" severity="info" onClick={() => navigate(EXAMS.statistics)} />
            <DropdownMenu
              label={x('more')}
              align="end"
              items={[
                { id: 'edit', label: x('editCard'), icon: 'pencil' },
                { id: 'settings', label: x('editDeck'), icon: 'settings' },
                { id: 'remove', label: x('removeCard'), icon: 'trash-2', destructive: true },
              ]}
              onSelect={async (id) => {
                if (id !== 'remove') toast.info(id === 'edit' ? x('editCard') : x('editDeck'));
                else if (await confirm.remove({ title: x('removeCardTitle'), message: x('removeCardText') })) toast.success(x('cardRemoved'));
              }}
            />
            <Button label={x('back')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.decks)} />
          </>
        }
      >
        {xp('dueToday', due, { total: deck.cards })}
      </PageHeader>

      <StudyCard done={due === 0} onRated={() => undefined} doneText={x('deckDone')} doneAction={<Button label={x('studyAgain')} icon="rotate-ccw" appearance="outline" severity="secondary" onClick={examsActions.restartStudy} />} />

      <Card title={x('subdecks2')} subtitle={x('subdecksText')} noBodyPadding>
        <List variant="no-border" label={x('subdecks2')}>
          {SUBDECKS.map((s) => (
            <ListItem
              key={s.id}
              icon={s.locked ? 'lock' : 'layers'}
              color={s.locked ? 'warning' : undefined}
              title={x(s.title)}
              href={`#${s.locked ? EXAMS.plan : EXAMS.deck}`}
              end={<Icon icon="chevron-right" />}
            >
              {xp('cards', s.cards)}
              {s.locked ? ` · ${x('requiresPlan', { plan: s.locked })}` : s.due ? ` · ${xp('pending', s.due)}` : ''}
            </ListItem>
          ))}
        </List>
      </Card>
    </div>
  );
}

/* ---------------- Estudar ---------------- */

export function Study({ navigate }: { navigate: Navigate }) {
  const { x, xp } = useX();
  const { studied } = useExamsState();
  const left = Math.max(0, DECK_DUE - studied);
  return (
    <div className="demo-stack">
      <PageHeader title={x('review')} icon="rotate-ccw" breadcrumb actions={<Button label={x('back')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.decks)} />}>
        {xp('leftToday', left)}
      </PageHeader>
      <StudyCard done={left === 0} onRated={() => undefined} doneText={x('allReviewed')} doneAction={<Button label={x('back')} icon="arrow-left" onClick={() => navigate(EXAMS.decks)} />} />
    </div>
  );
}

/* ---------------- Estatísticas ---------------- */

export function Statistics({ navigate }: { navigate: Navigate }) {
  const { x, xp, short, number } = useX();
  const daily = DAILY_REVIEWS.map((v, i) => ({ day: dayFrom(i - 29), reviews: v, minutes: DAILY_MINUTES[i] }));
  const weeks = WEEKLY_RETENTION.map((v, i) => ({ week: dayFrom((i - 7) * 7 - 2), retention: v }));
  const forecast = FORECAST.map((v, i) => ({ day: dayFrom(i), cards: v }));
  const fmtDay = (v: string | number | Date) => short(String(v));
  return (
    <div className="demo-stack">
      <PageHeader title={x('myStatistics')} icon="chart-column" breadcrumb actions={<Button label={x('back')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.decks)} />} />
      <StatGroup>
        <Stat label={x('cardsInReview')} icon="layers" color="var(--chart-1)" value={number(342)} />
        <Stat label={x('forToday')} icon="calendar" color="var(--chart-4)" value="12" />
        <Stat label={x('retention')} icon="target" color="var(--success-solid)" value="86%" />
        <Stat label={x('averageEase')} icon="trending-up" color="var(--chart-3)" value={number(2.48, 2)} />
        <Stat label={x('averageTime')} icon="clock" color="var(--chart-2)" value="9 s" />
        <Stat label={x('studyTime30')} icon="history" color="var(--chart-5)" value="6 h 40 min" description={x('todayTime', { time: '18 min' })} />
      </StatGroup>

      <div className="exams-grid exams-grid--2">
        <Card title={x('reviewsPerDay')} subtitle={x('reviewsPerDayText')}>
          <BarChart title={x('reviewsPerDay')} legend={false} height={220} data={daily} xAxis={{ key: 'day', type: 'category', format: fmtDay, label: x('day') }} series={[{ key: 'reviews', label: x('reviews') }]} />
        </Card>
        <Card title={x('studyPerDay')} subtitle={x('studyPerDayText')}>
          <BarChart
            title={x('studyPerDay')}
            legend={false}
            height={220}
            data={daily}
            xAxis={{ key: 'day', type: 'category', format: fmtDay, label: x('day') }}
            yAxis={{ unit: 'min' }}
            series={[{ key: 'minutes', label: x('minutes'), color: 'var(--chart-3)' }]}
          />
        </Card>
        <Card title={x('retentionPerWeek')} subtitle={x('retentionPerWeekText')}>
          <LineChart
            title={x('retentionPerWeek')}
            legend={false}
            height={220}
            points
            data={weeks}
            xAxis={{ key: 'week', type: 'category', format: fmtDay, label: x('weekOf') }}
            yAxis={{ unit: '%', min: 0, max: 100 }}
            series={[{ key: 'retention', label: x('retention'), color: 'var(--success-solid)' }]}
          />
        </Card>
        <Card title={x('forecast')} subtitle={x('forecastText')}>
          <BarChart title={x('forecast')} legend={false} height={220} data={forecast} xAxis={{ key: 'day', type: 'category', format: (v) => (v === dayFrom(0) ? x('today') : fmtDay(v)), label: x('day') }} series={[{ key: 'cards', label: x('cardsLabel'), color: 'var(--chart-4)' }]} />
        </Card>
      </div>

      <Card title={x('slowestCards')} subtitle={x('slowestCardsText')} noBodyPadding>
        <List variant="no-border" label={x('slowestCards')}>
          {SLOWEST.map((s) => (
            <ListItem key={s.front} icon="clock" title={x(s.front)} end={<strong className="exams-slow">{s.seconds} s</strong>}>
              {xp('answers', s.answers)}
            </ListItem>
          ))}
        </List>
      </Card>
      <Alert severity="info" message={x('statsNote')} />
    </div>
  );
}
