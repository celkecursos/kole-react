// Data only: the menu (demo/nav.ts) and the pages use the same routes.
const BASE = '/solutions/exams';

export const EXAMS = {
  dashboard: BASE,
  myExams: `${BASE}/my-exams`,
  newExam: `${BASE}/my-exams/new`,
  answers: `${BASE}/answers`,
  ranking: `${BASE}/ranking`,
  decks: `${BASE}/flashcards`,
  deck: `${BASE}/flashcards/deck`,
  study: `${BASE}/flashcards/study`,
  statistics: `${BASE}/flashcards/statistics`,
  club: `${BASE}/club`,
  plan: `${BASE}/plan`,
  profile: `${BASE}/profile`,
  stages: `${BASE}/manager/stages`,
  questions: `${BASE}/manager/questions`,
} as const;

export const isExams = (route: string) => route === BASE || route.startsWith(`${BASE}/`);
