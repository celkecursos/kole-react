import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  ChoiceGroup,
  EmptyState,
  Form,
  FormSection,
  PageHeader,
  RowAction,
  SelectField,
  Status,
  Table,
  TextField,
  useConfirm,
  useToast,
} from '../../../../src';
import { EXAMS } from './routes';
import { examsActions, useExamsState, type Module, type ModuleGroup, type Stage } from './data';
import { useX, type Navigate } from './text';

const active = (on: boolean, x: (k: string) => string) => <Status label={on ? x('active') : x('inactive')} severity={on ? 'success' : 'neutral'} />;

/* ---------------- Etapas do cargo ---------------- */

export function Stages({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const toast = useToast();
  const confirm = useConfirm();
  const { stages } = useExamsState();
  const remove = async (title: string, change: (s: Stage[]) => Stage[]) => {
    if (!(await confirm.remove({ title: x('deleteTitle', { name: title }), message: x('deleteText') }))) return;
    examsActions.setStages(change(stages));
    toast.success(x('deleted'), title);
  };
  const soon = (label: string) => () => toast.info(label);

  return (
    <div className="demo-stack">
      <PageHeader
        title={x('stages')}
        icon="list-checks"
        breadcrumb
        actions={
          <>
            <Button label={x('back')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.ranking)} />
            <Button label={x('newStage')} icon="circle-plus" severity="success" onClick={soon(x('newStage'))} />
          </>
        }
      >
        {x('roleAnalyst')} · Prefeitura de Itaquara 2026
      </PageHeader>

      {stages.length === 0 && (
        <Card>
          <EmptyState title={x('noStages')} icon="list-checks" />
        </Card>
      )}
      {stages.map((s) => (
        <Card
          key={s.id}
          className="exams-stage"
          title={
            <span className="exams-stage-title">
              <span className="exams-order">{s.order}</span>
              {x(s.name)}
              {active(s.active, x)}
            </span>
          }
          tools={
            <>
              <Button label={x('newExam')} icon="circle-plus" size="small" severity="success" appearance="soft" onClick={soon(x('newExam'))} />
              <Button label={x('edit')} icon="pencil" size="small" severity="warning" appearance="soft" onClick={soon(x('edit'))} />
              <Button label={x('delete')} icon="trash-2" size="small" severity="danger" appearance="soft" onClick={() => remove(x(s.name), (all) => all.filter((y) => y.id !== s.id))} />
            </>
          }
        >
          {s.exams.length === 0 ? (
            <p className="exams-empty">{x('noExams')}</p>
          ) : (
            s.exams.map((e, ei) => (
              <section key={e.id} className="exams-exam" aria-label={x(e.name)}>
                <header className="exams-exam-head">
                  <span className="exams-order exams-order--soft">{ei + 1}</span>
                  <h3>{x(e.name)}</h3>
                  {active(e.active, x)}
                  <span className="exams-exam-tools">
                    <Button label={x('questions')} icon="layers" size="small" severity="info" appearance="soft" onClick={() => navigate(EXAMS.questions)} />
                    <Button label={x('edit')} icon="pencil" size="small" severity="warning" appearance="soft" onClick={soon(x('edit'))} />
                    <Button
                      label={x('delete')}
                      icon="trash-2"
                      size="small"
                      severity="danger"
                      appearance="soft"
                      onClick={() => remove(x(e.name), (all) => all.map((y) => (y.id === s.id ? { ...y, exams: y.exams.filter((z) => z.id !== e.id) } : y)))}
                    />
                  </span>
                </header>
                <Table
                  label={x('booklets')}
                  rows={e.booklets}
                  getRowKey={(b) => b.id}
                  columns={[
                    { field: 'order', label: '#', align: 'center', width: '3.5rem' },
                    { field: 'name', label: x('booklet'), featured: true, format: (v) => x(String(v)) },
                    { field: 'active', label: x('status'), width: '8rem', render: (b) => active(b.active, x) },
                  ]}
                  actions={(b) => (
                    <>
                      <RowAction icon="pencil" label={x('edit')} severity="primary" onClick={soon(x('edit'))} />
                      <RowAction
                        icon="trash-2"
                        label={x('delete')}
                        severity="danger"
                        onClick={() =>
                          remove(x(b.name), (all) => all.map((y) => (y.id === s.id ? { ...y, exams: y.exams.map((z) => (z.id === e.id ? { ...z, booklets: z.booklets.filter((w) => w.id !== b.id) } : z)) } : y)))
                        }
                      />
                    </>
                  )}
                  emptyTitle={x('noBooklets')}
                  emptyIcon="file-text"
                />
                <Button className="exams-add-booklet" label={x('newBooklet')} icon="circle-plus" size="small" appearance="text" onClick={soon(x('newBooklet'))} />
              </section>
            ))
          )}
        </Card>
      ))}
    </div>
  );
}

/* ---------------- Questões do caderno (nota mínima) ---------------- */

const MENU = ['editBooklet', 'minimumScore', 'answerKeyProvisional', 'answerKeyFinal'] as const;
const MENU_ICON: Record<(typeof MENU)[number], string> = { editBooklet: 'pencil', minimumScore: 'layers', answerKeyProvisional: 'file-text', answerKeyFinal: 'circle-check' };

