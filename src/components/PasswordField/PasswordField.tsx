import { Icon } from '../../utils/Icon';
import { useState, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { passwordStrength, DEFAULT_PASSWORD_POLICY, validatePassword, type PasswordPolicy } from '../../utils/password';
import { TextField, type TextFieldProps } from '../TextField/TextField';
import './PasswordField.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'mask' | 'uppercase' | 'prefix' | 'suffix'> {
  /** Eye button to show/hide (default: yes). */
  revealable?: boolean;
  /**
   * Turns on the strength meter AND validation by `policy`. Off on login — you don't enforce a policy on a
   * password that already exists.
   */
  strength?: boolean;
  policy?: PasswordPolicy;
  /** `new-password` on sign-up/password change (default: `current-password`). */
  autoComplete?: string;
}


/** Password with an eye toggle, Caps Lock warning and an optional strength meter. */
export function PasswordField({
  revealable: revealable = true,
  strength: strength = false,
  policy: policy = DEFAULT_PASSWORD_POLICY,
  autoComplete = 'current-password',
  className,
  value: value = '',
  validate,
  warning,
  onKeyDown,
  onKeyUp,
  disabled,
  ...p
}: PasswordFieldProps) {
  const t = useMessages();
  const language = useLanguage();
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const f = passwordStrength(value, policy);

  const readCapsLock = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState?.('CapsLock') ?? false);

  return (
    <div className={cx('kl-password', className)}>
      <TextField
        {...p}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        disabled={disabled}
        validate={strength ? (v) => validatePassword(v, policy, language) || validate?.(v) || '' : validate}
        warning={warning ?? (capsLock ? t.password.capsLock : undefined)}
        onKeyDown={(e) => {
          readCapsLock(e);
          onKeyDown?.(e);
        }}
        onKeyUp={(e) => {
          readCapsLock(e);
          onKeyUp?.(e);
        }}
        suffix={
          revealable && !disabled ? (
            <button
              type="button"
              className="kl-ctl-suffix"
              aria-label={visible ? t.password.hide : t.password.show}
              aria-pressed={visible}
              onClick={() => setVisible((x) => !x)}
            >
              <Icon icon={visible ? 'eye-off' : 'eye'} />
            </button>
          ) : undefined
        }
      />
      {strength && (
        <div className="kl-password-strength" data-level={f.level} aria-live="polite">
          <div className="kl-password-bars" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className={cx('kl-password-bar', n <= f.score && 'is-on')} />
            ))}
          </div>
          {f.level !== 'empty' && <span className="kl-password-level">{interpolate(t.password.strength, { level: t.password[f.level] })}</span>}
        </div>
      )}
    </div>
  );
}
