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
  onSubscribe: aoInscrever,
  title: tituloProp,
  description: descricao,
  placeholder: placeholderProp,
  buttonLabel: rotuloBotaoProp,
  successMessage: mensagemSucessoProp,
  appearance: aparencia = 'card',
  className,
}: NewsletterProps) {
  const t = useMessages();
  const titulo = tituloProp ?? t.site.newsletterTitulo;
  const placeholder = placeholderProp ?? t.site.newsletterCampo;
  const rotuloBotao = rotuloBotaoProp ?? t.site.newsletterBotao;
  const mensagemSucesso = mensagemSucessoProp ?? t.site.newsletterOk;
  const id = useId();
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [feito, setFeito] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const valor = email.trim();
    if (!isEmail(valor)) {
      setErro(t.site.newsletterInvalido);
      return;
    }
    setErro('');
    setEnviando(true);
    try {
      await aoInscrever(valor);
      setFeito(true);
      setEmail('');
    } catch {
      setErro(t.site.newsletterErro);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className={cx('kl-newsletter', `kl-newsletter--${aparencia}`, className)} onSubmit={enviar} noValidate aria-label={titulo}>
      {aparencia === 'card' && <h3 className="kl-newsletter-title">{titulo}</h3>}
      {descricao && <p className="kl-newsletter-desc">{descricao}</p>}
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
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro || feito ? `${id}-msg` : undefined}
          onChange={(e) => {
            setEmail(e.target.value);
            if (feito) setFeito(false);
          }}
        />
        <button type="submit" className="kl-newsletter-button" disabled={enviando}>
          {rotuloBotao}
        </button>
      </div>
      {(erro || feito) && (
        <p id={`${id}-msg`} className={cx('kl-newsletter-msg', erro && 'is-erro')} role={erro ? 'alert' : 'status'}>
          {erro || mensagemSucesso}
        </p>
      )}
    </form>
  );
}
