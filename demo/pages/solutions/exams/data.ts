import { useSyncExternalStore } from 'react';

// Sample data of the exams solution (logged-in area of the candidate). Fixed: the same
// screens every time (the visual test freezes the clock). Texts are dictionary keys
// (pages.examsApp.texts.*), translated on the screen; proper names (people, exams) are not.

export const CANDIDATE = { name: 'Marina Duarte', first: 'Marina', email: 'marina.duarte@exemplo.com', alias: 'marinad', reviews: 1284 };

/** "Today" of the sample (charts, dates): fixed, so the screenshots don't change. */
export const TODAY = '2026-12-09';

export type Plan = 'free' | 'basic' | 'premium';

/** Exams the candidate registered (position_users): role key + exam (proper name). */
export interface MyExam {
  id: string;
  role: string;
  exam: string;
}

export const MY_EXAMS: MyExam[] = [
  { id: 'p2', role: 'roleAnalyst', exam: 'Prefeitura de Itaquara 2026' },
  { id: 'p3', role: 'roleAccounting', exam: 'Saneamento 2026' },
  { id: 'p1', role: 'roleAuditor', exam: 'TCE 2026' },
];

/** "Últimos concursos" of the dashboard: every role with a ranking open in the system. */
export const LATEST_EXAMS: MyExam[] = [
  { id: 'l1', role: 'roleAnalyst', exam: 'Prefeitura de Itaquara 2026' },
  { id: 'l2', role: 'roleTeacher', exam: 'Prefeitura de Itaquara 2026' },
  { id: 'l3', role: 'roleAccounting', exam: 'Saneamento 2026' },
  { id: 'l4', role: 'roleAuditor', exam: 'TCE 2026' },
  { id: 'l5', role: 'roleNurse', exam: 'Universidade Estadual 2026' },
  { id: 'l6', role: 'roleAgent', exam: 'Concurso Unificado 2026' },
  { id: 'l7', role: 'roleTechnician', exam: 'Agência Reguladora 2027' },
  { id: 'l8', role: 'roleAssistant', exam: 'Câmara de Vale Verde 2026' },
];

/** Role categories the search of "Cadastrar concurso" finds (position_categories). */
export const ROLE_CATEGORIES = ['roleAnalyst', 'roleAccounting', 'roleAuditor', 'roleTeacher', 'roleNurse', 'roleAgent', 'roleTechnician', 'roleAssistant'];

/* ---------------- structure of the exam (Analista administrativo, Prefeitura de Itaquara) ---------------- */

/** Subjects (exam_modules): acronym, name key, questions, points per question, penalty and cut. */
export interface Module {
  id: string;
  acronym: string;
  name: string;
  questions: number;
  points: number;
  penalty: number | null;
  /** Mode "Por disciplina": own cut. */
  cut: number | null;
  /** Mode "Por bloco": the group it sums into. */
  group: string | null;
}

export const MODULES: Module[] = [
  { id: 'm1', acronym: 'LP', name: 'modPortuguese', questions: 10, points: 1, penalty: null, cut: 5, group: 'g1' },
  { id: 'm2', acronym: 'RL', name: 'modLogic', questions: 10, points: 1, penalty: null, cut: null, group: 'g1' },
  { id: 'm3', acronym: 'INF', name: 'modComputing', questions: 10, points: 1, penalty: null, cut: null, group: 'g1' },
  { id: 'm4', acronym: 'CE', name: 'modSpecific', questions: 20, points: 2, penalty: 0.5, cut: 24, group: 'g2' },
];

export const MAX_SCORE = MODULES.reduce((s, m) => s + m.questions * m.points, 0);
export const QUESTIONS = MODULES.reduce((s, m) => s + m.questions, 0);

export interface ModuleGroup {
  id: string;
  name: string;
  cut: number | null;
}

export const GROUPS: ModuleGroup[] = [
  { id: 'g1', name: 'groupBasic', cut: 15 },
  { id: 'g2', name: 'groupSpecific', cut: 24 },
];

/** Stages → exams → booklets of the role (position_stages, exams, exam_booklet_types). */
export interface Stage {
  id: string;
  order: number;
  name: string;
  active: boolean;
  exams: { id: string; name: string; active: boolean; booklets: { id: string; order: number; name: string; active: boolean }[] }[];
}

