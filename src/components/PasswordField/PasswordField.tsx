import { Icon } from '../../utils/Icon';
import { useState, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { passwordStrength, passwordRequirements, DEFAULT_PASSWORD_POLICY, validatePassword, type PasswordPolicy } from '../../utils/password';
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
  /**
   * List of the `policy` rules under the field, each one lit as the person types (length, lowercase,
   * uppercase, number, symbol, Latin alphabet). Also turns on validation by `policy`.
   */
  requirements?: boolean;
  policy?: PasswordPolicy;
  /** `new-password` on sign-up/password change (default: `current-password`). */
  autoComplete?: string;
}


type PasswordMessages = ReturnType<typeof useMessages>['password'];

function requirementText(key: string, policy: PasswordPolicy, t: PasswordMessages): string {
  switch (key) {
    case 'length':
      return policy.max ? interpolate(t.reqLength, { min: policy.min, max: policy.max }) : interpolate(t.reqMin, { min: policy.min });
    case 'lowercase':
      return t.reqLowercase;
    case 'uppercase':
      return t.reqUppercase;
    case 'digit':
      return t.reqDigit;
    case 'symbol':
      return policy.symbols ? interpolate(t.reqSymbolOf, { symbols: policy.symbols }) : t.reqSymbol;
    default:
      return t.reqLatin;
  }
}

/** Password with an eye toggle, Caps Lock warning and an optional strength meter. */
export function PasswordField({
  revealable = true,
  strength = false,
  requirements = false,
  policy = DEFAULT_PASSWORD_POLICY,
  autoComplete = 'current-password',
  className,
  value = '',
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
        validate={strength || requirements ? (v) => validatePassword(v, policy, language) || validate?.(v) || '' : validate}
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
      {requirements && (
        <ul className="kl-password-reqs" aria-label={t.password.requirements}>
          {passwordRequirements(value, policy).map((r) => (
            <li key={r.key} className={cx('kl-password-req', r.met && 'is-met')}>
              <span className="kl-password-req-dot" aria-hidden="true" />
              {requirementText(r.key, policy, t.password)}
              <span className="kl-sr"> ({r.met ? t.password.met : t.password.unmet})</span>
            </li>
          ))}
        </ul>
      )}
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
