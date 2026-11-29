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
export function Welcome({ name, role, initials: abbr, photo, lastAccess, children, className }: WelcomeProps) {
  const t = useMessages();
  const language = useLanguage();
  // frozen on the first render: the page doesn't stay open while the hour turns
  const [now] = useState(() => new Date());
  const roleLine = [role, abbr].filter(Boolean).join(' · ');
  const today = dateFormat(language, { dateStyle: 'full' }).format(now);

  return (
    <header className={cx('kl-welcome', className)}>
      <Avatar name={name} photo={photo} tone="dark" size="3.5rem" />
      <div className="kl-welcome-text">
        <span className="kl-welcome-date">{today.charAt(0).toUpperCase() + today.slice(1)}</span>
        <h1 className="kl-welcome-greeting">
          {greetingByHour(now, language)}, {shortName(name).split(' ')[0]}
        </h1>
        {roleLine && <span className="kl-welcome-role">{roleLine}</span>}
        {lastAccess && (
          <span className="kl-welcome-access">
            <Icon icon="clock" />
            {interpolate(t.welcome.lastAccess, { date: dateFormat(language, { dateStyle: 'short' }).format(lastAccess), time: dateFormat(language, { timeStyle: 'short' }).format(lastAccess) })}
          </span>
        )}
      </div>
      {children && <div className="kl-welcome-actions">{children}</div>}
    </header>
  );
}
