import { useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CpfField,
  Details,
  EmailField,
  EmptyState,
  FilterBar,
  Icon,
  LineChart,
  PageHeader,
  PasswordField,
  PermissionMatrix,
  RowAction,
  SelectField,
  Stat,
  StatGroup,
  Status,
  Table,
  TextField,
  useConfirm,
  useToast,
  type PermissionGroup,
  type PermissionValue,
} from '../../../../src';
import { CLMS } from './routes';
import { ENROLLMENTS, INSTRUCTOR, MODULES, useClms } from './data';
import { useX } from './Student';

type Navigate = (route: string) => void;

/* ---------------- data of the admin panel (fixed samples) ---------------- */

type RoleId = 'super' | 'admin' | 'support' | 'teacher' | 'student';
type UserStatus = 'on' | 'off' | 'pending';

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: RoleId;
  status: UserStatus;
  created: string;
}

const NAMES = [
  'Gabrielly Ribeiro da Silva', 'Cesar Szpak', 'Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Alves', 'Eduarda Costa', 'Felipe Rocha',
  'Giovana Martins', 'Henrique Dias', 'Isabela Freitas', 'João Pereira', 'Larissa Gomes', 'Marcos Vieira', 'Natália Ramos', 'Otávio Nunes',
  'Paula Teixeira', 'Rafael Moreira', 'Sabrina Lopes', 'Tiago Barros', 'Úrsula Pinto', 'Vinícius Cardoso', 'Yasmin Correia', 'Wagner Duarte',
];
const ROLE_OF: RoleId[] = ['student', 'super', 'student', 'student', 'support', 'student', 'teacher', 'student', 'admin', 'student', 'student', 'student'];
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const USERS: AdminUser[] = NAMES.map((name, i) => ({
  id: 1041 - i,
  name,
  email: `${plain(name).split(' ')[0]}.${plain(name).split(' ').slice(-1)[0]}@exemplo.com`,
  role: ROLE_OF[i % ROLE_OF.length],
  status: i % 9 === 4 ? 'off' : i % 7 === 3 ? 'pending' : 'on',
  created: `2026-${String(11 - Math.floor(i / 4)).padStart(2, '0')}-${String(28 - ((i * 5) % 26)).padStart(2, '0')}`,
}));

const ROLES: { id: RoleId; key: string; locked?: boolean }[] = [
  { id: 'super', key: 'roleSuper', locked: true },
  { id: 'admin', key: 'roleAdmin' },
  { id: 'support', key: 'roleSupport' },
  { id: 'teacher', key: 'roleTeacher' },
  { id: 'student', key: 'roleStudent' },
];

const GROUPS: { id: string; key: string; perms: [string, string][] }[] = [
  { id: 'users', key: 'gUsers', perms: [['users.view', 'pView'], ['users.create', 'pCreate'], ['users.edit', 'pEdit'], ['users.delete', 'pDelete'], ['users.export', 'pExport']] },
  { id: 'courses', key: 'gCourses', perms: [['courses.view', 'pView'], ['courses.edit', 'pEdit'], ['forum.answer', 'pAnswer']] },
  { id: 'certificates', key: 'gCertificates', perms: [['certificates.view', 'pView'], ['certificates.issue', 'pIssue']] },
  { id: 'club', key: 'gClub', perms: [['club.view', 'pView'], ['club.points', 'pPoints']] },
  { id: 'articles', key: 'gArticles', perms: [['articles.edit', 'pEdit'], ['articles.publish', 'pPublish']] },
];

const INITIAL: PermissionValue = {
  admin: ['users.view', 'users.create', 'users.edit', 'users.export', 'courses.view', 'courses.edit', 'forum.answer', 'certificates.view', 'certificates.issue', 'club.view', 'club.points', 'articles.edit', 'articles.publish'],
  support: ['users.view', 'users.edit', 'courses.view', 'forum.answer', 'certificates.view', 'certificates.issue', 'club.view'],
  teacher: ['courses.view', 'courses.edit', 'forum.answer', 'articles.edit'],
  student: [],
};
let savedPermissions = INITIAL;

