import { useSyncExternalStore } from 'react';

// CLMS sample data (student area). Fixed: the same screens every time (the visual test freezes
// the clock). Texts are dictionary keys (pages.clms.texts.* and, for course names,
// pages.siteCourses.texts.c*), translated on the screen.

export const STUDENT = { name: 'Gabrielly Ribeiro da Silva', first: 'Gabrielly', email: 'gabrielly@exemplo.com' };
export const INSTRUCTOR = 'Cesar Szpak';

export type CourseStatus = 'active' | 'archived' | 'discontinued';

export interface Enrollment {
  id: string;
  /** pages.siteCourses.texts.<titleKey> */
  titleKey: string;
  batch: number;
  status: CourseStatus;
  hours: number;
  total: number;
  /** Lessons watched (courses without detailed lessons). */
  done: number;
  badge?: 'free' | 'awaitingPayment';
  /** Certificate: issued on that date, or the course finished and waits for the person's details. */
  certificate?: { issued?: string };
}

export const ENROLLMENTS: Enrollment[] = [
  { id: 'c1', titleKey: 'c1', batch: 4, status: 'active', hours: 4, total: 14, done: 0, badge: 'free' },
  { id: 'c2', titleKey: 'c2', batch: 2, status: 'active', hours: 32, total: 30, done: 9 },
  { id: 'c3', titleKey: 'c3', batch: 1, status: 'active', hours: 24, total: 18, done: 18, certificate: { issued: '2026-10-14' } },
  { id: 'c7', titleKey: 'c7', batch: 2, status: 'active', hours: 22, total: 20, done: 20, certificate: {} },
  { id: 'c4', titleKey: 'c4', batch: 3, status: 'active', hours: 18, total: 16, done: 0, badge: 'awaitingPayment' },
  { id: 'c5', titleKey: 'c5', batch: 1, status: 'archived', hours: 20, total: 24, done: 6 },
  { id: 'c8', titleKey: 'c8', batch: 1, status: 'discontinued', hours: 16, total: 12, done: 4 },
];

/** Modules and lessons of the detailed course (c1): ids, title keys and minutes. */
export const MODULES: { id: string; lessons: [string, number][] }[] = [
  { id: 'mIntro', lessons: [['l1', 4], ['l2', 6]] },
  { id: 'mLogin', lessons: [['l3', 9], ['l4', 12], ['l5', 8], ['l6', 11], ['l7', 16], ['l8', 13]] },
  { id: 'mLayout', lessons: [['l9', 10], ['l10', 14], ['l11', 15]] },
  { id: 'mDb', lessons: [['l12', 12], ['l13', 17], ['l14', 14]] },
];

export const LESSON_IDS: string[] = MODULES.flatMap((m) => m.lessons.map(([id]) => id));
export const minutesOf = (id: string) => MODULES.flatMap((m) => m.lessons).find(([l]) => l === id)?.[1] ?? 0;
export const moduleOf = (id: string) => MODULES.find((m) => m.lessons.some(([l]) => l === id))!.id;

export interface Question {
  id: string;
  /** Title/text: a dictionary key (sample) or the text the person typed. */
  title: string;
  text: string;
  typed?: boolean;
  author: string;
  /** Hours before "now". */
  hoursAgo: number;
  lesson?: string;
  attachment?: string;
  answers: { id: string; text: string; typed?: boolean; author: string; hoursAgo: number; instructor?: boolean }[];
}

const QUESTIONS: Question[] = [
  {
    id: 'q1',
    title: 'q1',
    text: 'q1Text',
    author: 'Ana Souza',
    hoursAgo: 52,
    lesson: 'l4',
    attachment: 'erro-composer.png',
    answers: [
      { id: 'a1', text: 'q1A1', author: INSTRUCTOR, hoursAgo: 30, instructor: true },
      { id: 'a2', text: 'q1A2', author: 'Ana Souza', hoursAgo: 28 },
    ],
  },
  { id: 'q2', title: 'q2', text: 'q2Text', author: 'Bruno Lima', hoursAgo: 3, lesson: 'l4', answers: [] },
  { id: 'q3', title: 'q3', text: 'q3Text', author: 'Carla Mendes', hoursAgo: 120, lesson: 'l8', answers: [{ id: 'a3', text: 'q3A1', author: INSTRUCTOR, hoursAgo: 110, instructor: true }] },
  { id: 'q4', title: 'q4', text: 'q4Text', author: 'Diego Alves', hoursAgo: 200, lesson: 'l6', answers: [{ id: 'a4', text: 'q4A1', author: INSTRUCTOR, hoursAgo: 190, instructor: true }] },
];