export const STAGES: Stage[] = [
  {
    id: 's1',
    order: 1,
    name: 'stageObjective',
    active: true,
    exams: [
      {
        id: 'e1',
        name: 'examMorning',
        active: true,
        booklets: [
          { id: 'b1', order: 1, name: 'bookletWhite', active: true },
          { id: 'b2', order: 2, name: 'bookletYellow', active: true },
          { id: 'b3', order: 3, name: 'bookletBlue', active: false },
        ],
      },
    ],
  },
  { id: 's2', order: 2, name: 'stageTitles', active: false, exams: [] },
];

/** Competition types of the stage (tabs of the ranking): acronym and name key. */
export const COMPETITIONS = [
  { id: 'ac', acronym: 'AC', name: 'compBroad' },
  { id: 'pcd', acronym: 'PcD', name: 'compDisabled' },
  { id: 'pn', acronym: 'PN', name: 'compBlack' },
] as const;
export type Competition = (typeof COMPETITIONS)[number]['id'];

/* ---------------- ranking ---------------- */

const NAMES = [
  'Ana Ribeiro', 'Bruno Carvalho', 'Carla Mendes', 'Diego Martins', 'Elisa Rocha', 'Fábio Nunes', 'Gabriela Lima', 'Henrique Dias',
  'Isabela Costa', 'João Pereira', 'Karina Alves', 'Lucas Farias', 'Natália Gomes', 'Otávio Barros', 'Paula Teixeira', 'Rafael Moura',
  'Sabrina Lopes', 'Tiago Freitas', 'Vanessa Prado', 'William Souza',
];

export const PARTICIPANTS: Record<Competition, number> = { ac: 1326, pcd: 64, pn: 212 };
export const ENROLLED = 12480;
/** The candidate's place in the broad competition (the only tab she's in). */
export const OWN_POSITION = 12;
export const RANKING_SIZE = 20;

export interface ModuleScore {
  points: number;
  hits: number;
  errors: number;
  blank: number;
  percent: number;
}

export interface RankingRow {
  position: number;
  name: string;
  own: boolean;
  total: number;
  modules: ModuleScore[];
  /** Subject that failed the minimum score (the row turns red, the cell stronger). */
  reproved?: string;
}

/** Scores fall with the position; small variations keep the subjects different. */
function scoreOf(position: number, salt: number): ModuleScore[] {
  return MODULES.map((m, mi) => {
    const skill = 0.95 - position * 0.0005 - ((position * (mi + 3) + salt * 2 + mi) % 6) * 0.045;
    const hits = Math.max(0, Math.min(m.questions, Math.round(m.questions * skill)));
    const blank = (position + mi + salt) % 4 === 0 && hits < m.questions ? 1 : 0;
    const errors = m.questions - hits - blank;
    const points = Math.max(0, hits * m.points - errors * (m.penalty ?? 0));
    return { points, hits, errors, blank, percent: (points / (m.questions * m.points)) * 100 };
  });
}

/** Scores of the candidate failed by the minimum score: 53 in total, 23 of 24 in CE. */
const REPROVED: ModuleScore[] = [
  { points: 10, hits: 10, errors: 0, blank: 0, percent: 100 },
  { points: 10, hits: 10, errors: 0, blank: 0, percent: 100 },
  { points: 10, hits: 10, errors: 0, blank: 0, percent: 100 },
  { points: 23, hits: 13, errors: 6, blank: 1, percent: 57.5 },
];