const STATUS_SEV = { on: 'success', off: 'neutral', pending: 'warning' } as const;

/* ---------------- Dashboard ---------------- */

export function AdminDashboard({ navigate }: { navigate: Navigate }) {
  const { x, date } = useX();
  const { questions } = useClms();
  const open = questions.filter((q) => !q.answers.length);
  const months = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
  const paid = [42, 51, 47, 63, 71, 38];
  const free = [88, 94, 120, 112, 135, 64];
  return (
    <div className="demo-stack">
      <PageHeader title={x('adminDashboard')} icon="settings" breadcrumb>
        {x('adminHello')}
      </PageHeader>
      <StatGroup>
        <Stat label={x('activeStudents')} icon="user" color="var(--chart-1)" value={1284} change={6.2} description={x('vsLastMonth')} onClick={() => navigate(CLMS.users)} />
        <Stat label={x('enrollmentsMonth')} icon="plus" color="var(--success-solid)" value={206} change={12.5} description={x('vsLastMonth')} />
        <Stat label={x('certificatesIssued')} icon="file-text" color="var(--chart-3)" value={57} change={-3.4} description={x('vsLastMonth')} />
        <Stat label={x('openQuestions')} icon="message-square" color="var(--warning-solid)" value={open.length} description={x('waitingAnswer')} />
      </StatGroup>
      <div className="clms-grid clms-grid--admin">
        <Card>
          <LineChart
            title={x('enrollmentsChart')}
            description={x('enrollmentsChartText')}
            data={months.map((m, i) => ({ month: m, paid: paid[i], free: free[i] }))}
            xAxis={{ key: 'month', type: 'date', label: x('month') }}
            series={[
              { key: 'free', label: x('freeEnrollments'), color: 'var(--chart-2)' },
              { key: 'paid', label: x('paid'), color: 'var(--chart-1)' },
            ]}
            area
            height={260}
          />
        </Card>
        <Card title={x('waitingAnswer')} noBodyPadding footer={<Button label={x('seeAll')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navigate(CLMS.forum)} />}>
          {open.length ? (
            <ul className="clms-rows">
              {open.map((q) => (
                <li key={q.id}>
                  <Avatar name={q.author} size="2rem" />
                  <span className="clms-row-text">
                    <strong>{q.typed ? q.title : x(q.title)}</strong>
                    <small>{q.author}</small>
                  </span>
                  <Button label={x('answerNow')} size="small" appearance="soft" onClick={() => navigate(CLMS.forum)} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={x('noTopics')} icon="circle-check" />
          )}
        </Card>
      </div>
      <Card title={x('latestUsers')} noBodyPadding footer={<Button label={x('seeAll')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navigate(CLMS.users)} />}>
        <ul className="clms-rows">
          {USERS.slice(0, 5).map((u) => (
            <li key={u.id}>
              <Avatar name={u.name} size="2rem" />
              <span className="clms-row-text">
                <strong>{u.name}</strong>
                <small>{u.email}</small>
              </span>
              <span className="clms-note">{date(u.created)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/* ---------------- Usuários ---------------- */

const EMPTY = { q: '', role: null as RoleId | null, status: null as UserStatus | null };

export function Users({ navigate }: { navigate: Navigate }) {
  const { x, date } = useX();
  const toast = useToast();
  const confirm = useConfirm();
  const [draft, setDraft] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [removed, setRemoved] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const roleName = (r: RoleId) => x(ROLES.find((y) => y.id === r)!.key);
  const statusName = (s: UserStatus) => x(s === 'pending' ? 'pending' : s);
  const list = useMemo(
    () =>
      USERS.filter((u) => !removed.includes(u.id))
        .filter((u) => !applied.q || plain(`${u.name} ${u.email}`).includes(plain(applied.q)))
        .filter((u) => !applied.role || u.role === applied.role)
        .filter((u) => !applied.status || u.status === applied.status),
    [applied, removed],
  );
  const search = (f = draft) => {
    setDraft(f);
    setApplied(f);
    setPage(1);
  };
  const chips = [
    applied.q && { field: 'q', label: `${x('name')}: ${applied.q}`, onRemove: () => search({ ...applied, q: '' }) },
    applied.role && { field: 'role', label: `${x('role')}: ${roleName(applied.role)}`, onRemove: () => search({ ...applied, role: null }) },
    applied.status && { field: 'status', label: `${x('statusLabel')}: ${statusName(applied.status)}`, onRemove: () => search({ ...applied, status: null }) },
  ].filter(Boolean) as { field: string; label: string; onRemove: () => void }[];

  const csv = () => {
    const rows = [['ID', x('name'), x('email'), x('role'), x('statusLabel'), x('createdAt')], ...list.map((u) => [u.id, u.name, u.email, roleName(u.role), statusName(u.status), date(u.created)])];
    const url = URL.createObjectURL(new Blob(['﻿', rows.map((r) => r.map((c) => `"${c}"`).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'usuarios.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(x('csvGenerated'), a.download);
  };

  return (
    <div className="demo-stack">
      <PageHeader
        title={x('users')}
        icon="user"
        breadcrumb
        actions={
          <>
            <Button label={x('pdf')} icon="file-text" appearance="outline" severity="secondary" onClick={() => toast.info(x('pdfGenerated'), x('usersFound', { n: list.length }))} />
            <Button label={x('csv')} icon="download" appearance="outline" severity="secondary" onClick={csv} />
            <Button label={x('new')} icon="plus" onClick={() => navigate(CLMS.newUser)} />
          </>
        }
      >
        {x('usersText')}
      </PageHeader>
      <FilterBar onSearch={() => search()} onClear={() => search(EMPTY)} changed={JSON.stringify(draft) !== JSON.stringify(applied)} applied={chips}>
        <TextField variant="inline" label={x('name')} placeholder={x('searchUsers')} value={draft.q} onChange={(q) => setDraft({ ...draft, q })} />
        <SelectField variant="inline" label={x('role')} placeholder={x('anyRole')} clearButton value={draft.role} onChange={(role) => setDraft({ ...draft, role: role as RoleId | null })} options={ROLES.map((r) => ({ value: r.id, label: x(r.key) }))} />
        <SelectField
          variant="inline"
          label={x('statusLabel')}
          placeholder={x('anyStatus')}
          clearButton
          value={draft.status}
          onChange={(status) => setDraft({ ...draft, status: status as UserStatus | null })}
          options={(['on', 'off', 'pending'] as const).map((s) => ({ value: s, label: statusName(s) }))}
        />
      </FilterBar>
      <Table
        label={x('users')}
        rows={list.slice((page - 1) * 10, page * 10)}
        getRowKey={(u) => u.id}
        onRowClick={() => navigate(CLMS.user)}
        columns={[
          { field: 'id', label: 'ID', width: '5rem' },
          {
            field: 'name',
            label: x('name'),
            render: (u) => (
              <span className="clms-user">
                <Avatar name={u.name} size="2rem" />
                <span className="clms-row-text">
                  <strong>{u.name}</strong>
                  <small>{u.email}</small>
                </span>
              </span>
            ),
          },
          { field: 'role', label: x('role'), format: (_v, u) => roleName(u.role) },
          { field: 'status', label: x('statusLabel'), render: (u) => <Status label={statusName(u.status)} severity={STATUS_SEV[u.status]} /> },
          { field: 'created', label: x('createdAt'), width: '8rem', format: (_v, u) => date(u.created) },
        ]}
        actions={(u) => (
          <>
            <RowAction icon="eye" label={x('view')} onClick={() => navigate(CLMS.user)} />
            <RowAction icon="pencil" label={x('edit')} severity="primary" onClick={() => navigate(CLMS.newUser)} />
            <RowAction
              icon="trash-2"
              label={x('delete')}
              severity="danger"
              onClick={async () => {
                if (!(await confirm.remove({ title: x('deleteTitle', { name: u.name }), message: x('deleteText') }))) return;
                setRemoved((r) => [...r, u.id]);
                toast.success(x('deleted'), u.name);
              }}
            />
          </>
        )}
        emptyTitle={x('noResults')}
        emptyDescription={x('noResultsText')}
        emptyIcon="search"
        pagination={list.length > 10 ? { total: list.length, page, size: 10, onPageChange: setPage } : undefined}
      />
    </div>
  );
}

export function UserDetail({ navigate }: { navigate: Navigate }) {
  const { x, course, date } = useX();
  const u = USERS[0];
  const money = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);
  return (
    <div className="demo-stack">
      <PageHeader
        title={u.name}
        icon="user"
        breadcrumb
        actions={
          <>
            <Button label={x('users')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(CLMS.users)} />
            <Button label={x('edit')} icon="pencil" onClick={() => navigate(CLMS.newUser)} />
          </>
        }
      >
        {u.email}
      </PageHeader>
      <div className="clms-grid clms-grid--2">
        <Card title={x('userData')}>
          <div className="clms-details">
            <Details label="ID" value={u.id} />
            <Details label={x('name')} value={u.name} />
            <Details label={x('email')} value={u.email} />
            <Details label={x('cpfLabel')} value="529.982.247-25" />
            <Details label={x('role')} value={x('roleStudent')} />
            <Details label={x('statusLabel')} value={<Status label={x('on')} severity="success" />} />
          </div>
        </Card>
        <Card title={x('clubMember')}>
          <div className="clms-details">
            <Details label={x('statusLabel')} value={<Badge color="success" appearance="soft" format="pill" label={x('on')} />} />
            <Details label={x('memberSince')} value={date('2024-03-12')} />
            <Details label={x('activePoints')} value="1.240" />
            <Details label={x('redeemedPoints')} value="800" />
          </div>
        </Card>
      </div>
      <Card title={x('enrolledCourses')} noBodyPadding>
        <Table
          label={x('enrolledCourses')}
          rows={ENROLLMENTS.slice(0, 5)}
          columns={[
            { field: 'titleKey', label: x('course'), featured: true, format: (_v, e) => course(e) },
            { field: 'batch', label: x('batchLabel'), format: (_v, e) => x('batch', { n: e.batch }) },
            {
              field: 'status',
              label: x('statusLabel'),
              render: (e) => (e.badge === 'awaitingPayment' ? <Status label={x('awaitingPayment')} severity="warning" /> : e.done >= e.total ? <Status label={x('statusDone')} severity="success" /> : <Status label={x('statusActive')} severity="info" />),
            },
            { field: 'hours', label: x('amountPaid'), align: 'right', format: (_v, e) => (e.badge ? money(0) : money(e.hours * 9.9)) },
          ]}
        />
      </Card>
      <Card title={x('acceptedTerms')} noBodyPadding>
        <Table
          label={x('acceptedTerms')}
          rows={[
            { id: 3, title: x('termsTitle'), version: '3.0', at: '2026-11-06', current: true },
            { id: 2, title: x('termsTitle'), version: '2.1', at: '2025-02-10', current: false },
          ]}
          columns={[
            { field: 'version', label: x('version'), width: '6rem' },
            { field: 'title', label: x('termsTitle'), featured: true },
            { field: 'at', label: x('acceptedAt'), format: (v) => date(String(v)) },
            { field: 'current', label: x('statusLabel'), render: (r) => (r.current ? <Status label={x('current')} severity="success" /> : <Status label={x('previousVersion')} severity="neutral" />) },
          ]}
        />
      </Card>
    </div>
  );
}

export function UserForm({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const toast = useToast();
  const [f, setF] = useState({ name: '', email: '', cpf: '', nickname: '', role: 'student' as string | null, password: '', confirm: '' });
  const [tried, setTried] = useState(false);
  const req = (v: string) => (tried && !v.trim() ? x('fieldRequired') : undefined);
  const save = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!f.name.trim() || !f.email.trim() || !f.password || f.password !== f.confirm) return;
    toast.success(x('userCreated'), f.name);
    navigate(CLMS.users);
  };
  return (
    <div className="demo-stack">
      <PageHeader title={x('newUser')} icon="user" breadcrumb />
      <Card>
        <form className="clms-form clms-form--2" onSubmit={save} noValidate>
          <h3 className="clms-form-title">{x('userData')}</h3>
          <TextField label={x('name')} required value={f.name} onChange={(name) => setF({ ...f, name })} error={req(f.name)} autoFocus />
          <EmailField label={x('email')} required value={f.email} onChange={(email) => setF({ ...f, email })} error={req(f.email)} />
          <CpfField label={x('cpfLabel')} value={f.cpf} onChange={(cpf) => setF({ ...f, cpf })} />
          <TextField label={x('nickname')} value={f.nickname} onChange={(nickname) => setF({ ...f, nickname })} />
          <SelectField label={x('role')} value={f.role} onChange={(role) => setF({ ...f, role })} options={ROLES.map((r) => ({ value: r.id, label: x(r.key) }))} />
          <span />
          <h3 className="clms-form-title">{x('access')}</h3>
          <PasswordField label={x('password')} required strength autoComplete="new-password" value={f.password} onChange={(password) => setF({ ...f, password })} error={req(f.password)} />
          <PasswordField
            label={x('confirmPassword')}
            required
            autoComplete="new-password"
            value={f.confirm}
            onChange={(confirm) => setF({ ...f, confirm })}
            error={req(f.confirm) ?? (tried && f.confirm !== f.password ? x('passwordsDontMatch') : undefined)}
          />
          <div className="clms-form-actions clms-form-full">
            <Button label={x('cancel')} severity="secondary" appearance="outline" onClick={() => navigate(CLMS.users)} />
            <Button type="submit" label={x('save')} icon="check" />
          </div>
        </form>
      </Card>
    </div>
  );
}

/* ---------------- Papéis e permissões ---------------- */

export function Roles({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const total = GROUPS.reduce((s, g) => s + g.perms.length, 0);
  return (
    <div className="demo-stack">
      <PageHeader title={x('roles')} icon="shield-check" breadcrumb actions={<Button label={x('editPermissions')} icon="pencil" onClick={() => navigate(CLMS.permissions)} />}>
        {x('rolesText')}
      </PageHeader>
      <Table
        label={x('roles')}
        rows={ROLES}
        getRowKey={(r) => r.id}
        onRowClick={() => navigate(CLMS.permissions)}
        columns={[
          { field: 'key', label: x('name'), featured: true, format: (_v, r) => x(r.key) },
          { field: 'id', label: x('usersCount'), align: 'right', format: (_v, r) => String(r.id === 'student' ? 1238 : USERS.filter((u) => u.role === r.id).length) },
          { field: 'locked', label: x('permissionsCount'), align: 'right', format: (_v, r) => (r.locked ? String(total) : String((savedPermissions[r.id] ?? []).length)) },
        ]}
        actions={() => <RowAction icon="pencil" label={x('editPermissions')} severity="primary" onClick={() => navigate(CLMS.permissions)} />}
      />
    </div>
  );
}

export function Permissions() {
  const { x } = useX();
  const toast = useToast();
  const [value, setValue] = useState<PermissionValue>(savedPermissions);
  const changes = ROLES.reduce((n, r) => {
    const a = new Set(value[r.id] ?? []);
    const b = new Set(savedPermissions[r.id] ?? []);
    return n + [...a].filter((p) => !b.has(p)).length + [...b].filter((p) => !a.has(p)).length;
  }, 0);
  const groups: PermissionGroup[] = GROUPS.map((g) => ({ id: g.id, label: x(g.key), permissions: g.perms.map(([id, key]) => ({ id, label: x(key), description: id })) }));
  return (
    <div className="demo-stack">
      <PageHeader
        title={x('permissions')}
        icon="shield-check"
        breadcrumb
        actions={
          <>
            {changes > 0 && <span className="clms-note">{x('pendingChanges', { n: changes })}</span>}
            <Button label={x('discard')} appearance="outline" severity="secondary" disabled={!changes} onClick={() => setValue(savedPermissions)} />
            <Button
              label={x('save')}
              icon="check"
              disabled={!changes}
              onClick={() => {
                savedPermissions = value;
                setValue({ ...value });
                toast.success(x('saved'), x('pendingChanges', { n: changes }));
              }}
            />
          </>
        }
      >
        {x('permissionsText')}
      </PageHeader>
      <PermissionMatrix roles={ROLES.map((r) => ({ id: r.id, name: x(r.key), locked: r.locked }))} groups={groups} value={value} onChange={setValue} />
    </div>
  );
}

/* ---------------- Curso com módulos ---------------- */

interface EditModule {
  id: string;
  title: string;
  lessons: { id: string; title: string; minutes: number; video: boolean }[];
}

export function AdminCourse() {
  const { x, course } = useX();
  const toast = useToast();
  const [f, setF] = useState({ name: course(ENROLLMENTS[0]), subtitle: '', category: 'backend' as string | null, status: 'published' as string | null });
  const [modules, setModules] = useState<EditModule[]>(() =>
    MODULES.map((m) => ({ id: m.id, title: x(m.id), lessons: m.lessons.map(([id, min], i) => ({ id, title: x(id), minutes: min, video: !(m.id === 'mDb' && i === 2) })) })),
  );
  const [newModule, setNewModule] = useState('');
  const [newLesson, setNewLesson] = useState<Record<string, string>>({});
  const lessons = modules.reduce((s, m) => s + m.lessons.length, 0);
  // module order: up/down buttons (click and keyboard) or the drag handle
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const moveModule = (from: number, to: number) => {
    if (to < 0 || to >= modules.length || to === from) return;
    setModules((ms) => {
      const l = [...ms];
      const [m] = l.splice(from, 1);
      l.splice(to, 0, m);
      return l;
    });
    toast.success(x('moduleMoved'), modules[from].title);
  };
  // lesson order: same idea, and a lesson can go to another module
  const [lessonDrag, setLessonDrag] = useState<{ mi: number; li: number } | null>(null);
  const marked = useRef<HTMLElement | null>(null);
  const mark = (el: HTMLElement | null, cls = '') => {
    marked.current?.classList.remove('is-drop-before', 'is-drop-after');
    marked.current = el;
    if (el && cls) el.classList.add(cls);
  };
  const moveLesson = (from: { mi: number; li: number }, toMi: number, toLi: number) => {
    if (from.mi === toMi && (toLi === from.li || toLi === from.li + 1)) return;
    const lesson = modules[from.mi].lessons[from.li];
    setModules((ms) => {
      const l = ms.map((m) => ({ ...m, lessons: [...m.lessons] }));
      l[from.mi].lessons.splice(from.li, 1);
      l[toMi].lessons.splice(from.mi === toMi && toLi > from.li ? toLi - 1 : toLi, 0, lesson);
      return l;
    });
    toast.success(x('lessonMoved'), lesson.title);
  };
  /** Where a lesson lands: before or after the row under the pointer; past the rows, at the end. */
  const lessonTarget = (e: DragEvent<HTMLElement>, count: number) => {
    const tr = (e.target as HTMLElement).closest<HTMLElement>('tbody tr');
    if (!tr || !count) return { index: count, tr: null, after: true };
    const i = Array.from(tr.parentElement!.children).indexOf(tr);
    const r = tr.getBoundingClientRect();
    const after = e.clientY > r.top + r.height / 2;
    return { index: i + (after ? 1 : 0), tr, after };
  };
  const endDrag = () => {
    setDragFrom(null);
    setDragOver(null);
    setLessonDrag(null);
    mark(null);
  };
  const move = (mi: number, li: number, dir: -1 | 1) =>
    setModules((ms) =>
      ms.map((m, i) => {
        if (i !== mi) return m;
        const l = [...m.lessons];
        [l[li], l[li + dir]] = [l[li + dir], l[li]];
        return { ...m, lessons: l };
      }),
    );
  return (
    <div className="demo-stack">
      <PageHeader title={x('courseEdit')} icon="list" breadcrumb actions={<Button label={x('save')} icon="check" onClick={() => toast.success(x('courseSaved'), f.name)} />}>
        {INSTRUCTOR}
      </PageHeader>
      <Card title={x('courseData')}>
        <div className="clms-form clms-form--2">
          <TextField label={x('name')} required value={f.name} onChange={(name) => setF({ ...f, name })} />
          <TextField label={x('subtitle')} value={f.subtitle} onChange={(subtitle) => setF({ ...f, subtitle })} />
          <SelectField label={x('category')} required value={f.category} onChange={(category) => setF({ ...f, category })} options={[{ value: 'backend', label: x('catBackend') }, { value: 'frontend', label: x('catFrontend') }]} />
          <SelectField label={x('courseStatus')} required value={f.status} onChange={(status) => setF({ ...f, status })} options={[{ value: 'published', label: x('published') }, { value: 'draft', label: x('draft') }]} />
        </div>
      </Card>
      <div className="clms-section-head">
        <div>
          <h2>{x('modulesLessons')}</h2>
          <p className="clms-note">{x('modulesLessonsText', { modules: modules.length, lessons })}</p>
        </div>
        <form
          className="clms-inline-add"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newModule.trim()) return;
            setModules((ms) => [...ms, { id: `m${Date.now()}`, title: newModule.trim(), lessons: [] }]);
            toast.success(x('moduleAdded'), newModule.trim());
            setNewModule('');
          }}
        >
          <TextField aria-label={x('moduleName')} placeholder={x('moduleName')} value={newModule} onChange={setNewModule} />
          <Button type="submit" label={x('newModule')} icon="plus" appearance="outline" />
        </form>
      </div>
      {modules.map((m, mi) => (
        <div
          key={m.id}
          className={`clms-module${dragFrom === mi ? ' is-dragging' : ''}${dragOver === mi && dragFrom !== null && dragFrom !== mi ? (dragFrom < mi ? ' is-drop-after' : ' is-drop-before') : ''}`}
          onDragOver={(e) => {
            if (dragFrom === null) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (dragOver !== mi) setDragOver(mi);
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (dragFrom !== null) moveModule(dragFrom, mi);
            endDrag();
          }}
        >
        <Card
          title={
            <span className="clms-module-title">
              <span
                className="clms-drag"
                draggable
                role="img"
                aria-label={x('dragModule', { name: m.title })}
                title={x('dragModule', { name: m.title })}
                onDragStart={(e) => {
                  setDragFrom(mi);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', m.id);
                  const card = (e.currentTarget as HTMLElement).closest('.clms-module');
                  if (card) e.dataTransfer.setDragImage(card, 24, 24);
                }}
                onDragEnd={endDrag}
              >
                <Icon icon="grip-vertical" />
              </span>
              {`${mi + 1}. ${m.title}`}
            </span>
          }
          subtitle={x('modulesLessonsText', { modules: 1, lessons: m.lessons.length }).replace(/^1 [^·]+· /, '')}
          tools={
            <>
              <button type="button" className="kl-card-tool" disabled={mi === 0} aria-label={x('moduleUp', { name: m.title })} title={x('moduleUp', { name: m.title })} onClick={() => moveModule(mi, mi - 1)}>
                <Icon icon="arrow-up" />
              </button>
              <button type="button" className="kl-card-tool" disabled={mi === modules.length - 1} aria-label={x('moduleDown', { name: m.title })} title={x('moduleDown', { name: m.title })} onClick={() => moveModule(mi, mi + 1)}>
                <Icon icon="arrow-down" />
              </button>
            </>
          }
          noBodyPadding
          collapsible
        >
          <div
            className="clms-lesson-drop"
            onDragOver={(e) => {
              if (!lessonDrag) return;
              e.preventDefault();
              e.stopPropagation();
              e.dataTransfer.dropEffect = 'move';
              const t = lessonTarget(e, m.lessons.length);
              mark(t.tr, t.after ? 'is-drop-after' : 'is-drop-before');
            }}
            onDrop={(e) => {
              if (!lessonDrag) return;
              e.preventDefault();
              e.stopPropagation();
              moveLesson(lessonDrag, mi, lessonTarget(e, m.lessons.length).index);
              endDrag();
            }}
          >
          <Table
            label={m.title}
            rows={m.lessons}
            getRowKey={(l) => l.id}
            columns={[
              {
                field: 'title',
                label: x('lesson'),
                featured: true,
                render: (l) => (
                  <span className="clms-module-title">
                    <span
                      className="clms-drag"
                      draggable
                      role="img"
                      aria-label={x('dragLesson', { name: l.title })}
                      title={x('dragLesson', { name: l.title })}
                      onClick={(e) => e.stopPropagation()}
                      onDragStart={(e) => {
                        e.stopPropagation();
                        setLessonDrag({ mi, li: m.lessons.indexOf(l) });
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', l.id);
                        const row = (e.currentTarget as HTMLElement).closest('tr');
                        if (row) e.dataTransfer.setDragImage(row, 24, 20);
                      }}
                      onDragEnd={endDrag}
                    >
                      <Icon icon="grip-vertical" />
                    </span>
                    {l.title}
                  </span>
                ),
              },
              { field: 'minutes', label: x('duration'), width: '7rem', format: (v) => `${v} min` },
              { field: 'video', label: x('video'), width: '8rem', render: (l) => (l.video ? <Status label={x('videoOk')} severity="success" icon="circle-check" /> : <Status label={x('videoMissing')} severity="warning" icon="circle-alert" />) },
            ]}
            actions={(l) => {
              const li = m.lessons.indexOf(l);
              return (
                <>
                  <RowAction icon="arrow-up" label={x('moveUp', { name: l.title })} onClick={() => li > 0 && move(mi, li, -1)} />
                  <RowAction icon="arrow-down" label={x('moveDown', { name: l.title })} onClick={() => li < m.lessons.length - 1 && move(mi, li, 1)} />
                  <RowAction icon="trash-2" label={x('removeLesson', { name: l.title })} severity="danger" onClick={() => setModules((ms) => ms.map((y, i) => (i === mi ? { ...y, lessons: y.lessons.filter((z) => z.id !== l.id) } : y)))} />
                </>
              );
            }}
            emptyTitle={x('newLesson')}
            emptyIcon="play"
          />
          </div>
          <form
            className="clms-inline-add clms-inline-add--card"
            onSubmit={(e) => {
              e.preventDefault();
              const title = (newLesson[m.id] ?? '').trim();
              if (!title) return;
              setModules((ms) => ms.map((y, i) => (i === mi ? { ...y, lessons: [...y.lessons, { id: `l${Date.now()}`, title, minutes: 10, video: false }] } : y)));
              setNewLesson((n) => ({ ...n, [m.id]: '' }));
              toast.success(x('lessonAdded'), title);
            }}
          >
            <TextField aria-label={x('lessonTitle')} placeholder={x('lessonTitle')} value={newLesson[m.id] ?? ''} onChange={(v) => setNewLesson((n) => ({ ...n, [m.id]: v }))} />
            <Button type="submit" label={x('newLesson')} icon="plus" appearance="text" />
          </form>
        </Card>
        </div>
      ))}
    </div>
  );
}
