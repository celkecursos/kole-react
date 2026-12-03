import { useState, type ReactNode } from 'react';
import {
  PageHeader,
  CurrencyField,
  SelectField,
  TextField,
  BR_STATES,
  Icon,
  ChoiceGroup,
  Status,
  FIELD_TYPES,
  FIELD_TYPE_LIST,
  PERSON_TYPES,
  applyMask,
  decodeJwt,
  jwtExpiration,
  formatBytes,
  formatCpfCnpj,
  formatNumber,
  fileIcon,
  initials,
  isJwtExpired,
  joinList,
  shortName,
  fileName,
  properName,
  normalize,
  numberToWords,
  parseBrDate,
  greetingByHour,
  dueStatus,
  relativeTime,
  severityColor,
  SEVERITIES,
  fileKind,
  entityTitle,
  validate,
  currencyToWords,
  type Mode,
  type FieldType,
} from '../../src';
import { Block } from './Block';
import { useT, type DemoTranslator } from '../i18n/useT';
import { activeLocale } from '../i18n/formats';

function Row({ code: codigo, children }: { code: string; children: ReactNode }) {
  return (
    <>
      <code>{codigo}</code>
      <div className="demo-util-result">{children}</div>
    </>
  );
}

// sample token (fake signature): only the payload is read
const EXAMPLE_JWT = (t: DemoTranslator['t']) => ([
  'eyJhbGciOiJIUzI1NiJ9',
  btoa(JSON.stringify({ sub: '52998224725', name: t('pages.utilities.texts.gabriellyRibeiroDaSilva'), iat: 1790000000, exp: 1790003600 }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, ''),
  'assinatura',
].join('.'));

export function UtilitiesPage() {
  const { t, language, tc } = useT();
  const [type, setType] = useState<FieldType | null>('cpf');
  const [typeValue, setTypeValue] = useState('529.982.247-25');
  const [number, setNumber] = useState('1234567');
  const [currency, setCurrency] = useState<number | null>(1500.5);
  const [items, setItems] = useState('Contato, Endereço, Documentos');
  const [data, setData] = useState('31/02/2026');
  const [due, setDue] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [entity, setEntity] = useState('veículo');
  const [mode, setMode] = useState<Mode>('create');
  const [name, setName] = useState('GABRIELLY RIBEIRO DA SILVA');
  const [bytes, setBytes] = useState('5242880');
  const [file, setFile] = useState('relatorio.xlsx');
  const [jwt, setJwt] = useState(EXAMPLE_JWT(t));

  const msg = type ? validate(type, typeValue, language) : '';
  const goal = type ? FIELD_TYPES[type] : null;
  const payload = decodeJwt(jwt);
  const exp = jwtExpiration(jwt);
  const dataBr = parseBrDate(data);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.utilities.title')} icon="code" breadcrumb />

      <Block title={t('pages.utilities.sections.validatorsFieldTypes')} description={t('pages.utilities.texts.validateTypeValueReturns')}>
        <div className="demo-grid">
          <SelectField<FieldType> label={t('pages.utilities.texts.type')} options={FIELD_TYPE_LIST.map((t) => ({ value: t, label: t }))} value={type} onChange={setType} />
          <TextField
            className="kl-col-2"
            label={t('pages.utilities.texts.value')}
            value={typeValue}
            onChange={(v) => setTypeValue(goal?.mask ? applyMask(v, goal.mask) : v)}
            placeholder={goal?.placeholder}
          />
          <div style={{ alignSelf: 'end' }}>
            {typeValue.trim() ? <Status label={msg || t('pages.utilities.texts.valid')} severity={msg ? 'danger' : 'success'} /> : <Status label={t('pages.utilities.texts.emptyValid')} />}
          </div>
        </div>
        <div className="demo-util">
          <Row code="FIELD_TYPES[tipo].mask">{goal?.mask ? JSON.stringify(goal.mask) : '— (digitação livre)'}</Row>
          <Row code="FIELD_TYPES[tipo].placeholder">{goal?.placeholder}</Row>
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.wordsDocuments')}>
        <div className="demo-grid">
          <TextField label={t('pages.utilities.texts.number')} value={number} onChange={(v) => setNumber(v.replace(/[^\d-]/g, ''))} inputMode="numeric" />
          <CurrencyField label={t('pages.utilities.texts.amountReais')} value={currency} onChange={setCurrency} />
          <TextField className="kl-col-2" label={t('pages.utilities.texts.itemsCommaSeparated')} value={items} onChange={setItems} />
        </div>
        <div className="demo-util">
          <Row code={`numberToWords(${number || 0})`}>{numberToWords(Number(number) || 0)}</Row>
          <Row code={`currencyToWords(${currency ?? 0})`}>{currencyToWords(currency ?? 0)}</Row>
          <Row code="joinList(itens)">{joinList(items.split(','), language)}</Row>
          <Row code="formatNumber(12400, { compact: true })">{formatNumber(12400, { compact: true , language })}</Row>
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.textNames')}>
        <div className="demo-grid">
          <TextField className="kl-col-2" label={t('pages.utilities.texts.name')} value={name} onChange={setName} />
        </div>
        <div className="demo-util">
          <Row code="properName(nome)">{properName(name)}</Row>
          <Row code="shortName(nome)">{shortName(name)}</Row>
          <Row code="initials(nome)">{initials(name)}</Row>
          <Row code="normalize(nome)">{normalize(name)}</Row>
          <Row code="greetingByHour()">{greetingByHour(undefined, language)}</Row>
          <Row code="formatCpfCnpj('11222333000181')">{formatCpfCnpj('11222333000181')}</Row>
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.brazilianDates')} description={t('pages.utilities.texts.roundTripValidation31')}>
        <div className="demo-grid">
          <TextField label={t('pages.utilities.texts.date')} mask="00/00/0000" placeholder={t('pages.utilities.texts.ddMmYyyy')} value={data} onChange={setData} />
        </div>
        <div className="demo-util">
          <Row code={`parseBrDate('${data}')`}>{dataBr ? dataBr.toString() : 'null'}</Row>
          {/* the same date in ISO (year-month-day), US (month/day/year) and Brazilian (day/month/year) */}
          <Row code="toISOString().slice(0, 10)">{dataBr ? dataBr.toISOString().slice(0, 10) : 'null'}</Row>
          <Row code="Intl.DateTimeFormat('en-US')">{dataBr ? new Intl.DateTimeFormat('en-US').format(dataBr) : 'null'}</Row>
          <Row code="Intl.DateTimeFormat('pt-BR')">{dataBr ? new Intl.DateTimeFormat('pt-BR').format(dataBr) : 'null'}</Row>
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.relativeTimeDeadlines')} description={t('pages.utilities.texts.yyyyMmDdDates')}>
        <div className="demo-grid">
          <TextField label={t('pages.utilities.texts.dueDate')} type="date" value={due} onChange={setDue} />
        </div>
        <div className="demo-util">
          <Row code="relativeTime(agora - 5 min)">{relativeTime(new Date(Date.now() - 5 * 60_000), undefined, language)}</Row>
          <Row code="relativeTime(agora - 26 h)">{relativeTime(new Date(Date.now() - 26 * 3_600_000), undefined, language)}</Row>
          <Row code="relativeTime(agora + 3 dias)">{relativeTime(new Date(Date.now() + 3 * 86_400_000), undefined, language)}</Row>
          {due && (
            <Row code={`dueStatus('${due}')`}>{JSON.stringify(dueStatus(due, undefined, undefined, language))}</Row>
          )}
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.entityScreenTitles')} description={t('pages.utilities.texts.verbNounNoArticle')}>
        <div className="demo-grid">
          <TextField label={t('pages.utilities.texts.entity')} value={entity} onChange={setEntity} />
          <ChoiceGroup
            className="kl-col-2"
            label={t('pages.utilities.texts.mode')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'create', label: t('pages.utilities.texts.new') },
              { value: 'edit', label: t('pages.utilities.texts.edit') },
              { value: 'view', label: t('pages.utilities.texts.read') },
            ]}
          />
        </div>
        <div className="demo-util">
          <Row code={`entityTitle('${entity}', '${mode}')`}>{entityTitle(entity, mode)}</Row>
          <Row code={`entityTitle({ name: 'contrato', create: 'Firmar contrato' }, '${mode}')`}>{entityTitle({ name: 'contrato', create: tc('Firmar contrato') }, mode)}</Row>
          <Row code={`fileName('Ficha: Cliente/Fornecedor "X"')`}>{fileName('Ficha: Cliente/Fornecedor "X"')}</Row>
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.attachments')}>
        <div className="demo-grid">
          <TextField label={t('pages.utilities.texts.bytes')} value={bytes} onChange={(v) => setBytes(v.replace(/\D/g, ''))} inputMode="numeric" />
          <TextField label={t('pages.utilities.texts.fileName')} value={file} onChange={setFile} />
        </div>
        <div className="demo-util">
          <Row code={`formatBytes(${bytes || 0})`}>{formatBytes(Number(bytes))}</Row>
          <Row code={`fileKind('', '${file}')`}>{fileKind('', file)}</Row>
          <Row code={`fileIcon('', '${file}')`}>
            <Icon icon={fileIcon('', file)} /> {fileIcon('', file)}
          </Row>
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.jwt')} description={t('pages.utilities.texts.onlyReadsPayloadDoes')}>
        <TextField label={t('pages.utilities.texts.token')} value={jwt} onChange={setJwt} />
        <div className="demo-util">
          <Row code="decodeJwt(token)">{payload ? JSON.stringify(payload) : 'null'}</Row>
          <Row code="jwtExpiration(token)">{exp ? exp.toLocaleString(activeLocale()) : 'null'}</Row>
          <Row code="isJwtExpired(token, 60)">{String(isJwtExpired(jwt, 60))}</Row>
        </div>
      </Block>

      <Block title={t('pages.utilities.sections.constantsSeverities')}>
        <div className="demo-util">
          <Row code="BR_STATES.length">{t('pages.utilities.texts.n26StatesDf', { n: BR_STATES.length })}</Row>
          <Row code="BR_STATES.find(e => e.uf === 'PR')">{JSON.stringify(BR_STATES.find((e) => e.uf === 'PR'))}</Row>
          <Row code="PERSON_TYPES">{JSON.stringify(PERSON_TYPES)}</Row>
          <Row code="severityColor(sev)">
            <span className="demo-line">
              {SEVERITIES.map((s) => (
                <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 12, height: 12, borderRadius: 3, background: severityColor(s) }} />
                  {s}
                </span>
              ))}
            </span>
          </Row>
        </div>
      </Block>
    </div>
  );
}
