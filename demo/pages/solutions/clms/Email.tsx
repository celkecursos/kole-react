import { useState, type FormEvent } from 'react';
import {
  AttachmentField,
  Badge,
  Button,
  Card,
  CheckboxField,
  PageHeader,
  Progress,
  RowAction,
  SelectField,
  Stat,
  StatGroup,
  Status,
  Tab,
  Table,
  Tabs,
  useToast,
  type Attachment,
} from '../../../../src';
import { CLMS } from './routes';
import { useX } from './Student';

type Navigate = (route: string) => void;

const MACHINES = [
  { id: 'mach1', emails: 5, contacts: 1842, on: true },
  { id: 'mach2', emails: 7, contacts: 963, on: true },
  { id: 'mach3', emails: 3, contacts: 214, on: false },
  { id: 'mach4', emails: 4, contacts: 3120, on: true },
];
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

/* ---------------- Máquinas ---------------- */

export function Machines({ navigate }: { navigate: Navigate }) {
  const { x, language } = useX();
  const toast = useToast();
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(MACHINES.map((m) => [m.id, m.on])));
  const n = (v: number) => new Intl.NumberFormat(language).format(v);
  return (
    <div className="demo-stack">
      <PageHeader title={x('machines')} icon="mail" breadcrumb actions={<Button label={x('newMachine')} icon="plus" onClick={() => toast.info(x('newMachine'))} />}>
        {x('machinesText')}
      </PageHeader>
      <Table
        label={x('machines')}
        rows={MACHINES}
        getRowKey={(m) => m.id}
        onRowClick={() => navigate(CLMS.sequence)}
        columns={[
          { field: 'id', label: x('name'), featured: true, format: (_v, m) => x(m.id) },
          { field: 'emails', label: x('sequences'), align: 'right', width: '8rem' },
          { field: 'contacts', label: x('contacts'), align: 'right', width: '8rem', format: (v) => n(Number(v)) },
          {
            field: 'on',
            label: x('statusLabel'),
            width: '9rem',
            render: (m) => (
              <span onClick={(e) => e.stopPropagation()}>
                <CheckboxField
                  appearance="switch"
                  label={on[m.id] ? x('on') : x('off')}
                  value={on[m.id]}
                  onChange={(v) => {
                    setOn((o) => ({ ...o, [m.id]: v }));
                    toast.success(v ? x('machineOn') : x('machineOff'), x(m.id));
                  }}
                />
              </span>
            ),
          },
        ]}
        actions={() => <RowAction icon="list" label={x('openSequence')} severity="primary" onClick={() => navigate(CLMS.sequence)} />}
      />
    </div>
  );
}

/* ---------------- Sequência ---------------- */

const SEQ = [
  { id: 'seq1', day: 0, sent: 1842, opens: 1203, clicks: 512 },
  { id: 'seq2', day: 1, sent: 1790, opens: 988, clicks: 377 },
  { id: 'seq3', day: 3, sent: 1655, opens: 801, clicks: 190 },
  { id: 'seq4', day: 7, sent: 1402, opens: 590, clicks: 141 },
  { id: 'seq5', day: 14, sent: 1104, opens: 497, clicks: 166 },
];

