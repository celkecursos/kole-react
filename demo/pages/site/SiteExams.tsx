import { useState } from 'react';
import {
  Alert,
  ArticleContent,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  ContentCard,
  CtaBanner,
  EmptyState,
  HeroSection,
  List,
  ListItem,
  NumberedList,
  Pagination,
  PillFilter,
  SearchInput,
  SectionHeader,
  SiteSection,
  Stat,
  StatGroup,
  Table,
} from '../../../src';
import { useT } from '../../i18n/useT';

/*
 * Pages of a public exams website (news by state, ranking of candidates by role,
 * flashcards and study material), with the template's frame. Fixed sample data, for the
 * visual test: the exams, agencies and people are made up.
 */

type Region = 'national' | 'southeast' | 'south' | 'north' | 'northeast' | 'midwest';

export const EXAM_STATES = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
const REGIONS: Region[] = ['national', 'southeast', 'south', 'north', 'northeast', 'midwest'];

interface News {
  n: number;
  uf: string;
  region: Region;
  date: string;
  vacancies: number;
  city?: string;
}

/** News of the sample (title `n{n}` and summary `s{n}` in the texts). */
const NEWS: News[] = [
  { n: 1, uf: 'SP', region: 'southeast', date: '08/12/2026', vacancies: 320, city: 'Itaquara' },
  { n: 2, uf: 'MG', region: 'southeast', date: '07/12/2026', vacancies: 40 },
  { n: 3, uf: 'PR', region: 'south', date: '06/12/2026', vacancies: 210 },
  { n: 4, uf: 'BA', region: 'northeast', date: '05/12/2026', vacancies: 0 },
  { n: 5, uf: 'DF', region: 'midwest', date: '04/12/2026', vacancies: 85 },
  { n: 6, uf: 'AM', region: 'north', date: '03/12/2026', vacancies: 0 },
  { n: 7, uf: 'RS', region: 'south', date: '02/12/2026', vacancies: 18, city: 'Porto Sereno' },
  { n: 8, uf: 'BR', region: 'national', date: '01/12/2026', vacancies: 1200 },
];

interface Position {
  id: number;
  exam: string;
  role: number;
  region: Region;
  candidates: number;
  /** Exam date; `upcoming` = not held yet. */
  date?: string;
  upcoming?: boolean;
}

/** Roles with a ranking: the exam (proper name) and the role (`role{n}` in the texts). */
const POSITIONS: Position[] = [
  { id: 1, exam: 'TCE 2026', role: 1, region: 'southeast', candidates: 3214, date: '15/03/2027', upcoming: true },
  { id: 2, exam: 'Prefeitura de Itaquara 2026', role: 2, region: 'southeast', candidates: 1326, date: '23/11/2026' },
  { id: 3, exam: 'Saneamento 2026', role: 3, region: 'south', candidates: 842, date: '16/11/2026' },
  { id: 4, exam: 'Agência Reguladora 2027', role: 4, region: 'midwest', candidates: 0 },
  { id: 5, exam: 'Universidade Estadual 2026', role: 5, region: 'northeast', candidates: 2051, date: '09/11/2026' },
  { id: 6, exam: 'Concurso Unificado 2026', role: 6, region: 'national', candidates: 9870, date: '26/10/2026' },
];

/** Subjects of the ranked exam: acronym and name (key in the texts). */
const MODULES = [
  { acronym: 'LP', key: 'portuguese' },
  { acronym: 'RL', key: 'logic' },
  { acronym: 'INF', key: 'computing' },
  { acronym: 'CE', key: 'specific' },
];

const CANDIDATES = ['Ana Ribeiro', 'Bruno Carvalho', 'Carla Mendes', 'Diego Martins', 'Elisa Rocha', 'Fábio Nunes', 'Gabriela Lima', 'Henrique Dias', 'Isabela Costa', 'João Pereira'];

