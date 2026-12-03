import { useEffect, useRef, useState } from 'react';
import { Alert, Button, PageHeader, Progress, RowAction, Stat, StatGroup, Status, Table, useToast } from '../../../../src';
import { useX } from './Student';

type StepState = 'done' | 'running' | 'queued' | 'error' | 'idle';
interface Step {
  id: string;
  total: number;
  done: number;
  state: StepState;
  /** the Hotmart step fails once, to show the retry */
  failedOnce?: boolean;
}

/* the 12 steps of the V3 → V8 import, in the order they must run */
const STEPS: [string, number][] = [
  ['iCourses', 42], ['iBatches', 118], ['iModules', 486], ['iLessons', 3920], ['iUsers', 18240], ['iAccessLog', 96400],
  ['iAccessCount', 18240], ['iEnrollments', 26310], ['iHotmart', 9875], ['iCertificates', 7412], ['iContents', 1260], ['iCpf', 7412],
];
const initial = (): Step[] =>
  STEPS.map(([id, total], i) => ({ id, total, done: i < 4 ? total : 0, state: i < 4 ? 'done' : 'idle' }));

const SEV = { done: 'success', running: 'info', queued: 'neutral', error: 'danger', idle: 'neutral' } as const;
const LABEL = { done: 'stDone', running: 'stRunning', queued: 'stQueued', error: 'stError', idle: 'stIdle' } as const;

export function ImportPanel() {
  const { x, language } = useX();
  const toast = useToast();
  const [steps, setSteps] = useState<Step[]>(initial);
  const n = (v: number) => new Intl.NumberFormat(language).format(v);
  const busy = steps.some((s) => s.state === 'running' || s.state === 'queued');

  // one tick: the running step advances; when it ends, the next queued one starts
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => {
      setSteps((list) => {
        const next = list.map((s) => ({ ...s }));
        let i = next.findIndex((s) => s.state === 'running');
        if (i < 0) {
          i = next.findIndex((s) => s.state === 'queued');
          if (i < 0) return list;
          next[i].state = 'running';
        }
        const s = next[i];
        s.done = Math.min(s.total, s.done + Math.ceil(s.total / 6));
        if (s.id === 'iHotmart' && !s.failedOnce && s.done > s.total / 2) {
          s.failedOnce = true;
          s.state = 'error';
          next.forEach((y) => y.state === 'queued' && (y.state = 'idle'));
        } else if (s.done >= s.total) s.state = 'done';
        return next;
      });
    }, 350);
    return () => clearInterval(timer);
  }, [busy]);

  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy && steps.every((s) => s.state === 'done')) toast.success(x('importFinished'));
    wasBusy.current = busy;
  }, [busy, steps, toast, x]);

  const queue = (ids: string[]) => setSteps((list) => list.map((s) => (ids.includes(s.id) ? { ...s, state: 'queued', done: s.state === 'error' ? s.done : 0 } : s)));
  const doneSteps = steps.filter((s) => s.state === 'done').length;
  const records = steps.reduce((sum, s) => sum + s.done, 0);
  const errors = steps.filter((s) => s.state === 'error');

  return (
    <div className="demo-stack">
      <PageHeader
        title={x('importTitle')}
        icon="download"
        breadcrumb
        actions={
          <>
            <Button label={x('reset')} icon="rotate-ccw" appearance="outline" severity="secondary" disabled={busy} onClick={() => setSteps(initial())} />
            <Button label={x('importAll')} icon="play" disabled={busy || doneSteps === steps.length} onClick={() => queue(steps.filter((s) => s.state !== 'done').map((s) => s.id))} />
          </>
        }
      >
        {x('importText')}
      </PageHeader>
      <StatGroup>
        <Stat label={x('stepsDone')} icon="list-checks" color="var(--success-solid)" value={`${doneSteps} / ${steps.length}`} />
        <Stat label={x('recordsImported')} icon="layers" color="var(--chart-1)" value={records} />
        <Stat label={x('errorsLabel')} icon="circle-alert" color="var(--danger-solid)" value={errors.length} />
      </StatGroup>
      {errors.length > 0 && <Alert severity="danger" title={x(errors[0].id)}>{x('importError')}</Alert>}
      <Progress value={records} max={steps.reduce((s, y) => s + y.total, 0)} showValue="end" animated={busy} label={x('recordsImported')} format={(v, m) => `${Math.round((v / m) * 100)}%`} />
      <Table
        label={x('importTitle')}
        rows={steps}
        getRowKey={(s) => s.id}
        columns={[
          { field: 'order', label: '#', width: '3rem', format: (_v, s) => String(steps.indexOf(s) + 1) },
          { field: 'id', label: x('importStep'), featured: true, format: (_v, s) => x(s.id) },
          { field: 'state', label: x('statusLabel'), width: '9rem', render: (s) => <Status label={x(LABEL[s.state])} severity={SEV[s.state]} /> },
          {
            field: 'done',
            label: x('recordsLabel'),
            width: '16rem',
            render: (s) => (
              <div className="clms-step-progress">
                <Progress value={s.done} max={s.total} height="sm" color={s.state === 'error' ? 'danger' : s.state === 'done' ? 'success' : 'primary'} animated={s.state === 'running'} />
                <small>{x('records', { done: n(s.done), total: n(s.total) })}</small>
              </div>
            ),
          },
        ]}
        actions={(s) =>
          s.state === 'error' ? (
            <RowAction icon="refresh-cw" label={x('retry')} severity="danger" onClick={() => queue([s.id])} />
          ) : (
            <RowAction icon="play" label={`${x('importStep')} ${x(s.id)}`} severity="primary" onClick={() => !busy && s.state !== 'done' && queue([s.id])} />
          )
        }
      />
    </div>
  );
}