export function Sequence({ navigate }: { navigate: Navigate }) {
  const { x, language } = useX();
  const toast = useToast();
  const [list, setList] = useState(SEQ);
  const [changed, setChanged] = useState(false);
  const n = (v: number) => new Intl.NumberFormat(language).format(v);
  const sent = list.reduce((s, e) => s + e.sent, 0);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const l = [...list];
    [l[i], l[j]] = [l[j], l[i]];
    setList(l);
    setChanged(true);
  };
  return (
    <div className="demo-stack">
      <PageHeader
        title={x('mach1')}
        icon="list"
        breadcrumb
        actions={
          <>
            <Button label={x('machines')} icon="arrow-left" appearance="outline" severity="secondary" onClick={() => navigate(CLMS.email)} />
            {changed && (
              <Button
                label={x('save')}
                icon="check"
                onClick={() => {
                  setChanged(false);
                  toast.success(x('orderSaved'));
                }}
              />
            )}
            <Button label={x('newEmail')} icon="plus" appearance={changed ? 'outline' : 'solid'} onClick={() => toast.info(x('newEmail'))} />
          </>
        }
      >
        {x('sequenceText')}
      </PageHeader>
      <StatGroup>
        <Stat label={x('totalContacts')} icon="user" color="var(--chart-1)" value={1842} />
        <Stat label={x('sent')} icon="send" color="var(--chart-2)" value={sent} />
        <Stat label={x('openRate')} icon="mail" color="var(--success-solid)" value={`${pct(list.reduce((s, e) => s + e.opens, 0), sent).toLocaleString(language)}%`} />
        <Stat label={x('clickRate')} icon="arrow-right" color="var(--chart-3)" value={`${pct(list.reduce((s, e) => s + e.clicks, 0), sent).toLocaleString(language)}%`} />
      </StatGroup>
      <Table
        label={x('sequence')}
        rows={list}
        getRowKey={(e) => e.id}
        columns={[
          { field: 'day', label: x('sendAfter'), width: '7rem', render: (e) => <Badge appearance="soft" format="pill" color={e.day ? 'neutral' : 'primary'} label={e.day ? x('dayN', { n: e.day }) : x('immediately')} /> },
          { field: 'id', label: x('emailTitle'), featured: true, format: (_v, e) => x(e.id) },
          { field: 'sent', label: x('sent'), align: 'right', format: (v) => n(Number(v)) },
          {
            field: 'opens',
            label: x('opens'),
            width: '11rem',
            render: (e) => <Progress value={pct(e.opens, e.sent)} color="success" height="sm" showValue="end" format={(v) => `${v.toLocaleString(language)}%`} />,
          },
          {
            field: 'clicks',
            label: x('clicks'),
            width: '11rem',
            render: (e) => <Progress value={pct(e.clicks, e.sent)} height="sm" showValue="end" format={(v) => `${v.toLocaleString(language)}%`} />,
          },
        ]}
        actions={(e) => {
          const i = list.indexOf(e);
          return (
            <>
              <RowAction icon="arrow-up" label={x('moveUp', { name: x(e.id) })} onClick={() => move(i, -1)} />
              <RowAction icon="arrow-down" label={x('moveDown', { name: x(e.id) })} onClick={() => move(i, 1)} />
              <RowAction icon="pencil" label={x('edit')} severity="primary" onClick={() => toast.info(x(e.id))} />
            </>
          );
        }}
      />
    </div>
  );
}

/* ---------------- Contatos ---------------- */

export function Contacts() {
  const { x } = useX();
  const toast = useToast();
  const [tab, setTab] = useState('import');
  const [file, setFile] = useState<Attachment[]>([]);
  const [target, setTarget] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [dest, setDest] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const machines = MACHINES.map((m) => ({ value: m.id, label: x(m.id) }));
  const submitImport = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!file.length || !target) return;
    toast.success(x('contactsImported'), `${file[0].name} → ${x(target)}`);
    setFile([]);
    setTried(false);
  };
  const submitMove = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!source || !dest || source === dest) return;
    toast.success(x('contactsMoved'), `${x(source)} → ${x(dest)}`);
    setTried(false);
  };
  return (
    <div className="demo-stack">
      <PageHeader title={x('contacts')} icon="user" breadcrumb>
        {x('contactsText')}
      </PageHeader>
      <Card>
        <Tabs
          active={tab}
          onChange={(t) => {
            setTab(t);
            setTried(false);
          }}
          label={x('contacts')}
        >
          <Tab value="import" label={x('importContacts')} icon="upload">
            <form className="clms-form clms-form--2 clms-tab-body" onSubmit={submitImport} noValidate>
              <div className="clms-form-full">
                <AttachmentField label={x('csvFile')} tooltip={x('csvHint')} accept=".csv,text/csv" multiple={false} value={file} onChange={setFile} error={tried && !file.length ? x('chooseFile') : undefined} />
              </div>
              <SelectField label={x('targetMachine')} required value={target} onChange={setTarget} options={machines} error={tried && !target ? x('chooseMachine') : undefined} />
              <SelectField label={x('applyTag')} clearButton value={tag} onChange={setTag} options={TAGS.map((t) => ({ value: t.id, label: x(t.id) }))} />
              <div className="clms-form-actions clms-form-full">
                <Button type="submit" label={x('importButton')} icon="upload" />
              </div>
            </form>
          </Tab>
          <Tab value="move" label={x('moveContacts')} icon="arrow-right">
            <form className="clms-form clms-form--2 clms-tab-body" onSubmit={submitMove} noValidate>
              <SelectField label={x('sourceMachine')} required value={source} onChange={setSource} options={machines} error={tried && !source ? x('chooseMachine') : undefined} />
              <SelectField
                label={x('targetMachine')}
                required
                value={dest}
                onChange={setDest}
                options={machines}
                error={tried && !dest ? x('chooseMachine') : tried && dest === source ? x('differentMachines') : undefined}
              />
              <div className="clms-form-actions clms-form-full">
                <Button type="submit" label={x('moveButton')} icon="arrow-right" />
              </div>
            </form>
          </Tab>
        </Tabs>
      </Card>
    </div>
  );
}

/* ---------------- Tags ---------------- */