/** The five open scores of the ranking: total (of 100) and the % in each subject. */
const TOP_SCORES = [
  { total: 92, modules: [95, 90, 85, 93.33] },
  { total: 89, modules: [90, 95, 80, 88.33] },
  { total: 87, modules: [85, 85, 90, 88.33] },
  { total: 85, modules: [90, 75, 85, 86.67] },
  { total: 84, modules: [80, 85, 90, 83.33] },
];

const RANKING_SIZE = 10;
const RANKING_TOTAL = 1326;

interface Deck {
  n: number;
  module: string;
  cards: number;
  preview?: boolean;
  ai?: boolean;
  /** Author's alias (`null` = the site's team). */
  author: string | null;
}

const DECKS: Deck[] = [
  { n: 1, module: 'portuguese', cards: 120, author: null },
  { n: 2, module: 'constitutional', cards: 86, preview: true, ai: true, author: 'marina.estuda' },
  { n: 3, module: 'logic', cards: 64, author: 'prof.lucas' },
  { n: 4, module: 'computing', cards: 45, preview: true, author: 'ana_concursos' },
  { n: 5, module: 'administrative', cards: 98, ai: true, author: null },
  { n: 6, module: 'publicAccounting', cards: 72, preview: true, author: 'rafa.contabil' },
];

const NEWS_PER_PAGE = 6;

function useExams() {
  const { t, tc } = useT();
  const x = (k: string, v?: Record<string, string | number>) => t(`pages.siteExams.texts.${k}` as never, v as never);
  const number = (n: number) => n.toLocaleString('pt-BR');
  return { t, tc, x, number };
}

const HOME = (x: (k: string) => string) => ({ label: x('exams'), route: '/site/exams', icon: 'house' as const });

