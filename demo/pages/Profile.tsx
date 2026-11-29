import { useState } from 'react';
import {
  Avatar,
  Button,
  PageHeader,
  AttachmentField,
  CpfField,
  EmailField,
  PasswordField,
  TextField,
  Card,
  Details,
  ChoiceGroup,
  Form,
  FormSection,
  Photo,
  Icon,
  Status,
  formatNumber,
  isCpf,
  isEmail,
  useToast,
  type Attachment,
  type FormMenuItem,
} from '../../src';
import { portrait } from './Block';
import type { TextKey } from '../i18n/types';
import { useT, type DemoTranslator } from '../i18n/useT';
import { numberInLanguage } from '../i18n/formats';

export interface ProfileData {
  name: string;
  email: string;
  cpf: string;
  nickname: string;
  role: string;
  photo?: string;
  visiblePhoto: boolean;
  verified: boolean;
}

export const INITIAL_PROFILE: ProfileData = {
  name: 'Gabrielly Ribeiro da Silva',
  email: 'gabrielly.ribeiro@exemplo.com.br',
  cpf: '529.982.247-25',
  nickname: 'Gabi',
  role: 'Gerente comercial',
  photo: portrait('#1f5fe0', 'GR'),
  visiblePhoto: true,
  verified: true,
};

const BRL = numberInLanguage({ style: 'currency', currency: 'BRL' });

const RECENT_ORDERS = [
  { number: 'PED-2026-0057', customer: 'Mercado Bom Preço', total: 4870.4 },
  { number: 'PED-2026-0054', customer: 'Farmácia Vida Plena', total: 1239.9 },
  { number: 'PED-2026-0049', customer: 'Construtora Alicerce', total: 15320.0 },
];
const ACTIVITIES = (t: DemoTranslator['t']) => ([
  { icon: 'circle-check', text: t('pages.profile.texts.confirmedPaymentPed2026'), time: t('pages.profile.texts.n25MinAgo') },
  { icon: 'user-plus', text: t('pages.profile.texts.registeredCustomerPapelariaPonto'), time: t('pages.profile.texts.n2HAgo') },
  { icon: 'tag', text: t('pages.profile.texts.approved5DiscountPed'), time: 'ontem' },
]);

// each menu item is its own form, with an independent route and Save
const FORMS = [
  { id: 'edit', route: '/profile/edit', label: 'Editar perfil', icon: 'user-pen' },
  { id: 'password', route: '/profile/password', label: 'Editar senha', icon: 'lock' },
  { id: 'photo', route: '/profile/photo', label: 'Editar foto', icon: 'image' },
] as const;

type FormId = (typeof FORMS)[number]['id'];
/** Each form's label comes from the dictionary (the list above keeps the id and the route). */
const FORM_LABEL: Record<FormId, TextKey> = {
  edit: 'pages.profile.texts.editProfile',
  password: 'pages.profile.texts.editPassword',
  photo: 'pages.profile.texts.editPhoto',
};

interface ProfilePageProps {
  route: string;
  navigate: (r: string) => void;
  profile: ProfileData;
  onSave: (profile: ProfileData) => void;
}

export function ProfilePage(props: ProfilePageProps) {
  const current = FORMS.find((f) => f.route === props.route)?.id;
  // `key` resets the draft when switching forms
  return current ? <EditProfile key={current} current={current} {...props} /> : <ViewProfile {...props} />;
}

/* ---------------- visualizar ---------------- */

