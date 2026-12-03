import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { CheckboxField } from '../CheckboxField/CheckboxField';
import { PasswordField } from '../PasswordField/PasswordField';
import { CpfField, EmailField, TextField } from '../TextField/TextField';
import { Dialog } from '../Dialog/Dialog';
import { Tooltip } from '../Tooltip/Tooltip';
import type { Brand } from '../AppShell/AppShell';
import { useOptionalPreferences } from '../Preferences/Preferences';
import { Status } from '../Status/Status';
import './LoginScreen.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface LoginCredentials {
  user: string;
  password: string;
}

/**
 * `onLogin` result: nothing = signed in · `'code'` = ask for the two-step
 * verification code · `{ error }` = message for the user.
 */
export type LoginResult = void | 'code' | { error: string };

/** Institutional panel of the `content` model. */
export interface LoginIntro {
  /** Uppercase tagline above the title (e.g. "Plataforma comercial"). */
  tagline?: string;
  title: string;
  description?: ReactNode;
  /** Up to 3–4 strengths of the system, each with an icon. */
  highlights?: { icon: IconProp; text: string }[];
  /** Free content below the highlights (illustration, chart, testimonial). */
  extra?: ReactNode;
}

export interface LoginScreenProps {
  brand: Brand;
  /** `content` (default) = system presentation on the left + the form card · `form` = just the card, centered. */
  variant?: 'content' | 'form';
  /** Content of the left side in the `content` layout (disappears on narrow screens). */
  intro?: LoginIntro;
  /** Environment badge under the subtitle (Staging, Training…). Production: omit it. */
  environment?: { label: string; severity?: 'warning' | 'danger' | 'info' | 'neutral' };
  /** How the user identifies themselves (default: CPF). */
  identifier?: 'cpf' | 'email' | 'user';
  /** Identification already filled in (e.g. a demo or staging account). */
  defaultUser?: string;
  /** Password already filled in (demos only). */
  defaultPassword?: string;
  title?: string;
  description?: string;
  /** Signs in with the identification and password (required unless `children` brings another form). */
  onLogin?: (credentials: LoginCredentials) => Promise<LoginResult> | LoginResult;
  /** Confirms the 6-digit code; return `{ error }` to keep the dialog open. */
  onCodeConfirm?: (code: string, trustDevice: boolean) => Promise<void | { error: string }> | void | { error: string };
  /** Shows "Confiar neste dispositivo" in the code dialog (default: yes). */
  trustDevice?: boolean;
  /** Hint of "Confiar neste dispositivo" (e.g. for how long the code is not asked again). */
  trustDeviceHint?: string;
  /** Where the user finds the code (e.g. "Abra o aplicativo autenticador no celular…"). */
  codeInstruction?: string;
  /** Links below the code in the two-step dialog (e.g. "Use a recovery code" for whoever lost the phone). */
  codeActions?: ReactNode;
  /** Link under the password, right-aligned (e.g. "Esqueci minha senha"). */
  passwordLink?: ReactNode;
  /**
   * Extra content inside the sign-in form, right before the Sign in button (e.g. a captcha widget
   * shown only after failed attempts, or a notice). Not used when `children` brings another form.
   */
  beforeSubmit?: ReactNode;
  /** Links or buttons below Sign in. */
  actions?: ReactNode;
  footer?: ReactNode;
  /**
   * Another form in the same frame, in place of identification + password (sign-up, forgot
   * password, new password). `title` and `description` head it; `actions` and `footer` stay.
   */
  children?: ReactNode;
  className?: string;
}

const CODE_LENGTH = 6;

