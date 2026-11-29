import { useId, useState, type FormEvent } from 'react';
import { cx } from '../../utils/cx';
import { isEmail } from '../../utils/validators';
import './Newsletter.css';
import { useMessages } from '../../i18n/context';

export interface NewsletterProps {
  /** Receives the already checked email. It can return a Promise (the button waits). */
  onSubscribe: (email: string) => void | Promise<void>;
  /** With `appearance="card"`: the card's title. */
  title?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
  /** Message after subscribing. */
  successMessage?: string;
  /** `card` = navy block with a title (side column) · `row` = field and button in a pill (footer). */
  appearance?: 'card' | 'row';
  className?: string;
}

/** Email signup (newsletter), for a navy background: footer or side column. */
export function Newsletter({
  onSubscribe,
  title: titleProp,
  description,
  placeholder: placeholderProp,
  buttonLabel: buttonLabelProp,
  successMessage: successMessageProp,
  appearance: appearance = 'card',
  className,
}: NewsletterProps) {
  const t = useMessages();
  const title = titleProp ?? t.site.newsletterTitle;
  const placeholder = placeholderProp ?? t.site.newsletterField;
  const buttonLabel = buttonLabelProp ?? t.site.newsletterButton;
  const successMessage = successMessageProp ?? t.site.newsletterSuccess;
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!isEmail(value)) {
      setError(t.site.newsletterInvalid);
      return;
    }
    setError('');
    setSending(true);
    try {
      await onSubscribe(value);
      setDone(true);
      setEmail('');
    } catch {
      setError(t.site.newsletterError);
    } finally {
      setSending(false);
    }
  };

  return (
    <form className={cx('kl-newsletter', `kl-newsletter--${appearance}`, className)} onSubmit={send} noValidate aria-label={title}>
      {appearance === 'card' && <h3 className="kl-newsletter-title">{title}</h3>}
      {description && <p className="kl-newsletter-desc">{description}</p>}
      <div className="kl-newsletter-field">
        <label className="kl-sr" htmlFor={id}>
          E-mail
        </label>
        <input
          id={id}
          className="kl-newsletter-input"
          type="email"
          autoComplete="email"
          maxLength={254}
          value={email}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || done ? `${id}-msg` : undefined}
          onChange={(e) => {
            setEmail(e.target.value);
            if (done) setDone(false);
          }}
        />
        <button type="submit" className="kl-newsletter-button" disabled={sending}>
          {buttonLabel}
        </button>
      </div>
      {(error || done) && (
        <p id={`${id}-msg`} className={cx('kl-newsletter-msg', error && 'is-error')} role={error ? 'alert' : 'status'}>
          {error || successMessage}
        </p>
      )}
    </form>
  );
}
