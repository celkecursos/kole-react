import { Icon } from '../../utils/Icon';
import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { shortName, greetingByHour } from '../../utils/text';
import { Avatar } from '../Avatar/Avatar';
import './Welcome.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { dateFormat, interpolate } from '../../i18n/languages';

export interface WelcomeProps {
  /** Full name (the greeting uses first + last). */
  name: string;
  role?: string;
  /** Unit abbreviation (e.g. HR). */
  initials?: string;
  photo?: string;
  /** Last access; without it the line disappears. */
  lastAccess?: Date | null;
  /** Home page actions (e.g. "Novo cadastro"). */
  children?: ReactNode;
  className?: string;
}


/**
 * Session header of the home page: photo, full date, greeting
 * by time of day, role · unit and last access. Replaces `PageHeader` on the home page.
 */
export function Welcome({ name: nome, role: cargo, initials: sigla, photo: foto, lastAccess: ultimoAcesso, children, className }: WelcomeProps) {
  const t = useMessages();
  const idioma = useLanguage();
  // frozen on the first render: the page doesn't stay open while the hour turns
  const [agora] = useState(() => new Date());
  const cargoLinha = [cargo, sigla].filter(Boolean).join(' · ');
  const hoje = dateFormat(idioma, { dateStyle: 'full' }).format(agora);

  return (
    <header className={cx('kl-welcome', className)}>
      <Avatar name={nome} photo={foto} tone="dark" size="3.5rem" />
      <div className="kl-welcome-text">
        <span className="kl-welcome-date">{hoje.charAt(0).toUpperCase() + hoje.slice(1)}</span>
        <h1 className="kl-welcome-greeting">
          {greetingByHour(agora, idioma)}, {shortName(nome).split(' ')[0]}
        </h1>
        {cargoLinha && <span className="kl-welcome-role">{cargoLinha}</span>}
        {ultimoAcesso && (
          <span className="kl-welcome-access">
            <Icon icon="clock" />
            {interpolate(t.boasVindas.ultimoAcesso, { data: dateFormat(idioma, { dateStyle: 'short' }).format(ultimoAcesso), hora: dateFormat(idioma, { timeStyle: 'short' }).format(ultimoAcesso) })}
          </span>
        )}
      </div>
      {children && <div className="kl-welcome-actions">{children}</div>}
    </header>
  );
}
