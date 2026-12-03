import { useState, type FormEvent } from 'react';
import { Alert, Button, CheckboxField, EmailField, LoginScreen, PasswordField, TextField, useToast } from '../../src';
import { version } from '../../package.json';
import { useT } from '../i18n/useT';

export type AccessMode = 'register' | 'forgot' | 'reset';

/**
 * The other access screens, in the same frame as the login (LoginScreen with its own form):
 * sign-up, forgot password and new password. Sample only: nothing is sent.
 */
export function AccessPage({ navigate, mode }: { navigate: (r: string) => void; mode: AccessMode }) {
  const { t } = useT();
  const x = (k: string) => t(`pages.login.texts.${k}` as never);
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const required = (v: string) => (attempted && !v.trim() ? x('fieldRequired') : undefined);
  const errors = {
    name: mode === 'register' ? required(name) : undefined,
    email: required(email),
    password: mode !== 'forgot' ? required(password) : undefined,
    confirm: mode !== 'forgot' ? required(confirm) ?? (attempted && confirm !== password ? x('passwordsDontMatch') : undefined) : undefined,
    terms: mode === 'register' && attempted && !terms ? x('mustAcceptTerms') : undefined,
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    const ok =
      !!email.trim() &&
      (mode !== 'register' || (!!name.trim() && terms)) &&
      (mode === 'forgot' || (!!password && password === confirm));
    if (!ok) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    setSending(false);
    if (mode === 'forgot') {
      setSent(true);
      return;
    }
    toast.success(mode === 'register' ? x('accountCreated') : x('passwordChanged'));
    navigate('/login');
  };

  const heading = {
    register: { title: x('createAccount'), description: x('createAccountDescription'), button: x('createAccount'), icon: 'user-plus' },
    forgot: { title: x('forgotTitle'), description: x('forgotDescription'), button: x('sendLink'), icon: 'mail' },
    reset: { title: x('resetTitle'), description: x('resetDescription'), button: x('savePassword'), icon: 'check' },
  }[mode];

  return (
    <LoginScreen
      variant="form"
      brand={{ name: 'Celke', subtitle: t('pages.login.texts.adminPanel') }}
      environment={{ label: t('pages.login.texts.staging'), severity: 'warning' }}
      title={heading.title}
      description={heading.description}
      actions={
        <>
          {mode === 'register' ? <a href="#/login">{x('alreadyHaveAccount')}</a> : <a href="#/login">{x('backToLogin')}</a>}
          {mode !== 'register' && <a href="#/login/register">{x('createAnAccount')}</a>}
        </>
      }
      footer={`Celke Kole · v${version}`}
    >
      {sent ? (
        <Alert severity="success" message={x('linkSent')} />
      ) : (
        <form className="kl-login-form" onSubmit={submit} noValidate>
          {mode === 'register' && <TextField label={x('name')} autoComplete="name" icon="user" required value={name} onChange={setName} error={errors.name} autoFocus />}
          <EmailField label={x('email')} autoComplete="email" required value={email} onChange={setEmail} error={errors.email} autoFocus={mode !== 'register'} />
          {mode !== 'forgot' && (
            <>
              <PasswordField label={mode === 'reset' ? x('resetTitle') : x('password')} autoComplete="new-password" strength required value={password} onChange={setPassword} error={errors.password} />
              <PasswordField label={x('confirmPassword')} autoComplete="new-password" required value={confirm} onChange={setConfirm} error={errors.confirm} />
            </>
          )}
          {mode === 'register' && <CheckboxField label={x('acceptTerms')} required value={terms} onChange={setTerms} error={errors.terms} />}
          <Button type="submit" label={heading.button} icon={heading.icon} block loading={sending} />
        </form>
      )}
    </LoginScreen>
  );
}
