import { useRef, useState } from 'react';
import {
  Button,
  PageHeader,
  AttachmentField,
  SearchField,
  ChassisField,
  CityField,
  CnhField,
  CnpjField,
  CpfField,
  CpfCnpjField,
  EmailField,
  ImeiField,
  CheckboxField,
  LicensePlateField,
  RenavamField,
  SelectField,
  PasswordField,
  PhoneField,
  TextField,
  PersonTypeField,
  StateField,
  MultiStateField,
  ChoiceGroup,
  Form,
  FormSection,
  Picklist,
  FileViewer,
  isCpf,
  useToast,
  type Attachment,
  type AttachmentFieldRef,
  type City,
  type PicklistValue,
} from '../../src';
import { Block, portrait } from './Block';
import { PAYMENT_OPTIONS } from './data';
import { useT, type DemoTranslator } from '../i18n/useT';

interface Employee {
  id: number;
  name: string;
  registration: string;
  unit: string;
}

const EMPLOYEES: Employee[] = [
  'Ana Pereira',
  'Bruno Lima',
  'Carla Dias',
  'Daniel Moreira',
  'Eduarda Martins',
  'Fábio Andrade',
  'Gabriela Rocha',
  'Henrique Alves',
  'Isabela Costa',
  'João Ribeiro',
  'Larissa Gomes',
  'Marcelo Nunes',
].map((name, i) => ({ id: i + 1, name, registration: `${2010 + i}${String(i * 37).padStart(4, '0')}`, unit: ['TI', 'RH', 'Financeiro', 'Jurídico'][i % 4] }));

// simulates the module's API: variable delay, to show stale responses being discarded
const searchEmployees = (term: string) =>
  new Promise<Employee[]>((r) =>
    setTimeout(() => r(EMPLOYEES.filter((s) => s.name.toLowerCase().includes(term.toLowerCase()))), 300 + Math.random() * 500),
  );

const CITIES: Record<string, string[]> = {
  PR: ['Curitiba', 'Londrina', 'Maringá', 'Ponta Grossa', 'Cascavel', 'São José dos Pinhais', 'Foz do Iguaçu', 'Colombo', 'Guarapuava', 'Paranaguá'],
  SP: ['São Paulo', 'Campinas', 'Guarulhos', 'São Bernardo do Campo', 'Santos', 'Ribeirão Preto', 'Sorocaba'],
  GO: ['Goiânia', 'Aparecida de Goiânia', 'Anápolis', 'Rio Verde', 'Luziânia'],
};
const searchCities = async (uf: string): Promise<City[]> => (CITIES[uf] ?? []).map((name, i) => ({ id: `${uf}-${i}`, name }));

const PERMISSIONS = (t: DemoTranslator['t']) => ([t('pages.fields.texts.createOrder'), t('pages.fields.texts.editOrder'), t('pages.fields.texts.deleteOrder'), t('pages.fields.texts.approveDiscount'), t('pages.fields.texts.issueInvoice'), t('pages.fields.texts.manageCategories'), t('pages.fields.texts.viewReports'), t('pages.fields.texts.exportData')]);

const FILES: Record<string, Attachment | null> = {
  image: { name: 'perfil.svg', size: 17_500, type: 'image/svg+xml', url: portrait('#1f5fe0', 'AP') },
  other: { name: 'relatorio-final.xlsx', size: 1_482_000, type: 'application/vnd.ms-excel', url: '#' },
  withoutUrl: { name: 'reuniao-gravada.mp4', size: 0, type: 'video/mp4' },
};