export function Questions({ navigate }: { navigate: Navigate }) {
  const { x } = useX();
  const toast = useToast();
  const { mode, modules, groups } = useExamsState();
  const [whole, setWhole] = useState({ questions: '50', points: '1', cut: '', penalty: '' });
  const total = modules.reduce((s, m) => s + m.questions, 0);

  return (
    <Form
      title={x('questionsTitle', { exam: x('examMorning') })}
      icon="layers"
      breadcrumb
      menu={MENU.map((id) => ({ id, label: x(id), icon: MENU_ICON[id] }))}
      menuTitle={x('booklet')}
      activeMenu="minimumScore"
      onMenuSelect={(id) => id !== 'minimumScore' && toast.info(x(id))}
      defaultActions={false}
      actions={<Button label={x('back')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(EXAMS.stages)} />}
    >
      <FormSection legend={x('minimumScoreType')} icon="target">
        <ChoiceGroup
          className="kl-col-full"
          label={x('minimumScoreType')}
          appearance="radio"
          value={mode}
          onChange={(m) => examsActions.setMode(m as 'whole' | 'subject' | 'block')}
          options={[
            { value: 'whole', label: x('modeWhole') },
            { value: 'subject', label: x('modeSubject') },
            { value: 'block', label: x('modeBlock') },
          ]}
        />
        <Alert className="kl-col-full" severity="info" message={x(`modeText_${mode}`)} />
        {mode === 'whole' && (
          <>
            <TextField type="number" min={1} label={x('questionsCount')} required placeholder={x('questionsCountPh')} value={whole.questions} onChange={(questions) => setWhole({ ...whole, questions })} />
            <TextField type="number" min={0} step="0.01" label={x('pointsPerQuestion')} required placeholder={x('pointsPh')} value={whole.points} onChange={(points) => setWhole({ ...whole, points })} />
            <TextField type="number" min={0} step="0.01" label={x('cutScore')} placeholder={x('cutPh')} value={whole.cut} onChange={(cut) => setWhole({ ...whole, cut })} />
            <TextField
              type="number"
              min={0}
              step="0.01"
              label={x('penalty')}
              tooltip={x('penaltyHelp')}
              placeholder={x('penaltyPh')}
              value={whole.penalty}
              onChange={(penalty) => setWhole({ ...whole, penalty })}
            />
            <div className="kl-col-full exams-right">
              <Button label={x('save')} icon="check" onClick={() => toast.success(x('saved'), x('modeWhole'))} />
            </div>
          </>
        )}
      </FormSection>

      {mode === 'block' && <GroupsSection groups={groups} />}
      {mode !== 'whole' && <ModulesSection modules={modules} groups={groups} mode={mode} total={total} />}
    </Form>
  );
}

function GroupsSection({ groups }: { groups: ModuleGroup[] }) {
  const { x } = useX();
  const toast = useToast();
  const [draft, setDraft] = useState({ name: '', cut: '' });
  const add = () => {
    if (!draft.name.trim()) return;
    examsActions.setGroups([...groups, { id: `g${Date.now()}`, name: draft.name.trim(), cut: draft.cut ? Number(draft.cut) : null }]);
    toast.success(x('groupAdded'), draft.name.trim());
    setDraft({ name: '', cut: '' });
  };
  const label = (g: ModuleGroup) => (g.name.startsWith('group') ? x(g.name) : g.name);
  return (
    <FormSection legend={x('groupsTitle')} icon="layers">
      <p className="kl-col-full exams-note">{x('groupsText')}</p>
      <div className="kl-col-full">
        <Table
          label={x('groupsTitle')}
          rows={groups}
          getRowKey={(g) => g.id}
          columns={[
            { field: 'name', label: x('group'), featured: true, format: (_v, g) => label(g) },
            { field: 'cut', label: x('groupCut'), align: 'right', width: '12rem', format: (v) => (v == null ? x('noCut') : String(v)) },
          ]}
          actions={(g) => (
            <RowAction
              icon="trash-2"
              label={x('delete')}
              severity="danger"
              onClick={() => {
                examsActions.setGroups(groups.filter((y) => y.id !== g.id));
                toast.success(x('deleted'), label(g));
              }}
            />
          )}
          emptyTitle={x('noGroups')}
          emptyIcon="layers"
        />
      </div>
      <div className="kl-col-full exams-inline-add">
        <TextField label={x('newGroup')} placeholder={x('newGroupPh')} value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
        <TextField type="number" min={0} step="0.01" label={x('groupCut')} placeholder={x('optional')} value={draft.cut} onChange={(cut) => setDraft({ ...draft, cut })} />
        <Button label={x('addGroup')} icon="circle-plus" severity="success" onClick={add} />
      </div>
    </FormSection>
  );
}

