import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  ChoiceGroup,
  Dialog,
  EmptyState,
  Form,
  FormSection,
  Icon,
  List,
  ListItem,
  PageHeader,
  Pagination,
  Progress,
  SearchField,
  SelectField,
  Stat,
  StatGroup,
  Tab,
  Tabs,
  TextField,
  useConfirm,
  useToast,
} from '../../../../src';
import { EXAMS } from './routes';
import {
  BASIC_CAP,
  BASIC_USED,
  COMPETITIONS,
  ENROLLED,
  FREE_WINDOW,
  LATEST_EXAMS,
  MAX_SCORE,
  OWN_POSITION,
  PARTICIPANTS,
  RANKING_SIZE,
  ROLE_CATEGORIES,
  examsActions,
  rankingPage,
  useExamsState,
  type Competition,
  type Plan,
  type RankingRow,
} from './data';
import { useX, type Navigate } from './text';

const TENDER = 'Prefeitura de Itaquara 2026';

/* ---------------- Painel ---------------- */

export function Dashboard({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const { myExams } = useExamsState();
  const [draft, setDraft] = useState({ role: '', exam: '' });
  const [filter, setFilter] = useState({ role: '', exam: '' });
  const [page, setPage] = useState(1);
  const has = (text: string, term: string) => text.toLowerCase().includes(term.trim().toLowerCase());
  const list = LATEST_EXAMS.filter((p) => has(x(p.role), filter.role) && has(p.exam, filter.exam));
  const search = (e: FormEvent) => {
    e.preventDefault();
    setFilter(draft);
    setPage(1);
  };

  return (
    <div className="demo-stack">
      <PageHeader title={x('dashboard')} icon="layout-grid" breadcrumb>
        {x('hello', { name: 'Marina' })}
      </PageHeader>

      <div className="exams-grid exams-grid--2">
        <Card title={x('myLatestExams')} noBodyPadding>
          <List variant="no-border" label={x('myLatestExams')}>
            {myExams.slice(0, 2).map((p) => (
              <ListItem key={p.id} icon="file-text" title={x(p.role)} href={`#${EXAMS.ranking}`}>
                {p.exam}
              </ListItem>
            ))}
          </List>
          <div className="exams-card-actions">
            <Button label={x('registerAnswers')} icon="circle-plus" severity="success" size="small" onClick={() => navigate(EXAMS.answers)} />
            <Button label={x('seeMyExams', { n: myExams.length })} icon="list" appearance="outline" severity="secondary" size="small" onClick={() => navigate(EXAMS.myExams)} />
          </div>
        </Card>
        <Card title={x('tips')} className="exams-tip">
          <span className="exams-tip-icon" aria-hidden="true">
            <Icon icon="target" />
          </span>
          <h3>{x('tipTitle')}</h3>
          <p>{x('tipText')}</p>
          <Button label={x('studyFlashcards')} icon="layers" appearance="outline" severity="secondary" size="small" onClick={() => navigate(EXAMS.decks)} />
        </Card>
      </div>

      <Card title={x('latestExams')} tools={<Button label={x('registerExam')} icon="circle-plus" severity="success" size="small" onClick={() => navigate(EXAMS.newExam)} />} noBodyPadding>
        <form className="exams-filter" onSubmit={search}>
          <TextField aria-label={x('roleName')} placeholder={x('roleNamePh')} value={draft.role} onChange={(role) => setDraft({ ...draft, role })} />
          <TextField aria-label={x('examName')} placeholder={x('examNamePh')} value={draft.exam} onChange={(exam) => setDraft({ ...draft, exam })} />
          <div className="exams-filter-actions">
            <Button type="submit" label={x('search')} icon="search" />
            <Button
              label={x('clear')}
              icon="trash-2"
              appearance="outline"
              severity="secondary"
              onClick={() => {
                setDraft({ role: '', exam: '' });
                setFilter({ role: '', exam: '' });
              }}
            />
          </div>
        </form>
        {list.length ? (
          <List variant="no-border" label={x('latestExams')}>
            {list.slice((page - 1) * 5, page * 5).map((p) => (
              <ListItem key={p.id} icon="file-text" title={x(p.role)} href={`#${EXAMS.ranking}`} end={<Icon icon="chevron-right" />}>
                {p.exam}
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState title={x('noExamFound')} icon="search" />
        )}
        {list.length > 5 && <Pagination className="exams-pagination" total={list.length} page={page} size={5} onPageChange={setPage} />}
      </Card>
    </div>
  );
}

/* ---------------- Meus concursos ---------------- */

export function MyExams({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const { myExams } = useExamsState();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();
  const list = myExams.filter((p) => !q || `${x(p.role)} ${p.exam}`.toLowerCase().includes(q));
  return (
    <div className="demo-stack">
      <PageHeader
        title={x('myExams')}
        icon="file-text"
        breadcrumb
        actions={<Button label={x('exams')} icon="list" severity="info" onClick={() => navigate(EXAMS.dashboard)} />}
      />
      <Card noBodyPadding>
        <form
          className="exams-filter exams-filter--one"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(term);
          }}
        >
          <TextField aria-label={x('searchMyExams')} placeholder={x('searchMyExams')} value={term} onChange={setTerm} />
          <div className="exams-filter-actions">
            <Button type="submit" label={x('search')} icon="search" />
            <Button
              label={x('clear')}
              icon="trash-2"
              appearance="outline"
              severity="secondary"
              onClick={() => {
                setTerm('');
                setSearch('');
              }}
            />
          </div>
        </form>
        {list.length ? (
          <List variant="no-border" label={x('myExams')}>
            {list.map((p) => (
              <ListItem key={p.id} icon="file-text" title={x(p.role)} href={`#${EXAMS.ranking}`} end={<Icon icon="chevron-right" />}>
                {p.exam}
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState title={x('noAnswersRegistered')} icon="file-text" />
        )}
      </Card>
    </div>
  );
}

/* ---------------- Cadastrar concurso (UserPositionForm) ---------------- */

export function NewExam({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const toast = useToast();
  const [role, setRole] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [extra, setExtra] = useState<string[]>([]);
  const searchRoles = async (term: string) => {
    const q = term.trim().toLowerCase();
    return [...extra, ...ROLE_CATEGORIES.map((k) => x(k))].filter((n) => n.toLowerCase().includes(q));
  };
  const save = () => {
    setTried(true);
    if (!role) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      examsActions.addExam(ROLE_CATEGORIES.find((k) => x(k) === role) ?? 'roleAnalyst');
      toast.success(x('examRegistered'), role);
      navigate(EXAMS.answers);
    }, 600);
  };
  return (
    <>
      <Form
        title={x('register')}
        icon="circle-plus"
        breadcrumb
        onSave={save}
        onCancel={() => navigate(EXAMS.myExams)}
        saving={saving}
        saveLabel={x('save')}
        actions={<Button label={x('exam')} icon="eye" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.ranking)} />}
      >
        <FormSection legend={x('roleSection')} icon="briefcase">
          <Field className="kl-col-full exams-role-field">
            <SearchField<string>
              label={x('role')}
              required
              search={searchRoles}
              toLabel={(s) => s}
              getKey={(s) => s}
              min={0}
              value={role}
              onChange={setRole}
              placeholder={x('typeToSearch')}
              error={tried && !role ? x('chooseRole') : undefined}
            />
            <Button icon="plus" severity="success" aria-label={x('newRole')} tooltip={x('newRole')} onClick={() => setCreating(true)} />
          </Field>
          <p className="exams-note kl-col-full">{x('newExamNote', { tender: TENDER })}</p>
        </FormSection>
      </Form>
      {creating && (
        <NewRoleDialog
          onClose={() => setCreating(false)}
          onSaved={(name) => {
            setExtra((e) => [name, ...e]);
            setRole(name);
            setCreating(false);
            toast.success(x('roleCreated'), name);
          }}
        />
      )}
    </>
  );
}

function Field({ className, children }: { className: string; children: ReactNode }) {
  return <div className={className}>{children}</div>;
}

function NewRoleDialog({ onClose, onSaved }: { onClose: () => void; onSaved: (name: string) => void }) {
  const { x } = useX();
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);
  const send = (e?: FormEvent) => {
    e?.preventDefault();
    setTried(true);
    if (name.trim()) onSaved(name.trim());
  };
  return (
    <Dialog
      open
      onClose={onClose}
      title={x('register')}
      icon="briefcase"
      size="small"
      footer={
        <>
          <Button label={x('cancel')} icon="x" appearance="outline" severity="secondary" onClick={onClose} />
          <Button label={x('register')} icon="circle-plus" severity="success" onClick={() => send()} />
        </>
      }
    >
      <form onSubmit={send}>
        <TextField label={x('role')} required placeholder={x('roleNamePlaceholder')} value={name} onChange={setName} error={tried && !name.trim() ? x('fieldRequired') : undefined} />
      </form>
    </Dialog>
  );
}

/* ---------------- Gabarito (create + edit-answer) ---------------- */

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function Answers({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const toast = useToast();
  const { answers, modules } = useExamsState();
  const [tab, setTab] = useState<'info' | 'sheet'>('sheet');
  const [f, setF] = useState({ stage: 's1' as string | null, competition: 'ac' as string | null, exam: 'e1' as string | null, booklet: 'b1' as string | null, registration: '20260004571' });
  const [saving, setSaving] = useState(false);
  const filled = Object.values(answers).filter(Boolean).length;
  const total = modules.reduce((s, m) => s + m.questions, 0);
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success(x('answersSaved'), x('answeredOf', { n: filled, total }));
    }, 700);
  };
  let start = 1;
  return (
    <Form
      title={x('answerSheet')}
      icon="list-checks"
      breadcrumb
      onSave={save}
      onCancel={() => navigate(EXAMS.ranking)}
      saving={saving}
      saveLabel={x('save')}
      menu={[
        { id: 'info', label: x('basicInfo'), icon: 'pencil' },
        { id: 'sheet', label: x('sheetOf', { exam: x('examMorning') }), icon: 'list-checks' },
      ]}
      menuTitle={x('roleAnalyst')}
      activeMenu={tab}
      onMenuSelect={(id) => setTab(id as 'info' | 'sheet')}
      actions={<Button label={x('ranking')} icon="eye" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.ranking)} />}
    >
      {tab === 'info' ? (
        <FormSection legend={x('basicInfo')} icon="pencil">
          <TextField className="kl-col-2" label={x('publicTender')} required value={TENDER} readOnly />
          <TextField className="kl-col-2" label={x('role')} required value={x('roleAnalyst')} readOnly />
          <SelectField label={x('stage')} required placeholder={x('select')} value={f.stage} onChange={(stage) => setF({ ...f, stage })} options={[{ value: 's1', label: x('stageObjective') }]} />
          <SelectField
            label={x('competition')}
            required
            placeholder={x('selectStageFirst')}
            disabled={!f.stage}
            value={f.competition}
            onChange={(competition) => setF({ ...f, competition })}
            options={COMPETITIONS.map((c) => ({ value: c.id, label: x(c.name) }))}
          />
          <SelectField label={x('exam')} required placeholder={x('selectStageFirst')} disabled={!f.stage} value={f.exam} onChange={(exam) => setF({ ...f, exam })} options={[{ value: 'e1', label: x('examMorning') }]} />
          <SelectField
            label={x('bookletType')}
            required
            placeholder={x('selectExamFirst')}
            disabled={!f.exam}
            value={f.booklet}
            onChange={(booklet) => setF({ ...f, booklet })}
            options={[
              { value: 'b1', label: x('bookletWhite') },
              { value: 'b2', label: x('bookletYellow') },
            ]}
          />
          <TextField className="kl-col-2" label={x('registration')} required placeholder={x('registrationPh')} value={f.registration} onChange={(registration) => setF({ ...f, registration })} />
        </FormSection>
      ) : (
        <FormSection legend={x('answerSheet')} icon="list-checks">
          <Alert className="kl-col-full" severity="info" title={x('sheetType')} message={x('sheetTypeText')} />
          <div className="kl-col-full exams-sheet-head">
            <span>{x('answeredOf', { n: filled, total })}</span>
            <Progress value={(filled / total) * 100} height="xs" color={filled === total ? 'success' : 'primary'} label={x('answeredOf', { n: filled, total })} />
          </div>
          {modules.map((m) => {
            const first = start;
            start += m.questions;
            return (
              <fieldset key={m.id} className="kl-col-full exams-sheet">
                <legend>
                  {x(m.name)} <small>({m.acronym} · {x('questionsRange', { from: first, to: first + m.questions - 1 })})</small>
                </legend>
                <div className="exams-sheet-grid">
                  {Array.from({ length: m.questions }, (_, i) => {
                    const n = first + i;
                    return (
                      <div key={n} className="exams-sheet-q" role="radiogroup" aria-label={x('questionN', { n })}>
                        <span className="exams-sheet-n">{n}</span>
                        {LETTERS.map((l) => (
                          <label key={l} className="exams-bubble">
                            <input type="radio" name={`q${n}`} value={l} checked={answers[n] === l} onChange={() => examsActions.setAnswer(n, l)} />
                            <span>{l}</span>
                          </label>
                        ))}
                        <button type="button" className="exams-sheet-clear" aria-label={x('clearQuestion', { n })} title={x('clearQuestion', { n })} disabled={!answers[n]} onClick={() => examsActions.setAnswer(n, '')}>
                          <Icon icon="x" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </FormSection>
      )}
    </Form>
  );
}

/* ---------------- Ranking do cargo ---------------- */

export function Ranking({ navigate }: { navigate: Navigate }) {
  const { x, number } = useX();
  const toast = useToast();
  const confirm = useConfirm();
  const { plan, modules } = useExamsState();
  const [competition, setCompetition] = useState<Competition>('ac');
  const [page, setPage] = useState(1);
  const rows = rankingPage(competition, page);
  const inTab = competition === 'ac';
  const own = rankingPage('ac', 1).find((r) => r.own)!;
  // what the plan opens: Premium/Basic everything; Free only the total, ±5 places around her
  const inRange = (r: RankingRow) => plan !== 'free' || (inTab && Math.abs(r.position - OWN_POSITION) <= FREE_WINDOW);
  const detailed = plan !== 'free';
  const pct = (v: number) => `${number(v, 2)}%`;
  const eye = (
    <Button icon="eye" size="small" appearance="text" tooltip={x('seeScore')} aria-label={x('seeScore')} onClick={() => navigate(EXAMS.plan)} />
  );
  const report = async (r: RankingRow) => {
    if (await confirm({ title: x('reportTitle'), message: x('reportText', { name: r.name }), severity: 'warning', icon: 'flag', acceptLabel: x('report') }))
      toast.success(x('reported'), x('reportedText'));
  };

  return (
    <div className="demo-stack">
      <PageHeader
        title={x('roleAnalyst')}
        icon="chart-column"
        breadcrumb
        actions={
          <>
            <Button label={x('exams')} icon="list" severity="info" onClick={() => navigate(EXAMS.dashboard)} />
            <Button label={x('myAnswers')} icon="pencil" severity="warning" onClick={() => navigate(EXAMS.answers)} />
            <Button label={x('editExam')} icon="list-checks" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.stages)} />
          </>
        }
      >
        {TENDER}
      </PageHeader>

      <StatGroup>
        <Stat label={x('score')} icon="star" color="var(--chart-1)" value={inTab ? number(own.total, 1) : '-'} />
        <Stat label={x('placement')} icon="chart-column" color="var(--chart-3)" value={inTab ? `${OWN_POSITION}º` : '-'} />
        <Stat label={x('enrolled')} icon="users" color="var(--chart-2)" value={number(ENROLLED)} />
        <Stat label={x('participants')} icon="user" color="var(--chart-4)" value={number(PARTICIPANTS[competition])} />
      </StatGroup>

      <div className="exams-plan-bar">
        <ChoiceGroup<Plan>
          label={x('simulatePlan')}
          appearance="segmented"
          value={plan}
          onChange={examsActions.setPlan}
          options={(['free', 'basic', 'premium'] as const).map((p) => ({ value: p, label: x(`plan_${p}`) }))}
        />
        <PlanNotice plan={plan} navigate={navigate} />
      </div>

      <Tabs label={x('competitionTypes')} variant="underline" align="start" active={competition} onChange={(v) => { setCompetition(v as Competition); setPage(1); }}>
        {COMPETITIONS.map((c) => (
          <Tab key={c.id} value={c.id} label={c.acronym} />
        ))}
      </Tabs>

      <p className="exams-narrow-note">
        <Icon icon="info" /> {x('narrowNote')}
      </p>

      <div className="kl-table-card exams-ranking">
        <div className="kl-table-scroll" tabIndex={0} role="region" aria-label={x('rankingOf', { name: x(COMPETITIONS.find((c) => c.id === competition)!.name) })}>
          <table className="kl-table kl-table--grid">
            <thead>
              <tr className="exams-group-row">
                <th colSpan={3} aria-hidden="true" />
                <th scope="colgroup" colSpan={modules.length}>
                  {x('examMorning')}
                </th>
                <th aria-hidden="true" />
              </tr>
              <tr>
                <th scope="col" className="is-center">#</th>
                <th scope="col">{x('candidate')}</th>
                <th scope="col" className="is-center">{x('total')}</th>
                {modules.map((m) => (
                  <th key={m.id} scope="col" className="is-center" title={x(m.name)}>
                    {m.acronym}
                  </th>
                ))}
                <th scope="col" className="is-center">{x('action')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const open = inRange(r);
                return (
                  <tr key={r.position} className={r.reproved ? 'is-reproved' : r.own ? 'is-own' : undefined} aria-current={r.own ? 'true' : undefined}>
                    <td className="is-center exams-pos">{r.position}º</td>
                    <td>
                      <span className="exams-candidate">
                        <Avatar name={r.name} size="2rem" />
                        <span>
                          {r.name}
                          {r.own && <Badge color="primary" appearance="soft" format="pill" size="small" label={x('you')} />}
                        </span>
                      </span>
                    </td>
                    <td className="is-center">
                      {open ? (
                        <span className="exams-score">
                          <b>{number(r.total, 1)}</b>
                          <small>{pct((r.total / MAX_SCORE) * 100)}</small>
                        </span>
                      ) : (
                        eye
                      )}
                    </td>
                    {r.modules.map((s, i) => (
                      <td key={modules[i].id} className={`is-center${r.reproved === modules[i].id ? ' is-failed' : ''}`}>
                        {open && detailed ? (
                          <span className="exams-score">
                            <b>{number(s.points, 1)}</b>
                            <span className="exams-hits" aria-label={x('hitsLabel', { hits: s.hits, errors: s.errors, blank: s.blank })}>
                              <span className="is-hit">{s.hits}</span>|<span className="is-error">{s.errors}</span>|<span className="is-blank">{s.blank}</span>
                            </span>
                            <small>{pct(s.percent)}</small>
                          </span>
                        ) : (
                          eye
                        )}
                      </td>
                    ))}
                    <td className="is-center">
                      {!r.own && <Button icon="flag" size="small" appearance="text" severity="danger" tooltip={x('reportFake')} aria-label={x('reportFakeOf', { name: r.name })} onClick={() => report(r)} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination embedded total={PARTICIPANTS[competition]} page={page} size={RANKING_SIZE} onPageChange={setPage} />
      </div>
      <ul className="exams-legend" aria-label={x('legend')}>
        <li>
          <span className="exams-swatch is-own" aria-hidden="true" /> {x('legendOwn')}
        </li>
        <li>
          <span className="exams-swatch is-reproved" aria-hidden="true" /> {x('legendReproved')}
        </li>
        <li>
          <span className="exams-hits">
            <span className="is-hit">{x('hits')}</span>|<span className="is-error">{x('errors')}</span>|<span className="is-blank">{x('blank')}</span>
          </span>
        </li>
      </ul>
    </div>
  );
}

function PlanNotice({ plan, navigate }: { plan: Plan; navigate: Navigate }) {
  const { x } = useX();
  const upgrade = <Button label={x('seePlans')} size="small" severity="accent" onClick={() => navigate(EXAMS.plan)} />;
  if (plan === 'free')
    return <Alert severity="warning" icon="clock" title={x('freeTitle')} message={x('freeText', { time: '11:00', n: FREE_WINDOW })} actions={upgrade} />;
  if (plan === 'basic')
    return (
      <Alert severity="info" icon="eye" title={x('basicTitle')} actions={upgrade}>
        <span className="exams-cap">
          {x('basicText', { used: BASIC_USED, cap: BASIC_CAP })}
          <Progress value={(BASIC_USED / BASIC_CAP) * 100} height="xs" label={x('basicText', { used: BASIC_USED, cap: BASIC_CAP })} />
        </span>
      </Alert>
    );
  return <Alert severity="success" icon="circle-check" title={x('premiumTitle')} message={x('premiumText')} />;
}

