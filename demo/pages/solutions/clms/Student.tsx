import { useState, type FormEvent } from 'react';
import {
  ArticleContent,
  AttachmentField,
  Avatar,
  Badge,
  Button,
  Card,
  CheckboxField,
  CourseCard,
  CpfField,
  Dialog,
  DropdownMenu,
  EmptyState,
  Icon,
  LessonList,
  PageHeader,
  PillFilter,
  Progress,
  QaList,
  SearchInput,
  SelectField,
  Stat,
  StatGroup,
  Table,
  TextareaField,
  TextField,
  VideoPlayer,
  relativeTime,
  useConfirm,
  useToast,
  type Attachment,
  type LessonModule,
  type QaQuestion,
} from '../../../../src';
import { useT } from '../../../i18n/useT';
import { CLMS } from './routes';
import { ENROLLMENTS, INSTRUCTOR, LESSON_IDS, LINKS, MATERIALS, MODULES, STUDENT, VIMEO_LESSONS, clmsActions, doneOf, minutesOf, totalOf, useClms, type CourseStatus, type Enrollment, type Question } from './data';

type Navigate = (route: string) => void;
const MEDIA = `${import.meta.env.BASE_URL}media/`;
const HOUR = 3_600_000;

/** Texts of the CLMS dictionary and the course names. */
export function useX() {
  const { t, language } = useT();
  const x = (k: string, v?: Record<string, string | number>) => t(`pages.clms.texts.${k}` as never, v as never);
  const course = (e: Enrollment) => t(`pages.siteCourses.texts.${e.titleKey}` as never);
  const date = (iso: string) => new Intl.DateTimeFormat(language, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${iso}T12:00`));
  return { x, course, date, language };
}

/** Question of the state → QaList's format (sample texts come from the dictionary). */
function useQuestions() {
  const { x } = useX();
  const now = Date.now();
  return (list: Question[]): QaQuestion[] =>
    list.map((q) => ({
      id: q.id,
      title: q.typed ? q.title : x(q.title),
      text: q.typed ? q.text : x(q.text),
      author: { name: q.author },
      date: new Date(now - q.hoursAgo * HOUR),
      attachments: q.attachment ? [{ name: q.attachment, href: '#' }] : undefined,
      answers: q.answers.map((a) => ({ id: a.id, text: a.typed ? a.text : x(a.text), author: { name: a.author }, date: new Date(now - a.hoursAgo * HOUR), instructor: a.instructor })),
    }));
}

function useModules(): LessonModule[] {
  const { x } = useX();
  const { watched } = useClms();
  return MODULES.map((m) => ({
    id: m.id,
    title: x(m.id),
    lessons: m.lessons.map(([id, min], i) => ({ id, title: x(id), duration: `${min} min`, watched: watched.includes(id), tag: m.id === 'mIntro' && i === 0 ? x('free') : undefined })),
  }));
}

/* ---------------- Meus cursos ---------------- */

export function MyCourses({ navigate }: { navigate: Navigate }) {
  const { x, course, date } = useX();
  const toast = useToast();
  const { status, watched, current } = useClms();
  const [filter, setFilter] = useState<CourseStatus>('active');
  const list = ENROLLMENTS.filter((e) => status[e.id] === filter);
  const count = (s: CourseStatus) => ENROLLMENTS.filter((e) => status[e.id] === s).length;
  const lastWatched = [...watched].reverse().slice(0, 3);
  const open = (e: Enrollment) => {
    if (e.badge === 'awaitingPayment') {
      toast.info(x('awaitingPayment'), x('paymentInfo'));
      return;
    }
    clmsActions.openCourse(e.id);
    navigate(CLMS.course);
  };

  return (
    <div className="demo-stack">
      <PageHeader title={x('myCourses')} icon="play" breadcrumb>
        {x('hello', { name: STUDENT.first })}
      </PageHeader>

      <div className="clms-grid clms-grid--2">
        <Card title={x('lastWatched')} noBodyPadding>
          <ul className="clms-rows">
            {lastWatched.map((id, i) => (
              <li key={id}>
                <span className="clms-dot is-done" aria-hidden="true">
                  <Icon icon="check" />
                </span>
                <span className="clms-row-text">
                  <strong>{x(id)}</strong>
                  <small>
                    {course(ENROLLMENTS[0])} · {x('watchedAt', { date: date(['2026-12-02', '2026-12-01', '2026-11-30'][i]) })}
                  </small>
                </span>
              </li>
            ))}
          </ul>
          <div className="clms-next">
            <span className="clms-row-text">
              <small>{x('nextLesson')}</small>
              <strong>{x(current)}</strong>
            </span>
            <Button
              label={x('watch')}
              icon="play"
              size="small"
              onClick={() => {
                clmsActions.openCourse('c1');
                navigate(CLMS.lesson);
              }}
            />
          </div>
        </Card>
        <Card title={x('tips')} className="clms-tip">
          <span className="clms-tip-icon" aria-hidden="true">
            <Icon icon="sparkles" />
          </span>
          <h3>{x('tipTitle')}</h3>
          <p>{x('tipText')}</p>
          <Button label={x('tipAction')} appearance="outline" severity="secondary" size="small" onClick={() => navigate('/site/courses')} />
        </Card>
      </div>

      <PillFilter
        label={x('filterCourses')}
        value={filter}
        onChange={(v) => setFilter(v as CourseStatus)}
        options={(['active', 'archived', 'discontinued'] as const).map((s) => ({ value: s, label: `${x(s)} (${count(s)})` }))}
      />

      {list.length ? (
        <div className="clms-grid clms-grid--cards">
          {list.map((e) => {
            const done = doneOf(e, watched);
            const total = totalOf(e);
            const paying = e.badge === 'awaitingPayment';
            return (
              <CourseCard
                key={e.id}
                title={course(e)}
                subtitle={x('batch', { n: e.batch })}
                badge={e.badge ? { label: x(e.badge), color: paying ? 'warning' : 'success' } : undefined}
                progress={paying ? undefined : { done, total }}
                muted={paying || filter === 'discontinued'}
                actionLabel={paying ? x('seePayment') : undefined}
                onOpen={() => open(e)}
                actions={
                  filter !== 'discontinued' && (
                    <DropdownMenu
                      icon="ellipsis"
                      aria-label={x('courseActions', { name: course(e) })}
                      noArrow
                      appearance="text"
                      severity="secondary"
                      size="small"
                      align="end"
                      items={[filter === 'archived' ? { id: 'unarchive', label: x('unarchive'), icon: 'archive-restore' } : { id: 'archive', label: x('archive'), icon: 'archive' }]}
                      onSelect={(id) => {
                        clmsActions.setStatus(e.id, id === 'archive' ? 'archived' : 'active');
                        toast.success(id === 'archive' ? x('courseArchived') : x('courseUnarchived'), course(e));
                      }}
                    />
                  )
                }
              />
            );
          })}
        </div>
      ) : (
        <Card>
          <EmptyState title={filter === 'archived' ? x('noArchived') : x('noDiscontinued')} description={filter === 'archived' ? x('noArchivedText') : undefined} icon={filter === 'archived' ? 'archive' : 'circle-alert'} />
        </Card>
      )}
      {filter === 'discontinued' && list.length > 0 && <p className="clms-note">{x('discontinuedText')}</p>}
    </div>
  );
}

/* ---------------- Aulas do curso ---------------- */

export function CourseLessons({ navigate }: { navigate: Navigate }) {
  const { x, course } = useX();
  const toast = useToast();
  const confirm = useConfirm();
  const { courseId, current, watched } = useClms();
  const e = ENROLLMENTS.find((c) => c.id === courseId) ?? ENROLLMENTS[0];
  const modules = useModules();
  const total = LESSON_IDS.length;
  const done = watched.length;

  return (
    <div className="demo-stack">
      <PageHeader
        title={course(e)}
        icon="list"
        breadcrumb
        actions={
          <>
            <Button label={x('classForum')} icon="message-square" appearance="outline" severity="secondary" onClick={() => navigate(CLMS.forum)} />
            <DropdownMenu
              label={x('actions')}
              items={[
                { id: 'download', label: x('downloadModule'), icon: 'download' },
                { id: 'restart', label: x('restart'), icon: 'rotate-ccw', destructive: true },
              ]}
              align="end"
              onSelect={async (id) => {
                if (id === 'download') toast.info(x('downloadStarted'), x(MODULES[1].id));
                else if (await confirm({ title: x('restartTitle'), message: x('restartText'), severity: 'danger', acceptLabel: x('restart') })) {
                  clmsActions.resetCourse();
                  toast.success(x('restarted'), course(e));
                }
              }}
            />
          </>
        }
      >
        {x('batch', { n: e.batch })}
      </PageHeader>

      <div className="clms-lessons-layout">
        <LessonList
          modules={modules}
          current={current}
          onSelect={(l) => {
            clmsActions.openLesson(l.id);
            navigate(CLMS.lesson);
          }}
          onToggleWatched={(l, on) => {
            clmsActions.setWatched(l.id, on);
            toast.success(on ? x('markedWatched') : x('markedNotWatched'), l.title);
          }}
        />
        <Card title={x('progress')} className="clms-side">
          <div className="clms-progress-big">
            <strong>{Math.round((done / total) * 100)}%</strong>
            <span>{x('lessonsWatched', { done, total })}</span>
          </div>
          <Progress value={(done / total) * 100} height="sm" color={done === total ? 'success' : 'primary'} label={x('lessonsWatched', { done, total })} />
          <p className="clms-note">{x('certificateProgress')}</p>
          <Button label={x('watch')} icon="play" block onClick={() => navigate(CLMS.lesson)} />
        </Card>
      </div>
    </div>
  );
}

/* ---------------- Aula ---------------- */

export function LessonPage({ navigate }: { navigate: Navigate }) {
  const { x, course } = useX();
  const toast = useToast();
  const toQa = useQuestions();
  const { courseId, current, questions } = useClms();
  const e = ENROLLMENTS.find((c) => c.id === courseId) ?? ENROLLMENTS[0];
  const modules = useModules();
  const i = LESSON_IDS.indexOf(current);
  const prev = LESSON_IDS[i - 1];
  const next = LESSON_IDS[i + 1];
  const [asking, setAsking] = useState(false);
  // hiding the lesson list gives the video the whole width (remembered in the browser)
  const [listOpen, setListOpen] = useState(() => localStorage.getItem('clms-lesson-list') !== 'hidden');
  const toggleList = () => {
    localStorage.setItem('clms-lesson-list', listOpen ? 'hidden' : 'open');
    setListOpen(!listOpen);
  };
  const go = (id?: string) => id && clmsActions.openLesson(id);
  const ofLesson = questions.filter((q) => q.lesson === current);
  const material = MATERIALS[current] ?? {};

  return (
    <div className="demo-stack">
      <PageHeader title={x(current)} icon="play" breadcrumb actions={<Button label={x('classForum')} icon="message-square" appearance="outline" severity="secondary" onClick={() => navigate(CLMS.forum)} />}>
        {course(e)} · {x('lessonOf', { n: i + 1, total: LESSON_IDS.length })} · {minutesOf(current)} min
      </PageHeader>

      <div className={`clms-lesson-layout${listOpen ? '' : ' is-wide'}`}>
        <div className="clms-lesson-main">
          <div className="clms-lesson-bar">
            <Button label={x('previous')} icon="arrow-left" appearance="outline" severity="secondary" size="small" disabled={!prev} onClick={() => go(prev)} />
            <div className="clms-lesson-bar-mid">
              <Button
                label={listOpen ? x('hideLessons') : x('showLessons')}
                icon="panel-right"
                appearance="text"
                severity="secondary"
                size="small"
                aria-expanded={listOpen}
                aria-controls="clms-lesson-side"
                onClick={toggleList}
              />
            </div>
            <Button label={x('next')} icon="arrow-right" iconPosition="right" size="small" disabled={!next} onClick={() => go(next)} />
          </div>
          <VideoPlayer
            key={current}
            title={x(current)}
            {...(VIMEO_LESSONS.includes(current)
              ? { provider: 'vimeo' as const, src: `${MEDIA}vimeo-player.html` }
              : { src: `${MEDIA}video-sample.mp4`, poster: `${MEDIA}video-sample.jpg` })}
            resumeKey={`clms-${current}`}
            onEnded={() => {
              clmsActions.setWatched(current, true);
              toast.success(x('lessonDone'), x('lessonDoneText'));
            }}
          />
          {(material.source || material.links?.length) && (
            <section className="clms-materials" aria-labelledby="clms-materials-title">
              <h2 className="clms-materials-title" id="clms-materials-title">
                {x('materials')}
              </h2>
              <div className="clms-materials-list">
                {material.source && (
                  <button type="button" className="clms-material" onClick={() => toast.info(x('downloadStarted'), `${x(current)}.zip`)}>
                    <span className="clms-material-icon" aria-hidden="true">
                      <Icon icon="download" />
                    </span>
                    <span className="clms-material-text">
                      <strong>{x('sourceCode')}</strong>
                      <small>{x('sourceCodeText')}</small>
                    </span>
                  </button>
                )}
                {material.links?.map((id) => {
                  const l = LINKS[id];
                  return (
                    <a key={id} className="clms-material" href={l.href} target="_blank" rel="noopener noreferrer">
                      <span className="clms-material-icon" aria-hidden="true">
                        <Icon icon={l.icon} />
                      </span>
                      <span className="clms-material-text">
                        <strong>
                          {x(l.title)}
                          {'partner' in l && <Badge color="accent" appearance="soft" format="pill" label={x('partner')} />}
                        </strong>
                        <small>{'text' in l ? x(l.text) : l.host}</small>
                      </span>
                      <Icon icon="external-link" className="clms-material-out" />
                      <span className="kl-sr">({x('opensNewTab')})</span>
                    </a>
                  );
                })}
              </div>
            </section>
          )}
        </div>
        <div className="clms-lesson-side" id="clms-lesson-side" hidden={!listOpen}>
          <LessonList modules={modules} current={current} onSelect={(l) => go(l.id)} />
        </div>
      </div>

      <Card title={x('lessonForum')} tools={<Button label={x('askQuestion')} icon="plus" size="small" onClick={() => setAsking(true)} />}>
        <QaList
          questions={toQa(ofLesson)}
          defaultExpanded={ofLesson.slice(0, 1).map((q) => q.id)}
          onAnswer={async (q, text) => clmsActions.answer(q.id, text)}
          emptyAction={<Button label={x('askQuestion')} icon="plus" onClick={() => setAsking(true)} />}
        />
      </Card>
      {asking && (
        <AskDialog
          lesson={current}
          onClose={() => setAsking(false)}
          onSent={() => {
            setAsking(false);
            toast.success(x('questionSent'), x('questionSentText'));
          }}
        />
      )}
    </div>
  );
}

function AskDialog({ lesson, onClose, onSent }: { lesson: string; onClose: () => void; onSent: () => void }) {
  const { x } = useX();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [files, setFiles] = useState<Attachment[]>([]);
  const [tried, setTried] = useState(false);
  const send = (e?: FormEvent) => {
    e?.preventDefault();
    setTried(true);
    if (!title.trim() || !text.trim()) return;
    clmsActions.ask({ title: title.trim(), text: text.trim(), lesson, attachment: files[0]?.name });
    onSent();
  };
  const req = (v: string) => (tried && !v.trim() ? x('fieldRequired') : undefined);
  return (
    <Dialog
      open
      onClose={onClose}
      title={x('askQuestion')}
      subtitle={x(lesson)}
      icon="message-square"
      size="medium"
      footer={
        <>
          <Button label={x('cancel')} severity="secondary" appearance="outline" onClick={onClose} />
          <Button label={x('sendQuestion')} icon="send" onClick={() => send()} />
        </>
      }
    >
      <form className="clms-form" onSubmit={send} noValidate>
        <TextField label={x('questionTitle')} required value={title} onChange={setTitle} error={req(title)} autoFocus />
        <TextareaField label={x('question')} required rows={4} value={text} onChange={setText} error={req(text)} />
        <AttachmentField label={x('attachFile')} accept="image/*,.pdf,.zip" maxSize={5 * 1024 * 1024} value={files} onChange={setFiles} />
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

/* ---------------- Fórum da turma ---------------- */

export function Forum({ navigate }: { navigate: Navigate }) {
  const { x, language } = useX();
  const { questions } = useClms();
  const toQa = useQuestions();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const rows = toQa(questions)
    .map((q, i) => ({ ...q, hoursAgo: questions[i].hoursAgo }))
    .filter((q) => !search || `${q.title} ${q.text}`.toLowerCase().includes(search.toLowerCase()));
  const now = new Date();
  const when = (h: number) => relativeTime(new Date(now.getTime() - h * HOUR), now, language);

  return (
    <div className="demo-stack">
      <PageHeader title={x('classForum')} icon="message-square" breadcrumb actions={<Button label={x('newQuestion')} icon="plus" onClick={() => navigate(CLMS.newQuestion)} />}>
        {x('batch', { n: 4 })}
      </PageHeader>
      <div className="clms-toolbar">
        <SearchInput value={term} onChange={setTerm} onSearch={setSearch} placeholder={x('searchForum')} />
      </div>
      <Table
        label={x('classForum')}
        rows={rows}
        onRowClick={(q) => {
          clmsActions.openTopic(q.id);
          navigate(CLMS.topic);
        }}
        columns={[
          {
            field: 'title',
            label: x('topic'),
            render: (q) => (
              <span className="clms-topic">
                <strong>{q.title}</strong>
                <small>{q.author.name}</small>
              </span>
            ),
          },
          { field: 'answers', label: x('answers'), align: 'center', width: '7rem', format: (_v, q) => String(q.answers?.length ?? 0) },
          { field: 'hoursAgo', label: x('lastActivity'), width: '9rem', format: (_v, q) => when(q.hoursAgo) },
          {
            field: 'id',
            label: x('status'),
            width: '9rem',
            render: (q) => (q.answers?.length ? <Badge color="success" appearance="soft" format="pill" label={x('answered')} /> : <Badge color="warning" appearance="soft" format="pill" label={x('unanswered')} />),
          },
        ]}
        emptyTitle={x('noTopics')}
        emptyDescription={x('noTopicsText')}
        emptyIcon="message-square"
      />
    </div>
  );
}

export function Topic({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const { questions, topic } = useClms();
  const toQa = useQuestions();
  const q = questions.find((x) => x.id === topic) ?? questions[0];
  return (
    <div className="demo-stack">
      <PageHeader title={x('topicDiscussion')} icon="message-square" breadcrumb actions={<Button label={x('backForum')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(CLMS.forum)} />} />
      <QaList questions={toQa([q])} defaultExpanded={[q.id]} onAnswer={async (_q, text) => clmsActions.answer(q.id, text)} />
    </div>
  );
}

export function NewQuestion({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [lesson, setLesson] = useState<string | null>(null);
  const [files, setFiles] = useState<Attachment[]>([]);
  const [tried, setTried] = useState(false);
  const req = (v: string) => (tried && !v.trim() ? x('fieldRequired') : undefined);
  const send = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!title.trim() || !text.trim()) return;
    const id = clmsActions.ask({ title: title.trim(), text: text.trim(), lesson: lesson ?? undefined, attachment: files[0]?.name });
    clmsActions.openTopic(id);
    toast.success(x('questionSent'), x('questionSentText'));
    navigate(CLMS.topic);
  };
  return (
    <div className="demo-stack">
      <PageHeader title={x('newQuestion')} icon="plus" breadcrumb />
      <div className="clms-lessons-layout">
        <Card>
          <form className="clms-form" onSubmit={send} noValidate>
            <TextField label={x('questionTitle')} required value={title} onChange={setTitle} error={req(title)} />
            <SelectField label={x('whichLesson')} clearButton withSearch value={lesson} onChange={setLesson} options={LESSON_IDS.map((id) => ({ value: id, label: x(id) }))} />
            <TextareaField label={x('question')} required rows={6} value={text} onChange={setText} error={req(text)} />
            <AttachmentField label={x('attachFile')} accept="image/*,.pdf,.zip" maxSize={5 * 1024 * 1024} value={files} onChange={setFiles} />
            <div className="clms-form-actions">
              <Button label={x('cancel')} severity="secondary" appearance="outline" onClick={() => navigate(CLMS.forum)} />
              <Button type="submit" label={x('sendQuestion')} icon="send" />
            </div>
          </form>
        </Card>
        <Card title={x('goodQuestion')} className="clms-side">
          <ul className="clms-checklist">
            {['tip1', 'tip2', 'tip3'].map((k) => (
              <li key={k}>
                <Icon icon="check" />
                {x(k)}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- Certificados ---------------- */

export function Certificates({ navigate }: { navigate: Navigate }) {
  const { x, course, date } = useX();
  const toast = useToast();
  const { watched, issued } = useClms();
  const list = ENROLLMENTS.filter((e) => !e.badge || e.badge === 'free').filter((e) => e.status !== 'discontinued');
  return (
    <div className="demo-stack">
      <PageHeader title={x('certificates')} icon="file-text" breadcrumb />
      <div className="clms-grid clms-grid--cards">
        {list.map((e) => {
          const done = doneOf(e, watched);
          const total = totalOf(e);
          const issuedAt = e.certificate?.issued ?? issued[e.id];
          const pending = !issuedAt && done >= total;
          return (
            <Card key={e.id} className="clms-cert">
              <span className={`clms-cert-seal${issuedAt ? ' is-issued' : ''}`} aria-hidden="true">
                <Icon icon={issuedAt ? 'circle-check' : pending ? 'file-text' : 'clock'} />
              </span>
              <h3>{course(e)}</h3>
              <p className="clms-note">
                {x('batch', { n: e.batch })} · {x('hours', { n: e.hours })}
              </p>
              {issuedAt ? (
                <>
                  <Badge color="success" appearance="soft" format="pill" label={x('issuedAt', { date: date(issuedAt) })} />
                  <Button label={x('downloadCertificate')} icon="download" block onClick={() => toast.info(x('downloadStarted'), `${course(e)}.pdf`)} />
                </>
              ) : pending ? (
                <>
                  <Badge color="warning" appearance="soft" format="pill" label={x('pendingData')} />
                  <Button
                    label={x('fillData')}
                    icon="pencil"
                    block
                    onClick={() => {
                      clmsActions.openCourse(e.id);
                      navigate(CLMS.certificateData);
                    }}
                  />
                </>
              ) : (
                <>
                  <Progress value={(done / total) * 100} height="xs" label={x('lessonsWatched', { done, total })} />
                  <p className="clms-note">
                    {x('lessonsWatched', { done, total })} · {x('inProgressCert')}
                  </p>
                </>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function CertificateData({ navigate }: { navigate: Navigate }) {
  const { x, course } = useX();
  const toast = useToast();
  const { courseId } = useClms();
  const e = ENROLLMENTS.find((c) => c.id === courseId && c.certificate && !c.certificate.issued) ?? ENROLLMENTS.find((c) => c.id === 'c7')!;
  const [name, setName] = useState(STUDENT.name);
  const [cpf, setCpf] = useState('');
  const [tried, setTried] = useState(false);
  const send = (ev: FormEvent) => {
    ev.preventDefault();
    setTried(true);
    if (!name.trim() || cpf.replace(/\D/g, '').length !== 11) return;
    clmsActions.issue(e.id, '2026-12-02');
    toast.success(x('certificateIssued'), course(e));
    navigate(CLMS.certificates);
  };
  return (
    <div className="demo-stack">
      <PageHeader title={x('certificateData')} icon="file-text" breadcrumb>
        {x('certificateDataText')}
      </PageHeader>
      <div className="clms-lessons-layout">
        <Card>
          <form className="clms-form" onSubmit={send} noValidate>
            <TextField label={x('fullName')} required value={name} onChange={setName} error={tried && !name.trim() ? x('fieldRequired') : undefined} />
            <CpfField label={x('document')} required value={cpf} onChange={setCpf} error={tried && !cpf ? x('fieldRequired') : undefined} />
            <div className="clms-form-actions">
              <Button label={x('cancel')} severity="secondary" appearance="outline" onClick={() => navigate(CLMS.certificates)} />
              <Button type="submit" label={x('issue')} icon="check" />
            </div>
          </form>
        </Card>
        <Card title={x('preview')} className="clms-side">
          <div className="clms-cert-preview" aria-label={x('preview')}>
            <small>{x('certificateOf')}</small>
            <p>{x('certifies', { name: name || '—', course: course(e), hours: e.hours })}</p>
            <span>{INSTRUCTOR}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- Termos ---------------- */

export function Terms({ navigate }: { navigate: Navigate }) {
  const { x, date } = useX();
  const toast = useToast();
  const { termsAccepted } = useClms();
  const [accept, setAccept] = useState(termsAccepted);
  const [tried, setTried] = useState(false);
  return (
    <div className="demo-stack">
      <PageHeader title={x('termsTitle')} icon="file-text" breadcrumb>
        {x('termsVersion', { v: '3.0', date: date('2026-11-05') })}
      </PageHeader>
      <Card className="clms-terms">
        <ArticleContent>
          <p>
            <strong>{x('termsIntro')}</strong>
          </p>
          <ol>
            <li>{x('termsP1')}</li>
            <li>{x('termsP2')}</li>
            <li>{x('termsP3')}</li>
          </ol>
        </ArticleContent>
        <form
          className="clms-form"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!accept) return;
            clmsActions.acceptTerms();
            toast.success(x('termsAccepted'));
            navigate(CLMS.student);
          }}
          noValidate
        >
          <CheckboxField label={x('acceptLabel')} required value={accept} onChange={setAccept} error={tried && !accept ? x('mustAccept') : undefined} />
          <div className="clms-form-actions">
            <Button type="submit" label={x('acceptContinue')} icon="check" />
          </div>
        </form>
      </Card>
    </div>
  );
}

/* ---------------- Perfil ---------------- */

export function StudentProfile() {
  const { x, language } = useX();
  const toast = useToast();
  const { watched, questions } = useClms();
  const done = ENROLLMENTS.filter((e) => doneOf(e, watched) >= totalOf(e) && !e.badge).length;
  const lessons = ENROLLMENTS.reduce((s, e) => s + (e.badge === 'awaitingPayment' ? 0 : doneOf(e, watched)), 0);
  const mine = questions.filter((q) => q.author === STUDENT.name).length;
  const points = 1240;
  const challenges = [
    ['ch1', 7, 10],
    ['ch2', Math.min(3, mine), 3],
    ['ch3', 1, 1],
  ] as const;
  return (
    <div className="demo-stack">
      <PageHeader title={x('profile')} icon="user" breadcrumb actions={<Button label={x('editProfile')} icon="pencil" appearance="outline" severity="secondary" onClick={() => toast.info(x('editProfile'))} />} />
      <div className="clms-profile">
        <Card className="clms-profile-card">
          <Avatar name={STUDENT.name} size="5rem" />
          <h2>{STUDENT.name}</h2>
          <p className="clms-note">
            {STUDENT.email} · {x('studentRole')}
          </p>
          <h3>{x('aboutMe')}</h3>
          <p>{x('aboutText')}</p>
        </Card>
        <div className="demo-stack">
          <StatGroup>
            <Stat label={x('coursesDone')} icon="circle-check" color="var(--success-solid)" value={String(done)} />
            <Stat label={x('lessonsWatchedStat')} icon="play" color="var(--chart-1)" value={String(lessons)} />
            <Stat label={x('questionsAsked')} icon="message-square" color="var(--chart-3)" value={String(mine)} />
          </StatGroup>
          <Card title={x('club')} subtitle={x('clubText')}>
            <div className="clms-progress-big">
              <strong>{x('points', { n: new Intl.NumberFormat(language).format(points) })}</strong>
              <span>{x('pointsToNext', { n: 260 })}</span>
            </div>
            <Progress value={(points / 1500) * 100} height="sm" color="accent" label={x('pointsToNext', { n: 260 })} />
            <h3 className="clms-subtitle">{x('challenges')}</h3>
            <ul className="clms-challenges">
              {challenges.map(([k, n, of]) => (
                <li key={k}>
                  <span>{x(k)}</span>
                  <Progress value={(n / of) * 100} height="xs" color={n >= of ? 'success' : 'primary'} showValue="end" format={() => `${n}/${of}`} label={x(k)} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