/** One page of the ranking of a competition type: sorted by total, with fixed names. */
export function rankingPage(competition: Competition, page: number): RankingRow[] {
  const salt = { ac: 0, pcd: 3, pn: 1 }[competition];
  const total = PARTICIPANTS[competition];
  const offset = (page - 1) * RANKING_SIZE;
  const rows = Array.from({ length: Math.max(0, Math.min(RANKING_SIZE, total - offset)) }, (_, i) => {
    const modules = scoreOf(offset + i + 1, salt);
    return { modules, total: modules.reduce((s, m) => s + m.points, 0) };
  }).sort((a, b) => b.total - a.total);
  return rows.map((r, i) => {
    const position = offset + i + 1;
    const own = competition === 'ac' && position === OWN_POSITION;
    // the last one of the first page: good total, but below the cut of Conhecimentos específicos (24)
    const reproved = competition === 'ac' && position === RANKING_SIZE ? 'm4' : undefined;
    const modules = reproved ? REPROVED : r.modules;
    return {
      position,
      name: own ? CANDIDATE.name : NAMES[(position - 1 + salt * 7) % NAMES.length],
      own,
      total: modules.reduce((s, m) => s + m.points, 0),
      modules,
      reproved,
    };
  });
}

/** Free: delayed ranking, open only within ±5 places of the candidate. */
export const FREE_WINDOW = 5;
/** Basic: detailed views per month. */
export const BASIC_CAP = 7;
export const BASIC_USED = 3;

/* ---------------- flashcards ---------------- */

export interface Deck {
  id: string;
  title: string;
  cards: number;
  children?: number;
  ai?: boolean;
  /** Public decks: where they are (parent deck) and how much is open to the candidate. */
  path?: string;
  preview?: boolean;
}

export const MY_DECKS: Deck[] = [
  { id: 'd1', title: 'deckActs', cards: 48, children: 3 },
  { id: 'd2', title: 'deckCrase', cards: 36, ai: true },
  { id: 'd3', title: 'deckLogic', cards: 22 },
];

export const PUBLIC_DECKS: Deck[] = [
  { id: 'pd1', title: 'deckLaw8112', cards: 120, children: 3, path: 'pathLegislation' },
  { id: 'pd2', title: 'deckConstitution', cards: 95, children: 2, path: 'pathLegislation', preview: true },
  { id: 'pd3', title: 'deckProcurement', cards: 80, path: 'pathLegislation', ai: true },
  { id: 'pd4', title: 'deckExcel', cards: 40, path: 'pathComputing' },
  { id: 'pd5', title: 'deckBudget', cards: 64, path: 'pathFinance', preview: true },
  { id: 'pd6', title: 'deckEthics', cards: 30, path: 'pathLegislation', ai: true },
  { id: 'pd7', title: 'deckSecurity', cards: 52, path: 'pathComputing' },
];

export const SUBDECKS = [
  { id: 'sd1', title: 'subConcept', cards: 20, due: 5 },
  { id: 'sd2', title: 'subRevocation', cards: 16, due: 4 },
  { id: 'sd3', title: 'subCaseLaw', cards: 12, due: 0, locked: 'Standard' },
];

/** Cards of the studied deck: front, back and (some) hint keys. */
export const CARDS = [
  { id: 'c1', front: 'card1Front', back: 'card1Back', hint: 'card1Hint' },
  { id: 'c2', front: 'card2Front', back: 'card2Back' },
  { id: 'c3', front: 'card3Front', back: 'card3Back', hint: 'card3Hint' },
  { id: 'c4', front: 'card4Front', back: 'card4Back' },
];

/** Buttons of the answer: rating and when the card comes back. */
export const RATINGS = [
  { id: 'again', label: 'again', next: 'nextAgain', severity: 'danger' },
  { id: 'hard', label: 'hard', next: 'nextHard', severity: 'warning' },
  { id: 'good', label: 'good', next: 'nextGood', severity: 'success' },
  { id: 'easy', label: 'easy', next: 'nextEasy', severity: 'info' },
] as const;

/** Statistics: reviews and minutes in the last 30 days, retention by week and the forecast. */
export const DAILY_REVIEWS = [12, 18, 0, 25, 30, 22, 14, 0, 0, 28, 35, 31, 20, 16, 24, 0, 19, 27, 33, 38, 29, 21, 0, 17, 26, 32, 40, 36, 30, 22];
export const DAILY_MINUTES = [3, 4, 0, 6, 7, 5, 3, 0, 0, 6, 8, 7, 5, 4, 5, 0, 4, 6, 7, 9, 7, 5, 0, 4, 6, 7, 9, 8, 7, 18];
export const WEEKLY_RETENTION: (number | null)[] = [72, 75, null, 78, 81, 80, 84, 86];
export const FORECAST = [12, 9, 14, 6, 11, 8, 3, 10, 7, 5, 9, 4, 6, 2];
export const SLOWEST = [
  { front: 'card3Front', seconds: 41, answers: 6 },
  { front: 'card1Front', seconds: 33, answers: 9 },
  { front: 'card4Front', seconds: 27, answers: 4 },
];

