import { useEffect, useMemo, useState } from 'react';
import { Button, PageHeader, Progress, RowAction, SelectField, Stat, StatGroup, Status, Table, useToast } from '../../../../src';
import { ENROLLMENTS, MODULES } from './data';
import { useX } from './Student';

/* ---------------- shared samples ---------------- */

const BATCHES = ENROLLMENTS.slice(0, 4);
const LESSONS = MODULES.flatMap((m) => m.lessons.map(([id, min]) => ({ id, module: m.id, minutes: min })));
type VideoState = 'withVideo' | 'withoutVideo' | 'onVimeo';
const stateOf = (i: number): VideoState => (i % 7 === 5 ? 'withoutVideo' : i % 5 === 3 ? 'onVimeo' : 'withVideo');
const mb = (min: number) => Math.round(min * 11.3);

function useBatchOptions() {
  const { x, course } = useX();
  return BATCHES.map((e) => ({ value: e.id, label: `${course(e)} · ${x('batch', { n: e.batch })}` }));
}

/* ---------------- Análise ---------------- */

export function VideoAnalysis() {
  const { x, language } = useX();
  const batches = useBatchOptions();
  const [batch, setBatch] = useState<string | null>(batches[0].value);
  const shift = BATCHES.findIndex((b) => b.id === batch);
  const rows = LESSONS.map((l, i) => ({ ...l, state: stateOf(i + shift) }));
  const count = (s: VideoState) => rows.filter((r) => r.state === s).length;
  const n = (v: number) => new Intl.NumberFormat(language).format(v);
  return (
    <div className="demo-stack">
      <PageHeader title={x('analysis')} icon="video" breadcrumb>
        {x('analysisText')}
      </PageHeader>
      <div className="clms-toolbar clms-toolbar--start">
        <SelectField label={x('chooseBatch')} value={batch} onChange={(v) => v && setBatch(v)} options={batches} />
      </div>
      <StatGroup>
        <Stat label={x('withVideo')} icon="circle-check" color="var(--success-solid)" value={count('withVideo')} />
        <Stat label={x('onVimeo')} icon="cloud-upload" color="var(--warning-solid)" value={count('onVimeo')} />
        <Stat label={x('withoutVideo')} icon="circle-alert" color="var(--danger-solid)" value={count('withoutVideo')} />
      </StatGroup>
      <Table
        label={x('analysis')}
        rows={rows}
        getRowKey={(r) => r.id}
        columns={[
          { field: 'module', label: x('module'), format: (_v, r) => x(r.module) },
          { field: 'id', label: x('lesson'), featured: true, format: (_v, r) => x(r.id) },
          { field: 'minutes', label: x('duration'), width: '7rem', format: (v) => `${v} min` },
          { field: 'size', label: x('size'), width: '7rem', align: 'right', format: (_v, r) => (r.state === 'withoutVideo' ? '—' : `${n(mb(r.minutes))} MB`) },
          {
            field: 'state',
            label: x('video'),
            width: '10rem',
            render: (r) => <Status label={x(r.state)} severity={r.state === 'withVideo' ? 'success' : r.state === 'onVimeo' ? 'warning' : 'danger'} />,
          },
        ]}
      />
    </div>
  );
}

/* ---------------- Download do Vimeo ---------------- */

type DlState = 'vDownloaded' | 'vPending' | 'vDownloading' | 'vError';
interface VimeoVideo {
  id: number;
  lesson: string;
  minutes: number;
  state: DlState;
  progress: number;
}
const vimeoInitial = (): VimeoVideo[] =>
  LESSONS.map((l, i) => ({
    id: 845120300 + i * 137,
    lesson: l.id,
    minutes: l.minutes,
    state: i % 6 === 4 ? 'vError' : i < 7 ? 'vDownloaded' : 'vPending',
    progress: i < 7 && i % 6 !== 4 ? 100 : 0,
  }));
const DL_SEV = { vDownloaded: 'success', vPending: 'neutral', vDownloading: 'info', vError: 'danger' } as const;