function ViewProfile({ navigate, profile }: ProfilePageProps) {
  const { t, language, tc } = useT();
  const served = 1248;
  return (
    <div className="demo-stack">
      <PageHeader
        title={t('pages.profile.title')}
        breadcrumb
        icon="user"
        actions={<Button label={t('pages.profile.texts.edit')} icon="pencil" severity="warning" onClick={() => navigate('/profile/edit')} />}
      />

      <div className="demo-profile">
        <div className="demo-profile-left">
          <Card>
            <div className="demo-profile-id">
              <div className="demo-profile-photo">
                {profile.photo ? <Photo name={tc(profile.name)} photos={profile.photo} size="md" zoomable /> : <Avatar name={tc(profile.name)} tone="dark" size="7.5rem" />}
                <button type="button" className="demo-profile-camera" aria-label={t('pages.profile.texts.editPhoto')} title={t('pages.profile.texts.editPhoto')} onClick={() => navigate('/profile/photo')}>
                  <Icon icon="camera" />
                </button>
              </div>
              <div className="demo-profile-name">
                <h2>{tc(profile.name)}</h2>
                {profile.verified && <Status label={t('pages.profile.texts.verified')} severity="success" icon="circle-check" />}
              </div>
              <span className="demo-profile-role">{tc(profile.role)}</span>
              <div className="demo-profile-stat">
                <strong title={String(served)}>{formatNumber(served, { language })}</strong>
                <span>{t('pages.profile.texts.ordersHandled')}</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="demo-profile-section-title">
              <Icon icon="user" />{t('pages.profile.texts.aboutMe')}</div>
            <div className="demo-stack-p">
              <Details label={t('pages.profile.texts.nickname')} value={profile.nickname || tc('Não informado')} layout="row" />
              <Details label={t('pages.profile.texts.email')} value={profile.email} layout="row" />
              <Details label={t('pages.profile.texts.cpf')} value={profile.cpf || tc('Não informado')} layout="row" />
              <Details label={t('pages.profile.texts.photoTeam')} value={profile.visiblePhoto ? tc('Visível') : tc('Oculta')} layout="row" />
            </div>
          </Card>
        </div>

        <div className="demo-profile-right">
          <Card>
            <div className="demo-profile-section-title">
              <span style={{ color: 'var(--primary)', display: 'inline-flex' }}>
                <Icon icon="shopping-cart" />
              </span>{t('pages.profile.texts.myLatestOrders')}</div>
            <ul className="demo-profile-list">
              {RECENT_ORDERS.map((p) => (
                <li key={p.number}>
                  <Icon icon="file" />
                  <span style={{ flex: 1 }}>
                    <a href="#/orders" className="demo-profile-list-title">
                      {p.number} — {p.customer}
                    </a>
                  </span>
                  <span className="demo-profile-list-sub">{BRL.format(p.total)}</span>
                </li>
              ))}
            </ul>
            <div className="demo-profile-more">
              <Button label={t('pages.profile.texts.seeMy128Orders')} icon="list" severity="secondary" onClick={() => navigate('/orders')} />
            </div>
          </Card>

          <Card>
            <div className="demo-profile-section-title">
              <span style={{ color: 'var(--accent-ink)', display: 'inline-flex' }}>
                <Icon icon="history" />
              </span>{t('pages.profile.texts.recentActivity')}</div>
            <ul className="demo-profile-list">
              {ACTIVITIES(t).map((a) => (
                <li key={a.text}>
                  <Icon icon={a.icon} />
                  <span>
                    <span className="demo-profile-list-title">{tc(a.text)}</span>
                    <span className="demo-profile-list-sub">{a.time}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------------- edit (3 forms with a side menu) ---------------- */

function EditProfile({ current, navigate, profile, onSave }: ProfilePageProps & { current: FormId }) {
  const { t, tc } = useT();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({ name: profile.name, email: profile.email, cpf: profile.cpf, nickname: profile.nickname });
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' });
  const [newPhoto, setNewPhoto] = useState<Attachment[]>([]);
  const [visiblePhoto, setPhotoInRanking] = useState(profile.visiblePhoto ? 'yes' : 'no');

  const menu: FormMenuItem[] = FORMS.map((f) => ({ id: f.id, label: t(FORM_LABEL[f.id]), icon: f.icon, href: `#${f.route}` }));

  // issues of the open form (the fields show the messages on their own)
  const pending = {
    edit: [!data.name.trim(), !isEmail(data.email), !isCpf(data.cpf), !data.nickname.trim()].filter(Boolean).length,
    password: [!password.current, password.next.length < 8, !password.confirm || password.next !== password.confirm].filter(Boolean).length,
    photo: 0,
  }[current];

  const save = () => {
    if (pending) {
      toast.warning(t('pages.profile.texts.someFieldsNeedFixing'), t('pages.profile.texts.fieldSReview', { pending }));
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      if (current === 'edit') {
        onSave({ ...profile, ...data });
        toast.success(t('pages.profile.texts.profileUpdated'));
      } else if (current === 'password') {
        setPassword({ current: '', next: '', confirm: '' });
        toast.success(t('pages.profile.texts.passwordChanged'), t('pages.profile.texts.useNewPasswordNext'));
      } else {
        onSave({ ...profile, photo: newPhoto[0]?.url ?? profile.photo, visiblePhoto: visiblePhoto === 'yes' });
        setNewPhoto([]);
        toast.success(t('pages.profile.texts.photoUpdated'));
      }
    }, 900);
  };

  return (
    <Form
      title={t('pages.profile.title')}
      icon="user"
      breadcrumb={[{ label: t(FORM_LABEL[current]) }]}
      menu={menu}
      menuTitle={t('pages.profile.texts.settings')}
      activeMenu={current}
      onSave={save}
      onCancel={() => navigate('/profile')}
      saving={saving}
      actions={<Button label={t('pages.profile.texts.viewProfile')} icon="eye" severity="secondary" appearance="text" onClick={() => navigate('/profile')} />}
    >
      {current === 'edit' && (
        <FormSection legend={t('pages.profile.sections.editProfile')} icon="user-pen">
          <TextField
            className="kl-col-2"
            label={t('pages.profile.texts.name')}
            required
            placeholder={t('pages.profile.texts.usersFullName')}
            value={data.name}
            onChange={(name) => setData((d) => ({ ...d, name }))}
          />
          <EmailField
            className="kl-col-2"
            label={t('pages.profile.texts.email')}
            required
            placeholder={t('pages.profile.texts.usersPreferredEmail')}
            value={data.email}
            onChange={(email) => setData((d) => ({ ...d, email }))}
          />
          <CpfField className="kl-col-2" label={t('pages.profile.texts.cpf')} required value={data.cpf} onChange={(cpf) => setData((d) => ({ ...d, cpf }))} />
          <TextField
            className="kl-col-2"
            label={t('pages.profile.texts.nickname')}
            required
            placeholder={t('pages.profile.texts.whatYouPreferCalled')}
            tooltip={t('pages.profile.texts.shownTeamGreetings')}
            value={data.nickname}
            onChange={(nickname) => setData((d) => ({ ...d, nickname }))}
          />
        </FormSection>
      )}

      {current === 'password' && (
        <FormSection legend={t('pages.profile.sections.changePassword')} icon="lock">
          <PasswordField
            className="kl-col-2"
            label={t('pages.profile.texts.currentPassword')}
            required
            placeholder={t('pages.profile.texts.enterYourCurrentPassword')}
            value={password.current}
            onChange={(v) => setPassword((s) => ({ ...s, current: v }))}
          />
          <div className="kl-col-2" />
          <PasswordField
            className="kl-col-2"
            label={t('pages.profile.texts.newPassword')}
            required
            strength
            autoComplete="new-password"
            placeholder={t('pages.profile.texts.least8Characters')}
            value={password.next}
            onChange={(v) => setPassword((s) => ({ ...s, next: v }))}
          />
          <PasswordField
            className="kl-col-2"
            label={t('pages.profile.texts.confirmNewPassword')}
            required
            autoComplete="new-password"
            placeholder={t('pages.profile.texts.repeatNewPassword')}
            value={password.confirm}
            onChange={(v) => setPassword((s) => ({ ...s, confirm: v }))}
            validate={(v) => (v === password.next ? '' : tc('As senhas não conferem'))}
          />
        </FormSection>
      )}

      {current === 'photo' && (
        <>
          <FormSection legend={t('pages.profile.sections.profilePhoto')} icon="image">
            <div className="demo-profile-photo-current">
              <Photo name={tc(profile.name)} photos={newPhoto[0]?.url ?? profile.photo} size="md" />
              <span>{newPhoto.length ? tc('Pré-visualização') : tc('Foto atual')}</span>
            </div>
            <AttachmentField
              className="kl-col-3"
              label={t('pages.profile.texts.chooseNewPhoto')}
              tooltip={t('pages.profile.texts.jpgPngWebpUp')}
              accept="image/*"
              multiple={false}
              maxSize={2 * 1024 * 1024}
              value={newPhoto}
              onChange={setNewPhoto}
            />
          </FormSection>
          <FormSection legend={t('pages.profile.sections.photoVisibility')} icon="eye">
            <ChoiceGroup
              className="kl-col-full"
              appearance="radio"
              label={t('pages.profile.texts.showMyPhotoTeam')}
              value={visiblePhoto}
              onChange={setPhotoInRanking}
              options={[
                { value: 'yes', label: t('pages.profile.texts.showTeam') },
                { value: 'no', label: t('pages.profile.texts.dontShow') },
              ]}
            />
          </FormSection>
        </>
      )}
    </Form>
  );
}