function ModulesSection({ modules, groups, mode, total }: { modules: Module[]; groups: ModuleGroup[]; mode: 'subject' | 'block'; total: number }) {
  const { x, number } = useX();
  const toast = useToast();
  const confirm = useConfirm();
  const empty = { name: '', acronym: '', questions: '', points: '', penalty: '', cut: '', group: null as string | null };
  const [draft, setDraft] = useState(empty);
  const [tried, setTried] = useState(false);
  const name = (m: Module) => (m.name.startsWith('mod') ? x(m.name) : m.name);
  const groupName = (id: string | null) => {
    const g = groups.find((y) => y.id === id);
    return g ? (g.name.startsWith('group') ? x(g.name) : g.name) : x('noGroup');
  };
  const add = () => {
    setTried(true);
    if (!draft.name.trim() || !draft.questions || !draft.points) return;
    examsActions.setModules([
      ...modules,
      {
        id: `m${Date.now()}`,
        name: draft.name.trim(),
        acronym: draft.acronym.toUpperCase(),
        questions: Number(draft.questions),
        points: Number(draft.points),
        penalty: draft.penalty ? Number(draft.penalty) : null,
        cut: draft.cut ? Number(draft.cut) : null,
        group: draft.group,
      },
    ]);
    toast.success(x('moduleAdded'), draft.name.trim());
    setDraft(empty);
    setTried(false);
  };
  const req = (v: string) => (tried && !v.trim() ? x('fieldRequired') : undefined);
  return (
    <>
      <FormSection legend={x('subjects')} icon="list-checks">
        <p className="kl-col-full exams-note">{x('subjectsText')}</p>
        <div className="kl-col-full">
          <Table
            label={x('subjects')}
            rows={modules}
            getRowKey={(m) => m.id}
            columns={[
              { field: 'name', label: x('name'), featured: true, format: (_v, m) => name(m) },
              { field: 'acronym', label: x('acronym'), width: '5rem' },
              { field: 'questions', label: x('questionsShort'), align: 'right', width: '7rem' },
              { field: 'points', label: x('pointsShort'), align: 'right', width: '8rem', format: (v) => number(Number(v), 2) },
              { field: 'penalty', label: x('penaltyShort'), align: 'right', format: (v) => (v == null ? <span className="exams-nowrap">{x('noPenalty')}</span> : number(Number(v), 2)) },
              mode === 'subject'
                ? { field: 'cut', label: x('cutScore'), align: 'right' as const, format: (v: unknown) => (v == null ? <span className="exams-nowrap">{x('noCut')}</span> : number(Number(v), 2)) }
                : { field: 'group', label: x('groupWithCut'), format: (v: unknown) => <Badge color={v ? 'primary' : 'neutral'} appearance="soft" format="pill" size="small" label={groupName(v as string | null)} /> },
            ]}
            actions={(m) => (
              <>
                <RowAction icon="pencil" label={x('edit')} severity="primary" onClick={() => toast.info(x('edit'), name(m))} />
                <RowAction
                  icon="trash-2"
                  label={x('delete')}
                  severity="danger"
                  onClick={async () => {
                    if (!(await confirm.remove({ title: x('deleteTitle', { name: name(m) }), message: x('deleteModuleText') }))) return;
                    examsActions.setModules(modules.filter((y) => y.id !== m.id));
                    toast.success(x('deleted'), name(m));
                  }}
                />
              </>
            )}
            emptyTitle={x('noModules')}
            emptyIcon="list-checks"
          />
        </div>
        <p className="kl-col-full exams-note">{x('totalQuestions', { n: total })}</p>
      </FormSection>

      <FormSection legend={x('newSubject')} icon="circle-plus">
        <TextField className="kl-col-2" label={x('name')} required placeholder={x('subjectNamePh')} value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} error={req(draft.name)} />
        <TextField label={x('acronym')} maxLength={3} uppercase placeholder={x('acronymPh')} value={draft.acronym} onChange={(v) => setDraft({ ...draft, acronym: v })} />
        <TextField type="number" min={1} label={x('questionsCount')} required placeholder={x('subjectQuestionsPh')} value={draft.questions} onChange={(v) => setDraft({ ...draft, questions: v })} error={req(draft.questions)} />
        <TextField type="number" min={0} step="0.01" label={x('pointsPerQuestion')} required placeholder={x('pointsPh')} value={draft.points} onChange={(v) => setDraft({ ...draft, points: v })} error={req(draft.points)} />
        <TextField type="number" min={0} step="0.01" label={x('penalty')} placeholder={x('penaltyPh')} value={draft.penalty} onChange={(v) => setDraft({ ...draft, penalty: v })} />
        {mode === 'subject' ? (
          <TextField type="number" min={0} step="0.01" label={x('cutScore')} placeholder={x('cutPh')} value={draft.cut} onChange={(v) => setDraft({ ...draft, cut: v })} />
        ) : (
          <SelectField
            label={x('groupWithCut')}
            tooltip={x('groupHelp')}
            placeholder={x('noGroup')}
            clearButton
            value={draft.group}
            onChange={(group) => setDraft({ ...draft, group })}
            options={groups.map((g) => ({ value: g.id, label: groupName(g.id) }))}
          />
        )}
        <div className="kl-col-full exams-right">
          <Button label={x('add')} icon="circle-plus" severity="success" onClick={add} />
        </div>
      </FormSection>
    </>
  );
}
