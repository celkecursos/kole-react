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
  title?: string;
  description?: string;
  onLogin: (credenciais: LoginCredentials) => Promise<LoginResult> | LoginResult;
  /** Confirms the 6-digit code; return `{ error }` to keep the dialog open. */
  onCodeConfirm?: (codigo: string, confiarDispositivo: boolean) => Promise<void | { error: string }> | void | { error: string };
  /** Shows "Confiar neste dispositivo" in the code dialog (default: yes). */
  trustDevice?: boolean;
  /** Where the user finds the code (e.g. "Abra o aplicativo autenticador no celular…"). */
  codeInstruction?: string;
  /** Link under the password, right-aligned (e.g. "Esqueci minha senha"). */
  passwordLink?: ReactNode;
  /** Links or buttons below Sign in. */
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

const TAMANHO_CODIGO = 6;

/** Institutional login screen: image + panel with identification, password and 2FA. */
export function LoginScreen({
  brand: marca,
  variant: modelo = 'content',
  intro: apresentacao,
  environment: ambiente,
  identifier: identificador = 'cpf',
  title: tituloProp,
  description: descricaoProp,
  onLogin: aoEntrar,
  onCodeConfirm: aoConfirmarCodigo,
  trustDevice: confiarDispositivo = true,
  codeInstruction: instrucaoCodigoProp,
  passwordLink: linkSenha,
  actions: acoes,
  footer: rodape,
  className,
}: LoginScreenProps) {
  const t = useMessages();
  const titulo = tituloProp ?? t.login.titulo;
  const descricao = descricaoProp ?? t.login.subtitulo;
  const instrucaoCodigo = instrucaoCodigoProp ?? t.login.codigoInstrucao;
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState('');
  const [tentou, setTentou] = useState(false);
  const [pedindoCodigo, setPedindoCodigo] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [confiar, setConfiar] = useState(false);
  const [erroCodigo, setErroCodigo] = useState('');
  const [confirmando, setConfirmando] = useState(false);
  const prefs = useOptionalPreferences();
  const tituloId = useId();
  const comConteudo = modelo === 'content' && !!apresentacao;

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (!usuario.trim() || !senha) return;
    setErro('');
    setEntrando(true);
    try {
      const r = await aoEntrar({ user: usuario, password: senha });
      if (r === 'code') {
        setCodigo('');
        setConfiar(false);
        setErroCodigo('');
        setPedindoCodigo(true);
      } else if (r && typeof r === 'object') setErro(r.error);
    } catch {
      setErro(t.login.erroEntrar);
    } finally {
      setEntrando(false);
    }
  };

  const confirmar = async (e?: FormEvent) => {
    e?.preventDefault();
    if (codigo.length !== TAMANHO_CODIGO) {
      setErroCodigo(interpolate(t.login.informeDigitos, { n: TAMANHO_CODIGO }));
      return;
    }
    setConfirmando(true);
    try {
      const r = await aoConfirmarCodigo?.(codigo, confiar);
      if (r && typeof r === 'object') setErroCodigo(r.error);
      else setPedindoCodigo(false);
    } catch {
      setErroCodigo(t.login.erroCodigo);
    } finally {
      setConfirmando(false);
    }
  };

  const obrig = (v: string) => (tentou && !v.trim() ? t.comum.campoObrigatorio : undefined);
  const propsUsuario = { value: usuario, onChange: setUsuario, required: true, error: obrig(usuario), autoFocus: true };

  return (
    <div className={cx('kl-login', comConteudo ? 'kl-login--content' : 'kl-login--form', className)}>
      {/* decorative background: two blurred blobs + a grid that fades at the edges */}
      <div className="kl-login-background" aria-hidden="true">
        <span className="kl-login-blob kl-login-blob--1" />
        <span className="kl-login-blob kl-login-blob--2" />
        <span className="kl-login-grid" />
      </div>

      <header className="kl-login-head">
        <div className="kl-login-brand">
          {marca.logo ? (
            <img src={marca.logo} alt="" className="kl-login-logo" />
          ) : (
            <span className="kl-login-shield" aria-hidden="true">
              <Icon icon="shield" />
            </span>
          )}
          <div>
            <div className="kl-login-name">{marca.name}</div>
            {marca.subtitle && <div className="kl-login-sub">{marca.subtitle}</div>}
          </div>
          {ambiente?.label && ambiente.label !== '#' && <Status label={ambiente.label} severity={ambiente.severity ?? 'danger'} />}
        </div>
        {prefs && (
          <Tooltip text={prefs.dark ? t.comum.temaClaro : t.comum.temaEscuro}>
            <button type="button" className="kl-login-theme" aria-label={prefs.dark ? t.comum.temaClaro : t.comum.temaEscuro} onClick={prefs.toggleTheme}>
              <Icon icon={prefs.dark ? 'sun' : 'moon'} />
            </button>
          </Tooltip>
        )}
      </header>

      <main className="kl-login-main">
        {comConteudo && apresentacao && (
          <section className="kl-login-intro" aria-label={t.login.sobre}>
            {apresentacao.tagline && <p className="kl-login-cta">{apresentacao.tagline}</p>}
            <h2 className="kl-login-intro-title">{apresentacao.title}</h2>
            {apresentacao.description && <p className="kl-login-intro-desc">{apresentacao.description}</p>}
            {!!apresentacao.highlights?.length && (
              <ul className="kl-login-highlights">
                {apresentacao.highlights.map((d) => (
                  <li key={d.text}>
                    <span className="kl-login-accent-icon" aria-hidden="true">
                      <Icon icon={d.icon} />
                    </span>
                    {d.text}
                  </li>
                ))}
              </ul>
            )}
            {apresentacao.extra && <div className="kl-login-extra">{apresentacao.extra}</div>}
          </section>
        )}

        <section className="kl-login-card density-cozy" aria-labelledby={tituloId}>
          <div className="kl-login-card-head">
            <span className="kl-login-stripe" aria-hidden="true" />
            <h1 className="kl-login-title" id={tituloId}>
              {titulo}
            </h1>
            {descricao && <p className="kl-login-desc">{descricao}</p>}
          </div>

          {erro && <Alert severity="danger" message={erro} />}

          <form className="kl-login-form" onSubmit={entrar} noValidate>
            {identificador === 'cpf' ? (
              <CpfField label={t.login.cpf} autoComplete="username" {...propsUsuario} />
            ) : identificador === 'email' ? (
              <EmailField label={t.login.email} autoComplete="username" placeholder={t.login.emailPlaceholder} {...propsUsuario} />
            ) : (
              <TextField label={t.login.usuario} autoComplete="username" icon="user" {...propsUsuario} />
            )}
            <div className="kl-login-password">
              <PasswordField label={t.login.senha} placeholder="••••••••" value={senha} onChange={setSenha} required error={obrig(senha)} />
              {linkSenha && <div className="kl-login-link-password">{linkSenha}</div>}
            </div>
            <Button type="submit" label={entrando ? t.login.entrando : t.login.entrar} icon="log-in" block loading={entrando} />
          </form>

          {acoes && <div className="kl-login-actions">{acoes}</div>}
          {rodape && <div className="kl-login-footer">{rodape}</div>}
        </section>
      </main>

      <Dialog
        open={pedindoCodigo}
        onClose={() => setPedindoCodigo(false)}
        title={t.login.doisFatoresTitulo}
        subtitle={t.login.doisFatoresSubtitulo}
        icon="lock"
        size="small"
        dismissible={!confirmando}
        footer={
          <>
            <Button label={t.comum.cancelar} severity="secondary" disabled={confirmando} onClick={() => setPedindoCodigo(false)} />
            <Button label={t.comum.confirmar} icon="check" loading={confirmando} onClick={() => confirmar()} />
          </>
        }
      >
        <form className="kl-login-otp" onSubmit={confirmar} noValidate>
          <p className="kl-login-desc">{instrucaoCodigo}</p>
          <TextField
            label={t.login.codigo}
            className="kl-login-otp-field"
            mask="000000"
            inputMode="numeric"
            autoComplete="one-time-code"
            data-foco-inicial
            value={codigo}
            onChange={(v) => {
              setCodigo(v);
              setErroCodigo('');
            }}
            error={erroCodigo || undefined}
          />
          {confiarDispositivo && (
            <CheckboxField
              label={t.login.confiar}
              tooltip={t.login.confiarDica}
              value={confiar}
              onChange={setConfiar}
            />
          )}
        </form>
      </Dialog>
    </div>
  );
}