/** Institutional login screen: image + panel with identification, password and 2FA. */
export function LoginScreen({
  brand,
  variant: template = 'content',
  intro,
  environment,
  identifier = 'cpf',
  defaultUser = '',
  defaultPassword = '',
  title: titleProp,
  description: descriptionProp,
  onLogin,
  onCodeConfirm,
  trustDevice = true,
  trustDeviceHint,
  codeInstruction: codeInstructionsProp,
  codeActions,
  passwordLink,
  beforeSubmit,
  actions,
  footer,
  children,
  className,
}: LoginScreenProps) {
  const t = useMessages();
  const title = titleProp ?? t.login.title;
  const description = descriptionProp ?? t.login.subtitle;
  const codeInstructions = codeInstructionsProp ?? t.login.codeInstructions;
  const [user, setUser] = useState(defaultUser);
  const [password, setPassword] = useState(defaultPassword);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [askingCode, setAskingCode] = useState(false);
  const [code, setCode] = useState('');
  const [trust, setTrust] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const prefs = useOptionalPreferences();
  const titleId = useId();
  const withContent = template === 'content' && !!intro;

  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    if (!user.trim() || !password) return;
    setError('');
    setSigningIn(true);
    try {
      const r = await onLogin?.({ user, password });
      if (r === 'code') {
        setCode('');
        setTrust(false);
        setCodeError('');
        setAskingCode(true);
      } else if (r && typeof r === 'object') setError(r.error);
    } catch {
      setError(t.login.signInError);
    } finally {
      setSigningIn(false);
    }
  };

  const confirm = async (e?: FormEvent) => {
    e?.preventDefault();
    if (code.length !== CODE_LENGTH) {
      setCodeError(interpolate(t.login.enterDigits, { n: CODE_LENGTH }));
      return;
    }
    setConfirming(true);
    try {
      const r = await onCodeConfirm?.(code, trust);
      if (r && typeof r === 'object') setCodeError(r.error);
      else setAskingCode(false);
    } catch {
      setCodeError(t.login.codeError);
    } finally {
      setConfirming(false);
    }
  };

  const req = (v: string) => (attempted && !v.trim() ? t.common.requiredField : undefined);
  const userProps = { value: user, onChange: setUser, required: true, error: req(user), autoFocus: true };

  return (
    <div className={cx('kl-login', withContent ? 'kl-login--content' : 'kl-login--form', className)}>
      {/* decorative background: two blurred blobs + a grid that fades at the edges */}
      <div className="kl-login-background" aria-hidden="true">
        <span className="kl-login-blob kl-login-blob--1" />
        <span className="kl-login-blob kl-login-blob--2" />
        <span className="kl-login-grid" />
      </div>

      <header className="kl-login-head">
        <div className="kl-login-brand">
          {brand.logo ? (
            <img src={brand.logo} alt="" className="kl-login-logo" />
          ) : (
            <span className="kl-login-shield" aria-hidden="true">
              <Icon icon="shield" />
            </span>
          )}
          <div>
            <div className="kl-login-name">{brand.name}</div>
            {brand.subtitle && <div className="kl-login-sub">{brand.subtitle}</div>}
          </div>
          {environment?.label && environment.label !== '#' && <Status label={environment.label} severity={environment.severity ?? 'danger'} />}
        </div>
        {prefs && (
          <Tooltip text={prefs.dark ? t.common.lightTheme : t.common.darkTheme}>
            <button type="button" className="kl-login-theme" aria-label={prefs.dark ? t.common.lightTheme : t.common.darkTheme} onClick={prefs.toggleTheme}>
              <Icon icon={prefs.dark ? 'sun' : 'moon'} />
            </button>
          </Tooltip>
        )}
      </header>

      <main className="kl-login-main">
        {withContent && intro && (
          <section className="kl-login-intro" aria-label={t.login.about}>
            {intro.tagline && <p className="kl-login-cta">{intro.tagline}</p>}
            <h2 className="kl-login-intro-title">{intro.title}</h2>
            {intro.description && <p className="kl-login-intro-desc">{intro.description}</p>}
            {!!intro.highlights?.length && (
              <ul className="kl-login-highlights">
                {intro.highlights.map((d) => (
                  <li key={d.text}>
                    <span className="kl-login-accent-icon" aria-hidden="true">
                      <Icon icon={d.icon} />
                    </span>
                    {d.text}
                  </li>
                ))}
              </ul>
            )}
            {intro.extra && <div className="kl-login-extra">{intro.extra}</div>}
          </section>
        )}

        <section className="kl-login-card density-cozy" aria-labelledby={titleId}>
          <div className="kl-login-card-head">
            <span className="kl-login-stripe" aria-hidden="true" />
            <h1 className="kl-login-title" id={titleId}>
              {title}
            </h1>
            {description && <p className="kl-login-desc">{description}</p>}
          </div>

          {error && <Alert severity="danger" message={error} />}

          {children ?? (
            <form className="kl-login-form" onSubmit={signIn} noValidate>
              {identifier === 'cpf' ? (
                <CpfField label={t.login.cpf} autoComplete="username" {...userProps} />
              ) : identifier === 'email' ? (
                <EmailField label={t.login.email} autoComplete="username" placeholder={t.login.emailPlaceholder} {...userProps} />
              ) : (
                <TextField label={t.login.username} autoComplete="username" icon="user" {...userProps} />
              )}
              <div className="kl-login-password">
                <PasswordField label={t.login.password} placeholder="••••••••" value={password} onChange={setPassword} required error={req(password)} />
                {passwordLink && <div className="kl-login-link-password">{passwordLink}</div>}
              </div>
              {beforeSubmit}
              <Button type="submit" label={signingIn ? t.login.signingIn : t.login.signIn} icon="log-in" block loading={signingIn} />
            </form>
          )}

          {actions && <div className="kl-login-actions">{actions}</div>}
          {footer && <div className="kl-login-footer">{footer}</div>}
        </section>
      </main>

      <Dialog
        open={askingCode}
        onClose={() => setAskingCode(false)}
        title={t.login.twoFactorTitle}
        subtitle={t.login.twoFactorSubtitle}
        icon="lock"
        size="small"
        dismissible={!confirming}
        footer={
          <>
            <Button label={t.common.cancel} severity="secondary" disabled={confirming} onClick={() => setAskingCode(false)} />
            <Button label={t.common.confirm} icon="check" loading={confirming} onClick={() => confirm()} />
          </>
        }
      >
        <form className="kl-login-otp" onSubmit={confirm} noValidate>
          <p className="kl-login-desc">{codeInstructions}</p>
          <TextField
            label={t.login.code}
            className="kl-login-otp-field"
            mask="000000"
            inputMode="numeric"
            autoComplete="one-time-code"
            data-foco-inicial
            value={code}
            onChange={(v) => {
              setCode(v);
              setCodeError('');
            }}
            error={codeError || undefined}
          />
          {trustDevice && (
            <CheckboxField
              label={t.login.trustDevice}
              tooltip={trustDeviceHint ?? t.login.trustDeviceHint}
              value={trust}
              onChange={setTrust}
            />
          )}
          {codeActions && <div className="kl-login-actions">{codeActions}</div>}
        </form>
      </Dialog>
    </div>
  );
}