const INITIAL_ATTACHMENTS: Attachment[] = [
  { name: 'retrato-ana.svg', size: 18_432, type: 'image/svg+xml', url: portrait('#1f5fe0', 'AP') },
  { name: 'proposta-comercial-2026.docx', size: 254_000, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
];

export function FieldsPage() {
  const { t, tc } = useT();
  const toast = useToast();
  const attachmentRef = useRef<AttachmentFieldRef>(null);
  const [doc, setDoc] = useState({ cpf: '529.982.247-24', cnpj: '', cpfCnpj: '', email: '', phone: '', mobile: '', plate: '', renavam: '', chassis: '', cnh: '', imei: '' });
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [uf, setUf] = useState<string | null>('PR');
  const [states, setStates] = useState<string[]>(['PR', 'SC']);
  const [city, setCity] = useState<City | string | null>(null);
  const [customCity, setCustomCity] = useState<City | string | null>('');
  const [personType, setPersonType] = useState<'F' | 'J' | null>('F');
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [permissions, setPermissions] = useState<PicklistValue<string>>({ source: PERMISSIONS(t).slice(2), target: PERMISSIONS(t).slice(0, 2) });
  const [attachments, setAttachments] = useState<Attachment[]>(INITIAL_ATTACHMENTS);
  const [file, setFile] = useState('image');
  const [text, setText] = useState('');
  const [esc, setChoice] = useState('month');
  const [radio, setRadio] = useState('a');
  const [checkbox, setCheckbox] = useState(true);
  const [key, setKey] = useState(false);

  const change = (k: keyof typeof doc) => (v: string) => setDoc((d) => ({ ...d, [k]: v }));

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.fields.title')} icon="pencil" breadcrumb />

      <Block title={t('pages.fields.sections.basicFields')} description={t('pages.fields.texts.textIconErrorWarning')}>
        <div className="demo-grid">
          <TextField label={t('pages.fields.texts.text')} placeholder={t('pages.fields.texts.type')} value={text} onChange={setText} tooltip={t('pages.fields.texts.helpText')} />
          <TextField label={t('pages.fields.texts.icon')} icon="search" placeholder={t('pages.fields.texts.search')} />
          <TextField label={t('pages.fields.texts.requiredError')} required error={t('pages.fields.texts.requiredField')} />
          <TextField label={t('pages.fields.texts.warning')} warning={t('pages.fields.texts.checkValueCorrect')} defaultValue="123" />
          <TextField label={t('pages.fields.texts.disabled')} disabled defaultValue={t('pages.fields.texts.notEditable')} />
          <TextField label={t('pages.fields.texts.readOnly')} readOnly defaultValue={t('pages.fields.texts.readOnly')} />
          <SelectField label={t('pages.fields.texts.select')} options={PAYMENT_OPTIONS.map((o) => ({ ...o, label: tc(o.label) }))} placeholder={t('pages.fields.texts.paymentMethod')} />
        </div>
        <div className="demo-line">
          <TextField variant="inline" label={t('pages.fields.texts.inline')} placeholder={t('pages.fields.texts.value')} />
          <SelectField variant="inline" label={t('pages.fields.texts.payment')} options={PAYMENT_OPTIONS.map((o) => ({ ...o, label: tc(o.label) }))} placeholder={t('pages.fields.texts.all')} />
        </div>
      </Block>

      <Block title={t('pages.fields.sections.choicesCheckboxes')}>
        <div className="demo-line">
          <ChoiceGroup
            label={t('pages.fields.texts.segmented')}
            options={[
              { value: 'day', label: t('pages.fields.texts.day') },
              { value: 'week', label: t('pages.fields.texts.week') },
              { value: 'month', label: t('pages.fields.texts.month') },
            ]}
            value={esc}
            onChange={setChoice}
          />
          <ChoiceGroup
            label={t('pages.fields.texts.radio')}
            appearance="radio"
            options={[
              { value: 'a', label: t('pages.fields.texts.option') },
              { value: 'b', label: t('pages.fields.texts.optionB') },
            ]}
            value={radio}
            onChange={setRadio}
          />
          <CheckboxField label={t('pages.fields.texts.checkbox')} value={checkbox} onChange={setCheckbox} />
          <CheckboxField label={t('pages.fields.texts.switch')} appearance="switch" value={key} onChange={setKey} />
        </div>
      </Block>

      <Block
        title={t('pages.fields.sections.typedBrazilianFields')}
        description={t('pages.fields.texts.maskPlaceholderValidationCome')}
      >
        <div className="demo-grid">
          <CpfField label={t('pages.fields.texts.cpf')} value={doc.cpf} onChange={change('cpf')} />
          <CnpjField label={t('pages.fields.texts.cnpj')} value={doc.cnpj} onChange={change('cnpj')} tooltip={t('pages.fields.texts.test11222333')} />
          <CpfCnpjField label={t('pages.fields.texts.cpfCnpj')} value={doc.cpfCnpj} onChange={change('cpfCnpj')} tooltip={t('pages.fields.texts.maskChangesLength')} />
          <EmailField label={t('pages.fields.texts.email')} value={doc.email} onChange={change('email')} />
          <PhoneField label={t('pages.fields.texts.phone')} value={doc.phone} onChange={change('phone')} tooltip={t('pages.fields.texts.landlineMobile')} />
          <PhoneField label={t('pages.fields.texts.mobile')} type="mobile" value={doc.mobile} onChange={change('mobile')} />
          <LicensePlateField label={t('pages.fields.texts.licensePlate')} value={doc.plate} onChange={change('plate')} tooltip={t('pages.fields.texts.oldFormatMercosur')} />
          <RenavamField label={t('pages.fields.texts.renavam')} value={doc.renavam} onChange={change('renavam')} />
          <ChassisField label={t('pages.fields.texts.vin')} value={doc.chassis} onChange={change('chassis')} tooltip={t('pages.fields.texts.test9bwzzz377vt004251')} />
          <CnhField label={t('pages.fields.texts.driversLicenseCnh')} value={doc.cnh} onChange={change('cnh')} tooltip={t('pages.fields.texts.test02650306461')} />
          <ImeiField label={t('pages.fields.texts.imei')} value={doc.imei} onChange={change('imei')} tooltip={t('pages.fields.texts.test490154203237518')} />
        </div>
      </Block>

      <Block title={t('pages.fields.sections.domainStateCityPerson')} description={t('pages.fields.texts.changingStateClearsSelected')}>
        <div className="demo-grid">
          <StateField label={t('pages.fields.texts.state')} value={uf} onChange={setUf} />
          <CityField label={t('pages.fields.texts.city')} uf={uf ?? ''} searchByState={searchCities} value={city} onChange={setCity} tooltip={t('pages.fields.texts.suggestionsPrSpGo')} />
          <CityField label={t('pages.fields.texts.cityFreeText')} uf={uf ?? ''} value={customCity} onChange={setCustomCity} tooltip={t('pages.fields.texts.withoutSearchbystateAcceptsText')} />
          <PersonTypeField label={t('pages.fields.texts.personType')} value={personType} onChange={setPersonType} />
          <MultiStateField className="kl-col-2" label={t('pages.fields.texts.statesServed')} display="abbr" value={states} onChange={setStates} clearButton />
        </div>
      </Block>

      <Block title={t('pages.fields.sections.remoteSearch')} description={t('pages.fields.texts.waitsTypingStopDiscards')}>
        <div className="demo-grid-2">
          <SearchField<Employee>
            label={t('pages.fields.texts.employeeCharge')}
            search={searchEmployees}
            toLabel={(s) => s.name}
            toDetail={(s) => `Matrícula ${s.registration} · ${s.unit}`}
            value={employee}
            onChange={setEmployee}
            placeholder={t('pages.fields.texts.typeName')}
          />
          <div className="demo-util-result">{t('pages.fields.texts.value2')}{employee ? JSON.stringify(employee) : 'null'}</div>
        </div>
      </Block>

      <Block title={t('pages.fields.sections.password')}>
        <div className="demo-grid-2">
          <PasswordField label={t('pages.fields.texts.currentPassword')} value={password} onChange={setPassword} tooltip={t('pages.fields.texts.loginNoMeterPolicy')} />
          <PasswordField
            label={t('pages.fields.texts.newPassword')}
            strength
            policy={{ min: 10, requireUppercase: true, requireDigit: true, requireSymbol: true }}
            autoComplete="new-password"
            value={newPassword}
            onChange={setNewPassword}
          />
          <PasswordField
            label={t('pages.fields.texts.confirmNewPassword')}
            autoComplete="new-password"
            value={confirm}
            onChange={setConfirm}
            validate={(v) => (v === newPassword ? '' : tc('As senhas não conferem'))}
          />
        </div>
      </Block>

      <Block title={t('pages.fields.sections.picklist')} description={t('pages.fields.texts.clickCtrlSeveralDouble')}>
        <Picklist label={t('pages.fields.texts.profilePermissions')} sourceLabel={t('pages.fields.texts.available')} targetLabel={tc("Concedidas")} filter value={permissions} onChange={setPermissions} />
      </Block>

      <Block title={t('pages.fields.sections.attachments')} description={t('pages.fields.texts.clickAttachmentOpenViewer')}>
        <AttachmentField ref={attachmentRef} label={t('pages.fields.texts.documents')} value={attachments} onChange={setAttachments} maxSize={5 * 1024 * 1024} accept="image/*,.pdf,.doc,.docx" />
        <div className="demo-line">
          <Button
            label={t('pages.fields.texts.uploadAttachments')}
            icon="upload"
            severity="secondary"
            onClick={() => {
              const fromSession = attachments.filter((a) => attachmentRef.current?.getFile(a));
              toast.info(t('pages.fields.texts.simulatedUpload'), t('pages.fields.texts.newFileSSession', { n: fromSession.length, v: attachments.length - fromSession.length }));
            }}
          />
        </div>
      </Block>

      <Block title={t('pages.fields.sections.fileViewer')} description={t('pages.fields.texts.imagesZoom0Fits')}>
        <ChoiceGroup
          label={t('pages.fields.texts.file')}
          value={file}
          onChange={setFile}
          options={[
            { value: 'image', label: t('pages.fields.texts.image') },
            { value: 'other', label: t('pages.fields.texts.spreadsheetNotRendered') },
            { value: 'withoutUrl', label: t('pages.fields.texts.noUrl') },
          ]}
        />
        <div style={{ height: '22rem', display: 'flex', border: 'var(--hairline) solid var(--border)', borderRadius: 'var(--r-card)', overflow: 'hidden' }}>
          <FileViewer file={FILES[file]} onFail={(a) => toast.danger(t('pages.fields.texts.failedLoad'), tc(a.name))} />
        </div>
      </Block>

      <Block title={t('pages.fields.sections.issuesRevealedSave')} description={t('pages.fields.texts.withoutTouchingFieldsClick')}>
        <FormDemo />
      </Block>
    </div>
  );
}