const TAGS = [
  { id: 'tag1', contacts: 412, created: '2025-03-04' },
  { id: 'tag2', contacts: 2210, created: '2025-05-19' },
  { id: 'tag3', contacts: 1284, created: '2025-01-10' },
  { id: 'tag4', contacts: 214, created: '2026-02-22' },
  { id: 'tag5', contacts: 538, created: '2026-06-30' },
];

export function Tags() {
  const { x, date, language } = useX();
  const toast = useToast();
  return (
    <div className="demo-stack">
      <PageHeader title={x('tags')} icon="tag" breadcrumb actions={<Button label={x('newTag')} icon="plus" onClick={() => toast.info(x('newTag'))} />}>
        {x('tagsText')}
      </PageHeader>
      <Table
        label={x('tags')}
        rows={TAGS}
        getRowKey={(t) => t.id}
        columns={[
          { field: 'id', label: x('name'), featured: true, render: (t) => <Badge appearance="soft" format="pill" color="primary" icon="tag" label={x(t.id)} /> },
          { field: 'contacts', label: x('contacts'), align: 'right', format: (v) => new Intl.NumberFormat(language).format(Number(v)) },
          { field: 'created', label: x('createdAt'), width: '8rem', format: (v) => date(String(v)) },
        ]}
        actions={(t) => <RowAction icon="pencil" label={x('edit')} severity="primary" onClick={() => toast.info(x(t.id))} />}
      />
    </div>
  );
}

/* ---------------- Ações automatizadas ---------------- */

const ACTIONS = [
  { id: 'act1', on: true, recursive: false },
  { id: 'act2', on: true, recursive: true },
  { id: 'act3', on: false, recursive: false },
];

export function Actions() {
  const { x } = useX();
  const toast = useToast();
  return (
    <div className="demo-stack">
      <PageHeader title={x('actionsTitle')} icon="repeat" breadcrumb actions={<Button label={x('newAction')} icon="plus" onClick={() => toast.info(x('newAction'))} />}>
        {x('actionsText')}
      </PageHeader>
      <Table
        label={x('actionsTitle')}
        rows={ACTIONS}
        getRowKey={(a) => a.id}
        columns={[
          { field: 'id', label: x('name'), featured: true, format: (_v, a) => x(a.id) },
          { field: 'on', label: x('trigger'), format: (_v, a) => x(`${a.id}T`) },
          { field: 'recursive', label: x('action'), format: (_v, a) => x(`${a.id}A`) },
          { field: 'created', label: x('recursive'), width: '7rem', format: (_v, a) => (a.recursive ? x('yes') : x('no')) },
          { field: 'status', label: x('statusLabel'), width: '7rem', render: (a) => <Status label={a.on ? x('on') : x('off')} severity={a.on ? 'success' : 'neutral'} /> },
        ]}
        actions={(a) => <RowAction icon="pencil" label={x('edit')} severity="primary" onClick={() => toast.info(x(a.id))} />}
      />
    </div>
  );
}

/* ---------------- Servidores ---------------- */

const SERVERS = [
  { id: 'mkt', type: 'marketing', provider: 'Amazon SES', sender: 'contato@exemplo.com', limit: 50000, today: 18420 },
  { id: 'trx', type: 'transactional', provider: 'SMTP', sender: 'nao-responda@exemplo.com', limit: 2000, today: 312 },
];

export function Servers() {
  const { x, language } = useX();
  const toast = useToast();
  const n = (v: number) => new Intl.NumberFormat(language).format(v);
  return (
    <div className="demo-stack">
      <PageHeader title={x('servers')} icon="send" breadcrumb actions={<Button label={x('newServer')} icon="plus" onClick={() => toast.info(x('newServer'))} />}>
        {x('serversText')}
      </PageHeader>
      <div className="clms-grid clms-grid--2">
        {SERVERS.map((s) => (
          <Card
            key={s.id}
            className="clms-server"
            title={s.provider}
            subtitle={x(s.type)}
            tools={<Status label={x('on')} severity="success" />}
            footer={<Button label={x('testSend')} icon="send" appearance="outline" severity="secondary" onClick={() => toast.success(x('testSent'), s.sender)} />}
          >
            <div className="clms-details">
              <span className="clms-detail">
                <small>{x('sender')}</small>
                <strong>{s.sender}</strong>
              </span>
              <span className="clms-detail">
                <small>{x('dailyLimit')}</small>
                <strong>{x('perDay', { n: n(s.limit) })}</strong>
              </span>
            </div>
            <Progress label={x('sentToday')} value={s.today} max={s.limit} showValue="end" height="sm" format={(v, m) => `${n(v)} / ${n(m)}`} />
          </Card>
        ))}
      </div>
    </div>
  );
}
