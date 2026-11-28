import { Icon } from '../../utils/Icon';
import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { shortName, greetingByHour } from '../../utils/text';
import { Avatar } from '../Avatar/Avatar';
import './Welcome.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { dateFormat, interpolate } from '../../i18n/languages';

export interface WelcomeProps {
  /** Nome completo (a saudação usa primeiro + último). */
  name: string;
  role?: string;
  /** Sigla da unidade (ex.: RH). */
  initials?: string;
  photo?: string;
  /** Último acesso; sem ele a linha some. */
  lastAccess?: Date | null;
  /** Ações da página inicial (ex.: "Novo cadastro"). */
  children?: ReactNode;
  className?: string;
}


/**
 * Cabeçalho de sessão da página inicial: foto, data por extenso, saudação
 * pela hora, cargo · unidade e último acesso. Substitui o `PageHeader` na home.
 */
export function Welcome({ name: nome, role: cargo, initials: sigla, photo: foto, lastAccess: ultimoAcesso, children, className }: WelcomeProps) {
  const t = useMessages();
  const idioma = useLanguage();
  // congelados no primeiro render: a página não fica aberta virando a hora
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