const EMPTY_FORM = { email: '', cpf: '', assignee: null as Employee | null, attachments: [] as Attachment[] };

function FormDemo() {
  const { t } = useT();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [req, setRequired] = useState(EMPTY_FORM);
  return (
    <>
      <div className="demo-line">
        <Button
          label={t('pages.fields.texts.openForm')}
          icon="app-window"
          severity="secondary"
          onClick={() => {
            setRequired(EMPTY_FORM);
            setOpen(true);
          }}
        />
      </div>
      <Form
        layout="modal"
        entity="servidor"
        size="medium"
        open={open}
        onCancel={() => setOpen(false)}
        onSave={() => {
          const ok = req.email && isCpf(req.cpf) && req.assignee && req.attachments.length;
          if (ok) {
            setOpen(false);
            toast.success(t('pages.fields.texts.employeeSaved'));
          }
        }}
      >
        <FormSection legend={t('pages.fields.sections.identification')} icon="id-card">
          <CpfField label={t('pages.fields.texts.cpf')} required value={req.cpf} onChange={(cpf) => setRequired((o) => ({ ...o, cpf }))} />
          <EmailField className="kl-col-2" label={t('pages.fields.texts.email')} required value={req.email} onChange={(email) => setRequired((o) => ({ ...o, email }))} />
          <SearchField<Employee>
            className="kl-col-full"
            label={t('pages.fields.texts.directManager')}
            required
            search={searchEmployees}
            toLabel={(s) => s.name}
            value={req.assignee}
            onChange={(assignee) => setRequired((o) => ({ ...o, assignee }))}
          />
        </FormSection>
        <FormSection legend={t('pages.fields.sections.documents')} icon="paperclip">
          <AttachmentField className="kl-col-full" label={t('pages.fields.texts.appointmentOrder')} min={1} multiple={false} value={req.attachments} onChange={(attachments) => setRequired((o) => ({ ...o, attachments }))} />
        </FormSection>
      </Form>
    </>
  );
}
