import { Icon } from '../../utils/Icon';
import { useState, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { passwordStrength, DEFAULT_PASSWORD_POLICY, validatePassword, type PasswordPolicy } from '../../utils/password';
import { TextField, type TextFieldProps } from '../TextField/TextField';
import './PasswordField.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'mask' | 'uppercase' | 'prefix' | 'suffix'> {
  /** Botão de olho para mostrar/ocultar (padrão: sim). */
  revealable?: boolean;
  /**
   * Liga o medidor de força E a validação pela `policy`. Desligado no
   * login — não se cobra política de uma senha que já existe.
   */
  strength?: boolean;
  policy?: PasswordPolicy;
  /** `new-password` em cadastro/troca de senha (padrão: `current-password`). */
  autoComplete?: string;
}


/** Senha com olho, aviso de Caps Lock e medidor de força opcional. */
export function PasswordField({
  revealable: revelavel = true,
  strength: forca = false,
  policy: politica = DEFAULT_PASSWORD_POLICY,
  autoComplete = 'current-password',
  className,
  value: valor = '',
  validate: validar,
  warning: aviso,
  onKeyDown,
  onKeyUp,
  disabled,
  ...p
}: PasswordFieldProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const [visivel, setVisivel] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const f = passwordStrength(valor, politica);

  const lerCaps = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState?.('CapsLock') ?? false);

  return (
    <div className={cx('kl-password', className)}>
      <TextField
        {...p}
        type={visivel ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={valor}
        disabled={disabled}
        validate={forca ? (v) => validatePassword(v, politica, idioma) || validar?.(v) || '' : validar}
        warning={aviso ?? (capsLock ? t.senha.capsLock : undefined)}
        onKeyDown={(e) => {
          lerCaps(e);
          onKeyDown?.(e);
        }}
        onKeyUp={(e) => {
          lerCaps(e);
          onKeyUp?.(e);
        }}
        suffix={
          revelavel && !disabled ? (
            <button
              type="button"
              className="kl-ctl-suffix"
              aria-label={visivel ? t.senha.ocultar : t.senha.mostrar}
              aria-pressed={visivel}
              onClick={() => setVisivel((x) => !x)}
            >
              <Icon icon={visivel ? 'eye-off' : 'eye'} />
            </button>
          ) : undefined
        }
      />
      {forca && (
        <div className="kl-password-strength" data-level={f.level} aria-live="polite">
          <div className="kl-password-bars" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className={cx('kl-password-bar', n <= f.score && 'is-on')} />
            ))}
          </div>
          {f.level !== 'empty' && <span className="kl-password-level">{interpolate(t.senha.forca, { nivel: t.senha[f.level] })}</span>}
        </div>
      )}
    </div>
  );
}