/** Art of a news item without a photo: state and openings over the navy. */
function NewsArt({ news }: { news: News }) {
  const { x, tc, number } = useExams();
  return (
    <div className="demo-exam-art" aria-hidden="true">
      <div className="demo-exam-art-top">
        <span>{tc('Sua Marca')}</span>
        <span>{x('registrationOpen')}</span>
      </div>
      <div className="demo-exam-art-bottom">
        <div className="demo-exam-art-uf">{news.uf}</div>
        {news.vacancies > 0 && (
          <div className="demo-exam-art-n">
            <b>{number(news.vacancies)}</b>
            <span>{x('vacancies')}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** A news item of the listing: region, city and date above, openings in the box on the right. */
function NewsRow({ news }: { news: News }) {
  const { x, number } = useExams();
  return (
    <ContentCard
      format="row"
      level={2}
      href="/site/exams/article"
      tags={
        <>
          <Badge color="primary" appearance="soft" format="pill" label={x(news.region)} />
          {news.city && <Badge color="neutral" appearance="soft" format="pill" label={news.city} />}
          <span>{news.date}</span>
        </>
      }
      title={x(`n${news.n}`)}
      summary={x(`s${news.n}`)}
      aside={
        news.vacancies > 0 ? (
          <>
            <b className="demo-exam-n">{number(news.vacancies)}</b>
            <span className="demo-exam-n-label">{x('vacancies')}</span>
          </>
        ) : undefined
      }
    />
  );
}

/** Right column of the news, the article and the ranking: regions and lists of the most viewed. */
function ExamsSidebar({ navigate, recent = false, rankings = false }: { navigate: (route: string) => void; recent?: boolean; rankings?: boolean }) {
  const { x } = useExams();
  return (
    <aside className="demo-site-side" aria-label={x('moreNews')}>
      <Card title={x('region')}>
        <div className="demo-line">
          {REGIONS.map((r) => (
            <Button key={r} label={x(r)} size="small" severity="secondary" appearance="outline" onClick={() => navigate(rankings ? '/site/exams/ranking' : '/site/exams/news')} />
          ))}
        </div>
      </Card>
      {rankings ? (
        <Card title={x('recentRankings')}>
          <List variant="no-border" label={x('recentRankings')}>
            {POSITIONS.filter((p) => p.date && !p.upcoming).map((p) => (
              <ListItem key={p.id} title={x(`role${p.role}`)} href="#/site/exams/ranking-position" active={p.id === 2}>
                {p.exam}
              </ListItem>
            ))}
          </List>
        </Card>
      ) : (
        <>
          <Card title={x('mostAccessed')}>
            <NumberedList size="compact" label={x('mostAccessed')} items={[8, 3, 5, 2].map((n) => ({ title: x(`n${n}`), href: '/site/exams/article' }))} />
          </Card>
          <Card title={x('topHandouts')}>
            <List variant="no-border" label={x('topHandouts')}>
              {[1, 2, 3, 4].map((n) => (
                <ListItem key={n} icon="file-text" href="#/site/exams/material">
                  {x(`h${n}`)}
                </ListItem>
              ))}
            </List>
          </Card>
          {recent && (
            <Card title={x('mostRecent')}>
              <List variant="no-border" label={x('mostRecent')}>
                {NEWS.slice(1, 5).map((n) => (
                  <ListItem key={n.n} href="#/site/exams/article">
                    {x(`n${n.n}`)}
                  </ListItem>
                ))}
              </List>
            </Card>
          )}
        </>
      )}
    </aside>
  );
}

/* ---------------- Concursos (home) ---------------- */

export function ExamsHome({ navigate }: { navigate: (route: string) => void }) {
  const { x, number } = useExams();
  const [term, setTerm] = useState('');
  const [featured, ...others] = NEWS;
  return (
    <>
      <HeroSection
        eyebrowBadge={x('updatedToday', { date: '08/12/2026' })}
        title={x('heroTitle')}
        highlight={x('heroHighlight')}
        description={x('heroText')}
        aside={
          <div className="demo-exam-states">
            <div className="demo-exam-states-head">
              <h2>{x('byState')}</h2>
              <span>{x('statesCount')}</span>
            </div>
            <nav aria-label={x('byState')}>
              <ul>
                {EXAM_STATES.map((uf) => (
                  <li key={uf}>
                    <a href="#/site/exams/news">{uf}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        }
      >
        <SearchInput appearance="accent" value={term} onChange={setTerm} onSearch={() => navigate('/site/exams/news')} placeholder={x('searchExams')} buttonLabel={x('search')} />
      </HeroSection>

      <SiteSection label={x('stayInformed')}>
        <SectionHeader
          eyebrow={x('newsEyebrow')}
          title={x('stayInformed')}
          action={
            <a className="demo-site-link" href="#/site/exams/news">
              {x('seeAllNews')}
            </a>
          }
        />
        <div className="demo-exam-news">
          <ContentCard
            format="accent"
            href="/site/exams/article"
            media={<NewsArt news={featured} />}
            tags={
              <>
                <Badge color="primary" appearance="soft" format="pill" label={x(featured.region)} />
                <Badge color="success" appearance="soft" format="pill" label={x('vacanciesN', { n: number(featured.vacancies) })} />
                <span>{featured.date}</span>
              </>
            }
            title={x(`n${featured.n}`)}
            summary={x(`s${featured.n}`)}
          />
          <div className="demo-exam-news-side">
            {others.slice(0, 4).map((n) => (
              <ContentCard
                key={n.n}
                format="compact"
                href="/site/exams/article"
                media={
                  <div className="demo-exam-uf" aria-hidden="true">
                    <b>{n.uf}</b>
                    {n.vacancies > 0 && <small>{x('vacanciesN', { n: number(n.vacancies) })}</small>}
                  </div>
                }
                tags={
                  <>
                    <span className="demo-site-cat-text">{x(n.region)}</span>
                    <span>{n.date}</span>
                  </>
                }
                title={x(`n${n.n}`)}
              />
            ))}
          </div>
        </div>
      </SiteSection>

      <SiteSection spacing="compact" label={x('trending')}>
        <div className="demo-site-grid demo-site-grid--320">
          <Card title={x('trending')}>
            <NumberedList label={x('trending')} items={[8, 3, 5, 2, 6].map((n) => ({ title: x(`n${n}`), detail: NEWS[n - 1].date, href: '/site/exams/article' }))} />
          </Card>
          <Card title={x('topHandouts')}>
            <List variant="no-border" label={x('topHandouts')}>
              {[1, 2, 3, 4].map((n) => (
                <ListItem key={n} icon="file-text" href="#/site/exams/material">
                  {x(`h${n}`)}
                </ListItem>
              ))}
            </List>
          </Card>
        </div>
      </SiteSection>

      <SiteSection spacing="wide" label={x('flashcards')}>
        <div className="demo-site-grid demo-site-grid--320">
          <CtaBanner
            title={x('flashcardsCta')}
            description={x('flashcardsCtaText')}
            actions={<Button label={x('seeFlashcards')} size="large" severity="accent" onClick={() => navigate('/site/exams/flashcards')} />}
          />
          <CtaBanner
            color="dark"
            title={x('rankingCta')}
            description={x('rankingCtaText')}
            actions={<Button label={x('seeRanking')} size="large" severity="accent" onClick={() => navigate('/site/exams/ranking')} />}
          />
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Notícias (listing, by state) ---------------- */

export function ExamsNews({ navigate }: { navigate: (route: string) => void }) {
  const { x } = useExams();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [uf, setUf] = useState('all');
  const [page, setPage] = useState(1);
  const filtered = NEWS.filter((n) => (uf === 'all' || n.uf === uf) && (!search || x(`n${n.n}`).toLowerCase().includes(search.toLowerCase())));
  const visible = filtered.slice((page - 1) * NEWS_PER_PAGE, page * NEWS_PER_PAGE);
  return (
    <>
      <SiteSection background="surface" label={x('news')}>
        <Breadcrumb items={uf === 'all' ? [HOME(x), { label: x('news') }] : [HOME(x), { label: x('news'), route: '/site/exams/news' }, { label: uf }]} />
        <SectionHeader
          level={1}
          size="page"
          title={uf === 'all' ? x('latestNews') : x('examsIn', { uf })}
          action={
            <SearchInput
              value={term}
              onChange={setTerm}
              onSearch={(s) => {
                setSearch(s);
                setPage(1);
              }}
              placeholder={x('searchNews')}
            />
          }
        />
        <PillFilter
          label={x('state')}
          layout="wrap"
          value={uf}
          onChange={(v) => {
            setUf(v);
            setPage(1);
          }}
          options={[{ value: 'all', label: x('all') }, ...EXAM_STATES.map((s) => ({ value: s, label: s }))]}
        />
      </SiteSection>
      <SiteSection spacing="wide" label={x('latestNews')}>
        <div className="demo-site-list-side">
          <div className="demo-stack">
            {visible.length ? visible.map((n) => <NewsRow key={n.n} news={n} />) : <EmptyState title={x('noNews')} description={x('noNewsText')} icon="search" />}
            {filtered.length > NEWS_PER_PAGE && <Pagination total={filtered.length} page={page} size={NEWS_PER_PAGE} onPageChange={setPage} />}
          </div>
          <ExamsSidebar navigate={navigate} />
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Notícia (article) ---------------- */

export function ExamsArticle({ navigate }: { navigate: (route: string) => void }) {
  const { x } = useExams();
  const news = NEWS[0];
  return (
    <SiteSection spacing="wide" label={x('news')}>
      <div className="demo-site-list-side">
        <article className="demo-site-post-column">
          <Breadcrumb items={[HOME(x), { label: x('news'), route: '/site/exams/news' }, { label: x(`n${news.n}`) }]} />
          <SectionHeader level={1} size="section" title={x(`n${news.n}`)} description={x(`s${news.n}`)} />
          <div className="demo-line">
            <Badge color="neutral" appearance="outline" format="pill" icon="calendar" label={news.date} />
            <Badge color="primary" appearance="soft" format="pill" label={x(news.region)} />
            {news.city && <Badge color="neutral" appearance="soft" format="pill" label={news.city} />}
          </div>
          <ArticleContent className="demo-site-post-text">
            <p>{x('articleIntro')}</p>
            <h2>{x('articleRoles')}</h2>
            <ul>
              <li>{x('articleRole1')}</li>
              <li>{x('articleRole2')}</li>
              <li>{x('articleRole3')}</li>
            </ul>
            <h2>{x('articleRegistration')}</h2>
            <p>{x('articleRegistrationText')}</p>
            <h2>{x('articleExamsTitle')}</h2>
            <p>{x('articleExamsText')}</p>
          </ArticleContent>
          <Alert severity="info" icon="sparkles" message={x('aiDisclaimer')} />
          <Card title={x('studyMaterial')}>
            <List variant="no-border" label={x('studyMaterial')}>
              {[1, 4].map((n) => (
                <ListItem key={n} icon="file-text" href="#/site/exams/material">
                  {x(`h${n}`)}
                </ListItem>
              ))}
            </List>
          </Card>
        </article>
        <ExamsSidebar navigate={navigate} recent />
      </div>
    </SiteSection>
  );
}

/* ---------------- Ranking de cargos ---------------- */

export function ExamsRanking({ navigate }: { navigate: (route: string) => void }) {
  const { x, number } = useExams();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<'all' | Region>('all');
  const rows = POSITIONS.filter(
    (p) => (region === 'all' || p.region === region) && (!search || `${p.exam} ${x(`role${p.role}`)}`.toLowerCase().includes(search.toLowerCase())),
  );
  return (
    <>
      <SiteSection background="surface" label={x('rankingTitle')}>
        <Breadcrumb items={[HOME(x), { label: x('rankingTitle') }]} />
        <SectionHeader
          level={1}
          size="page"
          title={x('rankingTitle')}
          description={x('rankingDescription')}
          action={<SearchInput value={term} onChange={setTerm} onSearch={setSearch} placeholder={x('searchRanking')} />}
        />
        <PillFilter
          label={x('filterRegion')}
          layout="wrap"
          value={region}
          onChange={(v) => setRegion(v as 'all' | Region)}
          options={[{ value: 'all', label: x('allRegions') }, ...REGIONS.map((r) => ({ value: r, label: x(r) }))]}
        />
      </SiteSection>
      <SiteSection spacing="wide" label={x('rankingTitle')}>
        <Table<Position>
          label={x('rankingTitle')}
          rows={rows}
          onRowClick={() => navigate('/site/exams/ranking-position')}
          emptyTitle={x('noPositions')}
          emptyDescription={x('noPositionsText')}
          emptyIcon="search"
          columns={[
            {
              field: 'exam',
              label: x('exam'),
              featured: true,
              render: (p) => (
                <>
                  {p.exam}
                  <span className="demo-exam-sub">{x(`role${p.role}`)}</span>
                </>
              ),
            },
            { field: 'region', label: x('region'), render: (p) => <Badge color="neutral" appearance="soft" format="pill" label={x(p.region)} /> },
            { field: 'candidates', label: x('candidates'), align: 'right', format: (v) => number(v as number) },
            {
              field: 'date',
              label: x('examDate'),
              render: (p) =>
                p.date ? (
                  <span className={p.upcoming ? 'demo-exam-date' : 'demo-exam-date demo-exam-date--past'}>
                    <small>{x(p.upcoming ? 'examOn' : 'appliedOn')}</small>
                    <b>{p.date}</b>
                  </span>
                ) : (
                  <span className="demo-exam-sub">{x('toBeDefined')}</span>
                ),
            },
          ]}
          actions={(p) => (
            <Button
              label={x('seeRankingShort')}
              size="small"
              severity="secondary"
              appearance="outline"
              aria-label={x('seeRankingOf', { role: x(`role${p.role}`) })}
              onClick={(e) => {
                e.stopPropagation();
                navigate('/site/exams/ranking-position');
              }}
            />
          )}
        />
      </SiteSection>
    </>
  );
}

/* ---------------- Ranking do cargo ---------------- */

interface RankingRow {
  id: number;
  name: string;
  scores?: (typeof TOP_SCORES)[number];
}

export function ExamsPosition({ navigate }: { navigate: (route: string) => void }) {
  const { x, number } = useExams();
  const [page, setPage] = useState(1);
  const position = POSITIONS[1];
  const role = x(`role${position.role}`);
  // only the top five are open; from the sixth on, the score becomes an eye that asks to sign in
  const rows: RankingRow[] = Array.from({ length: RANKING_SIZE }, (_, i) => {
    const id = (page - 1) * RANKING_SIZE + i + 1;
    return { id, name: CANDIDATES[(id - 1) % CANDIDATES.length], scores: TOP_SCORES[id - 1] };
  });
  const eye = (size: 'small' | 'medium' = 'small') => (
    <Button icon="eye" size={size} appearance="text" tooltip={x('seeScore')} aria-label={x('seeScore')} onClick={() => navigate('/login')} />
  );
  return (
    <SiteSection spacing="wide" label={x('rankingTitle')}>
      <div className="demo-site-list-side">
        <div className="demo-stack">
          <Breadcrumb items={[HOME(x), { label: x('rankingTitle'), route: '/site/exams/ranking' }, { label: role }]} />
          <SectionHeader
            level={1}
            size="page"
            title={`${role} — ${position.exam}`}
            action={<Button label={x('registerAnswers')} icon="plus" onClick={() => navigate('/login/register')} />}
          />
          <StatGroup>
            <Stat label={x('score')} value="-" />
            <Stat label={x('placement')} value="-" />
            <Stat label={x('enrolled')} value={number(12480)} />
            <Stat label={x('participants')} value={number(RANKING_TOTAL)} />
          </StatGroup>
          <Alert severity="info" message={x('top5Note')} />
          <Table<RankingRow>
            label={x('rankingTitle')}
            rows={rows}
            pagination={{ total: RANKING_TOTAL, page, size: RANKING_SIZE, onPageChange: setPage }}
            columns={[
              { field: 'id', label: '#', align: 'center', width: '3.5rem', format: (v) => `${v}º` },
              {
                field: 'name',
                label: x('candidate'),
                render: (r) => (
                  <span className="demo-exam-candidate">
                    <Avatar name={r.name} size="2rem" />
                    {r.name}
                  </span>
                ),
              },
              {
                field: 'total',
                label: x('total'),
                align: 'center',
                render: (r) =>
                  r.scores ? (
                    <span className="demo-exam-score">
                      <b>{r.scores.total}</b>
                      <small>{r.scores.total}%</small>
                    </span>
                  ) : (
                    eye('medium')
                  ),
              },
              ...MODULES.map((m, i) => ({
                field: m.acronym,
                label: m.acronym,
                align: 'center' as const,
                render: (r: RankingRow) => (r.scores ? `${r.scores.modules[i].toLocaleString('pt-BR', { minimumFractionDigits: 2 })}%` : eye()),
              })),
            ]}
          />
        </div>
        <ExamsSidebar navigate={navigate} rankings />
      </div>
    </SiteSection>
  );
}

/* ---------------- Flashcards ---------------- */

export function ExamsFlashcards({ navigate }: { navigate: (route: string) => void }) {
  const { x, tc } = useExams();
  const [flipped, setFlipped] = useState(false);
  const [tab, setTab] = useState<'all' | 'complete' | 'previews'>('all');
  const decks = DECKS.filter((d) => tab === 'all' || (tab === 'previews') === !!d.preview);
  return (
    <>
      <HeroSection
        eyebrow={x('flashcards')}
        title={x('flashTitle')}
        description={x('flashText')}
        aside={
          <div className="demo-exam-flash">
            <button
              type="button"
              className="demo-exam-flash-card"
              aria-pressed={flipped}
              aria-label={`${x('sampleCard')} · ${x(flipped ? 'answer' : 'question')}`}
              onClick={() => setFlipped(!flipped)}
            >
              <span className="demo-exam-flash-top">
                <span>{x(flipped ? 'answer' : 'question')}</span>
                <span>{x('constitutional')} · 12/86</span>
              </span>
              <span className="demo-exam-flash-text">{x(flipped ? 'cardAnswer' : 'cardQuestion')}</span>
              <span className="demo-exam-flash-foot">
                <span>{x('tapToFlip')}</span>
                <span className="demo-exam-flash-bar" aria-hidden="true">
                  <span style={{ width: '14%' }} />
                </span>
              </span>
            </button>
          </div>
        }
      />
      <SiteSection spacing="wide" label={x('flashcards')}>
        <div className="demo-stack">
          <div className="demo-exam-toolbar">
            <PillFilter
              label={x('filterDecks')}
              value={tab}
              onChange={(v) => setTab(v as typeof tab)}
              options={[
                { value: 'all', label: x('all') },
                { value: 'complete', label: x('complete') },
                { value: 'previews', label: x('previews') },
              ]}
            />
            <span>{x('decksN', { n: decks.length })}</span>
          </div>
          <div className="demo-site-grid demo-site-grid--260">
            {decks.map((d) => (
              <ContentCard
                key={d.n}
                className="demo-exam-deck"
                tags={
                  <>
                    <span>{x(d.module)}</span>
                    {d.ai && <Badge color="primary" appearance="soft" format="pill" label={x('ai')} />}
                    <Badge color={d.preview ? 'warning' : 'success'} appearance="soft" format="pill" label={x(d.preview ? 'previewBadge' : 'completeBadge')} />
                  </>
                }
                title={x(`d${d.n}`)}
                summary={x('byAuthor', { name: d.author ?? `${x('team')} ${tc('Sua Marca')}` })}
                footer={
                  <>
                    <span>{x('cardsN', { n: d.cards })}</span>
                    <Button label={x('study')} size="small" onClick={() => navigate('/login')} />
                  </>
                }
              />
            ))}
          </div>
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Material de estudo ---------------- */

export function ExamsMaterial() {
  const { x } = useExams();
  return (
    <SiteSection spacing="wide" width="narrow" label={x('studyMaterial')}>
      <div className="demo-stack">
        <Breadcrumb items={[HOME(x), { label: x('studyMaterial') }]} />
        <SectionHeader level={1} size="page" title={x('materialTitle')} />
        <div className="demo-line">
          {MODULES.map((m) => (
            <Badge key={m.key} color="primary" appearance="soft" format="pill" label={x(m.key)} />
          ))}
        </div>
        <ArticleContent className="demo-site-post-text">
          <p>{x('materialText')}</p>
        </ArticleContent>
        <div className="demo-exam-offer">
          <Button label={x('checkOffer')} icon="shopping-cart" size="large" severity="success" onClick={() => undefined} />
          <small>{x('checkOfferText')}</small>
        </div>
        <Card title={x('relatedExams')}>
          <List variant="no-border" label={x('relatedExams')}>
            {POSITIONS.slice(1, 3).map((p) => (
              <ListItem key={p.id} icon="landmark" title={p.exam}>
                {x(`role${p.role}`)}
              </ListItem>
            ))}
          </List>
        </Card>
        <p className="demo-exam-note">{x('materialDisclaimer')}</p>
      </div>
    </SiteSection>
  );
}