export function VimeoDownload() {
  const { x, language } = useX();
  const toast = useToast();
  const [videos, setVideos] = useState(vimeoInitial);
  const [syncing, setSyncing] = useState<'' | 'sync' | 'check'>('');
  const downloading = videos.some((v) => v.state === 'vDownloading');
  const n = (v: number) => new Intl.NumberFormat(language).format(v);
  const count = (s: DlState) => videos.filter((v) => v.state === s).length;

  useEffect(() => {
    if (!downloading) return;
    const timer = setInterval(() => {
      setVideos((list) => {
        const next = list.map((v) => ({ ...v }));
        const v = next.find((y) => y.state === 'vDownloading');
        if (!v) return list;
        v.progress = Math.min(100, v.progress + 34);
        if (v.progress >= 100) v.state = 'vDownloaded';
        return next;
      });
    }, 300);
    return () => clearInterval(timer);
  }, [downloading]);

  const prevDownloading = useMemo(() => ({ current: false }), []);
  useEffect(() => {
    if (prevDownloading.current && !downloading) toast.success(x('downloadsDone'));
    prevDownloading.current = downloading;
  }, [downloading, prevDownloading, toast, x]);

  const fake = (kind: 'sync' | 'check') => {
    setSyncing(kind);
    setTimeout(() => {
      setSyncing('');
      toast.success(kind === 'sync' ? x('catalogSynced') : x('filesChecked'), x('videosCount', { n: videos.length }));
    }, 900);
  };
  const start = (states: DlState[], ids?: number[]) => setVideos((list) => list.map((v) => (states.includes(v.state) && (!ids || ids.includes(v.id)) ? { ...v, state: 'vDownloading', progress: 0 } : v)));

  return (
    <div className="demo-stack">
      <PageHeader title={x('vimeo')} icon="download" breadcrumb>
        {x('vimeoText')}
      </PageHeader>
      <div className="clms-actions-bar">
        <Button label={x('syncCatalog')} icon="refresh-cw" appearance="outline" severity="secondary" loading={syncing === 'sync'} disabled={!!syncing || downloading} onClick={() => fake('sync')} />
        <Button label={x('checkFiles')} icon="list-checks" appearance="outline" severity="secondary" loading={syncing === 'check'} disabled={!!syncing || downloading} onClick={() => fake('check')} />
        <Button label={x('retryAll')} icon="rotate-ccw" appearance="outline" severity="danger" disabled={!count('vError') || downloading} onClick={() => start(['vError'])} />
        <Button label={x('downloadPending')} icon="download" disabled={!count('vPending') || downloading} onClick={() => start(['vPending'])} />
      </div>
      <StatGroup>
        <Stat label={x('catalog')} icon="video" color="var(--chart-1)" value={videos.length} />
        <Stat label={x('downloaded')} icon="circle-check" color="var(--success-solid)" value={count('vDownloaded')} />
        <Stat label={x('pendingDl')} icon="clock" color="var(--warning-solid)" value={count('vPending') + count('vDownloading')} />
        <Stat label={x('withError')} icon="circle-alert" color="var(--danger-solid)" value={count('vError')} />
      </StatGroup>
      <Table
        label={x('vimeo')}
        rows={videos}
        getRowKey={(v) => v.id}
        columns={[
          { field: 'id', label: x('vimeoId'), width: '9rem' },
          { field: 'lesson', label: x('lesson'), featured: true, format: (_v, v) => x(v.lesson) },
          { field: 'minutes', label: x('size'), width: '7rem', align: 'right', format: (_v, v) => `${n(mb(v.minutes))} MB` },
          {
            field: 'state',
            label: x('statusLabel'),
            width: '12rem',
            render: (v) =>
              v.state === 'vDownloading' ? (
                <Progress value={v.progress} height="sm" animated showValue="end" />
              ) : (
                <Status label={x(v.state)} severity={DL_SEV[v.state]} />
              ),
          },
        ]}
        actions={(v) =>
          v.state === 'vError' || v.state === 'vPending' ? (
            <RowAction icon={v.state === 'vError' ? 'refresh-cw' : 'download'} label={v.state === 'vError' ? x('retry') : x('downloadOne')} severity={v.state === 'vError' ? 'danger' : 'primary'} onClick={() => !downloading && start([v.state], [v.id])} />
          ) : null
        }
      />
    </div>
  );
}

/* ---------------- Upload para o S3 ---------------- */

export function S3Upload() {
  const { x, language } = useX();
  const toast = useToast();
  const batches = useBatchOptions();
  const [batch, setBatch] = useState<string | null>(batches[1].value);
  const files = useMemo(() => LESSONS.slice(0, 8).map((l, i) => ({ file: `${845120300 + i * 137}.mp4`, guess: i === 5 ? null : l.id, minutes: l.minutes })), []);
  const [map, setMap] = useState<Record<string, string | null>>(() => Object.fromEntries(files.map((f) => [f.file, f.guess])));
  const [sending, setSending] = useState(0);
  const n = (v: number) => new Intl.NumberFormat(language).format(v);
  const mapped = files.filter((f) => map[f.file]).length;
  const lessonOptions = LESSONS.map((l) => ({ value: l.id, label: x(l.id), group: x(l.module) }));

  useEffect(() => {
    if (!sending) return;
    if (sending >= 100) {
      setSending(0);
      toast.success(x('uploaded'), x('mapped', { n: mapped, total: files.length }));
      return;
    }
    const t = setTimeout(() => setSending((s) => s + 20), 250);
    return () => clearTimeout(t);
  }, [sending, mapped, files.length, toast, x]);

  return (
    <div className="demo-stack">
      <PageHeader
        title={x('s3')}
        icon="cloud-upload"
        breadcrumb
        actions={<Button label={x('sendToS3')} icon="cloud-upload" loading={sending > 0} disabled={!mapped} onClick={() => setSending(1)} />}
      >
        {x('s3Text')}
      </PageHeader>
      <div className="clms-toolbar clms-toolbar--start">
        <SelectField label={x('chooseBatch')} value={batch} onChange={(v) => v && setBatch(v)} options={batches} />
        <span className="clms-note">{x('mapped', { n: mapped, total: files.length })}</span>
      </div>
      {sending > 0 && <Progress value={sending} animated showValue="end" label={x('sendToS3')} />}
      <Table
        label={x('s3')}
        rows={files}
        getRowKey={(f) => f.file}
        columns={[
          { field: 'file', label: x('localFile'), featured: true, width: '12rem' },
          { field: 'minutes', label: x('size'), width: '7rem', align: 'right', format: (_v, f) => `${n(mb(f.minutes))} MB` },
          {
            field: 'guess',
            label: x('targetLesson'),
            render: (f) => (
              <SelectField
                variant="inline"
                aria-label={`${x('targetLesson')}: ${f.file}`}
                placeholder={x('noLesson')}
                clearButton
                value={map[f.file]}
                onChange={(v) => setMap((m) => ({ ...m, [f.file]: v }))}
                options={lessonOptions}
              />
            ),
          },
          { field: 'ok', label: x('statusLabel'), width: '8rem', render: (f) => (map[f.file] ? <Status label={x('ready')} severity="success" /> : <Status label={x('noLesson')} severity="warning" />) },
        ]}
      />
    </div>
  );
}