// ---------- state shared by the screens (a real system would read it from the server) ----------

interface State {
  courseId: string;
  current: string;
  watched: string[];
  status: Record<string, CourseStatus>;
  questions: Question[];
  topic: string;
  termsAccepted: boolean;
  issued: Record<string, string>;
}

let state: State = {
  courseId: 'c1',
  current: 'l4',
  watched: ['l1', 'l2', 'l3'],
  status: Object.fromEntries(ENROLLMENTS.map((e) => [e.id, e.status])),
  questions: QUESTIONS,
  topic: 'q1',
  termsAccepted: false,
  issued: {},
};
const listeners = new Set<() => void>();
const change = (f: (s: State) => Partial<State>) => {
  state = { ...state, ...f(state) };
  listeners.forEach((l) => l());
};

export function useClms() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

let seq = 0;
export const clmsActions = {
  openCourse: (courseId: string) => change(() => ({ courseId })),
  openLesson: (current: string) => change(() => ({ current })),
  setWatched: (id: string, on: boolean) => change((s) => ({ watched: on ? [...new Set([...s.watched, id])] : s.watched.filter((w) => w !== id) })),
  resetCourse: () => change(() => ({ watched: [] })),
  setStatus: (courseId: string, status: CourseStatus) => change((s) => ({ status: { ...s.status, [courseId]: status } })),
  openTopic: (topic: string) => change(() => ({ topic })),
  ask: (q: Omit<Question, 'id' | 'answers' | 'hoursAgo' | 'author' | 'typed'>) => {
    const id = `n${++seq}`;
    change((s) => ({ questions: [{ ...q, id, typed: true, author: STUDENT.name, hoursAgo: 0, answers: [] }, ...s.questions] }));
    return id;
  },
  answer: (questionId: string, text: string) =>
    change((s) => ({
      questions: s.questions.map((q) => (q.id === questionId ? { ...q, answers: [...q.answers, { id: `r${++seq}`, text, typed: true, author: STUDENT.name, hoursAgo: 0 }] } : q)),
    })),
  acceptTerms: () => change(() => ({ termsAccepted: true })),
  issue: (courseId: string, date: string) => change((s) => ({ issued: { ...s.issued, [courseId]: date } })),
};

/** Lessons watched of a course: the detailed one counts the state; the others, the fixed number. */
export const doneOf = (e: Enrollment, watched: string[]) => (e.id === 'c1' ? watched.length : e.done);
export const totalOf = (e: Enrollment) => (e.id === 'c1' ? LESSON_IDS.length : e.total);

/** Links a lesson can have (registered in the admin): text keys, address, icon; `partner` = sponsored. */
export const LINKS = {
  hosting: { title: 'linkHosting', text: 'linkHostingText', href: 'https://exemplo.com/hospedagem', icon: 'globe', partner: true },
  composerDocs: { title: 'linkComposerDocs', host: 'getcomposer.org', href: 'https://getcomposer.org/doc/', icon: 'file-text' },
  xampp: { title: 'linkXampp', host: 'apachefriends.org', href: 'https://www.apachefriends.org/', icon: 'download' },
  laravelDocs: { title: 'linkLaravelDocs', host: 'laravel.com', href: 'https://laravel.com/docs', icon: 'file-text' },
} as const;

/**
 * Lessons whose video is on Vimeo (the rest are files on S3): each lesson chooses. In the demo
 * the Vimeo ones use a stand-in of Vimeo's player (media/vimeo-player.html), without internet.
 */
export const VIMEO_LESSONS: string[] = ['l2', 'l5', 'l10'];

/** Materials of each lesson: source code (not every lesson has it) and its links. */
export const MATERIALS: Record<string, { source?: boolean; links?: (keyof typeof LINKS)[] }> = {
  l3: { links: ['xampp', 'hosting'] },
  l4: { source: true, links: ['composerDocs', 'hosting'] },
  l7: { source: true, links: ['laravelDocs'] },
  l8: { source: true },
  l9: { source: true, links: ['hosting'] },
  l12: { source: true, links: ['laravelDocs'] },
};
