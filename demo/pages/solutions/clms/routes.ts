// Data only: the menu (demo/nav.ts) and the pages use the same routes.
const BASE = '/solutions/clms';
const STUDENT = `${BASE}/student`;

export const CLMS = {
  student: STUDENT,
  course: `${STUDENT}/course`,
  lesson: `${STUDENT}/lesson`,
  forum: `${STUDENT}/forum`,
  topic: `${STUDENT}/forum/topic`,
  newQuestion: `${STUDENT}/forum/new`,
  certificates: `${STUDENT}/certificates`,
  certificateData: `${STUDENT}/certificate-data`,
  terms: `${STUDENT}/terms`,
  profile: `${STUDENT}/profile`,
  admin: `${BASE}/admin`,
  users: `${BASE}/admin/users`,
  user: `${BASE}/admin/users/show`,
  newUser: `${BASE}/admin/users/new`,
  roles: `${BASE}/admin/roles`,
  permissions: `${BASE}/admin/permissions`,
  adminCourse: `${BASE}/admin/course`,
  email: `${BASE}/email`,
  sequence: `${BASE}/email/sequence`,
  contacts: `${BASE}/email/contacts`,
  tags: `${BASE}/email/tags`,
  actions: `${BASE}/email/actions`,
  servers: `${BASE}/email/servers`,
  import: `${BASE}/import`,
  videos: `${BASE}/videos`,
  vimeo: `${BASE}/videos/vimeo`,
  s3: `${BASE}/videos/s3`,
} as const;

export type ClmsSystem = 'admin' | 'student' | 'email' | 'import' | 'videos';

export const isClms = (route: string) => route === BASE || route.startsWith(`${BASE}/`);

/** The system (panel) a route belongs to. */
export function systemOf(route: string): ClmsSystem {
  const part = route.slice(BASE.length + 1).split('/')[0];
  return (['admin', 'email', 'import', 'videos'] as const).find((s) => s === part) ?? 'student';
}