/** `aaaa-mm-dd` of `days` days from TODAY (negative = before). */
export function dayFrom(days: number) {
  const d = new Date(`${TODAY}T12:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/* ---------------- account ---------------- */

export const POINTS = 1240;
export const ACTIVE_GRANT = { role: 'Basic', until: '2027-01-15', source: 'points' as const };
export const QUEUED_GRANTS = [{ role: 'Standard', days: 30, source: 'coupon' as const }];

export const PRICES = [
  { id: 'pr1', role: 'Basic', days: 30, cost: 600 },
  { id: 'pr2', role: 'Standard', days: 30, cost: 900, promo: true },
  { id: 'pr3', role: 'Premium', days: 30, cost: 1500 },
  { id: 'pr4', role: 'Standard', days: 180, cost: 4800 },
];

export type ReferralStatus = 'credited' | 'rejected' | 'awaiting' | 'review';
export const REFERRALS: { name: string; date: string; status: ReferralStatus }[] = [
  { name: 'Lucas Farias', date: '2026-11-28', status: 'credited' },
  { name: 'Paula Teixeira', date: '2026-12-02', status: 'awaiting' },
  { name: 'Otávio Barros', date: '2026-12-05', status: 'review' },
  { name: 'Sabrina Lopes', date: '2026-10-19', status: 'rejected' },
];

export const REDEMPTIONS = [
  { date: '2026-12-01T09:42', role: 'Basic', days: 30, points: 600 },
  { date: '2026-10-31T18:15', role: 'Basic', days: 30, points: 600 },
];

export const REFERRAL_LINK = `https://exemplo.com.br/r/${CANDIDATE.alias}`;

// ---------- state shared by the screens (a real system would read it from the server) ----------

interface State {
  plan: Plan;
  myExams: MyExam[];
  favorites: string[];
  stages: Stage[];
  modules: Module[];
  groups: ModuleGroup[];
  mode: 'whole' | 'subject' | 'block';
  answers: Record<number, string>;
  /** Cards answered in the study session (the queue moves on). */
  studied: number;
  points: number;
}

/** Filled answer sheet: the first 32 questions, the rest blank (still to type). */
const SHEET = 'BDACEBADCBEACDBADCEBACDEBDACBEAD';

let state: State = {
  plan: 'basic',
  myExams: MY_EXAMS,
  favorites: ['pd1'],
  stages: STAGES,
  modules: MODULES,
  groups: GROUPS,
  mode: 'block',
  answers: Object.fromEntries([...SHEET].map((c, i) => [i + 1, c])),
  studied: 0,
  points: POINTS,
};
const listeners = new Set<() => void>();
const change = (f: (s: State) => Partial<State>) => {
  state = { ...state, ...f(state) };
  listeners.forEach((l) => l());
};

export function useExamsState() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

let seq = 0;
export const examsActions = {
  setPlan: (plan: Plan) => change(() => ({ plan })),
  addExam: (role: string) => change((s) => ({ myExams: [{ id: `n${++seq}`, role, exam: 'Prefeitura de Itaquara 2026' }, ...s.myExams] })),
  toggleFavorite: (id: string) => change((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
  setAnswer: (n: number, v: string) => change((s) => ({ answers: { ...s.answers, [n]: v } })),
  study: () => change((s) => ({ studied: s.studied + 1 })),
  restartStudy: () => change(() => ({ studied: 0 })),
  spend: (points: number) => change((s) => ({ points: s.points - points })),
  setMode: (mode: State['mode']) => change(() => ({ mode })),
  setModules: (modules: Module[]) => change(() => ({ modules })),
  setGroups: (groups: ModuleGroup[]) => change(() => ({ groups })),
  setStages: (stages: Stage[]) => change(() => ({ stages })),
};
