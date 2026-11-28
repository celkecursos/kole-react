import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Brand } from '../AppShell/AppShell';
import './ErrorScreen.css';

export interface ErrorScreenProps {
  /** Large highlighted code (e.g. 404). */
  code: string | number;
  /** Main sentence (becomes the page's `h1`). */
  title: string;
  description?: ReactNode;
  /** Icon in the badge above the code. */
  icon?: IconProp;
  /** Code color: `primary` (default) · `warning` · `danger`. */
  color?: 'primary' | 'warning' | 'danger';
  /** Buttons (go back, try again, sign in…). */
  actions?: ReactNode;
  /** Small technical information (e.g. the incident code for support). */
  detail?: ReactNode;
  /** Brand at the top, as on the login screen. */
  brand?: Brand;
  /** `full` (default) fills the window; `contained` fits inside the system frame. */
  fullScreen?: 'full' | 'contained';
  className?: string;
}

/** Error page (401, 404, 500…) with a prominent code and ways out. */
export function ErrorScreen({ code: codigo, title: titulo, description: descricao, icon: icone, color: cor = 'primary', actions: acoes, detail: detalhe, brand: marca, fullScreen: tela = 'full', className }: ErrorScreenProps) {
  return (
    <div className={cx('kl-error-screen', `kl-error-screen--${tela}`, cor !== 'primary' && `kl-error-screen--${cor}`, className)}>
      <div className="kl-error-screen-background" aria-hidden="true">
        <span className="kl-error-screen-blob kl-error-screen-blob--1" />
        <span className="kl-error-screen-blob kl-error-screen-blob--2" />
        <span className="kl-error-screen-grid" />
      </div>

      {marca && tela === 'full' && (
        <header className="kl-error-screen-head">
          {marca.logo ? (
            <img className="kl-error-screen-logo" src={marca.logo} alt="" />
          ) : (
            <span className="kl-error-screen-shield" aria-hidden="true">
              <Icon icon="shield" />
            </span>
          )}
          <span className="kl-error-screen-brand">
            <strong>{marca.name}</strong>
            {marca.subtitle && <span>{marca.subtitle}</span>}
          </span>
        </header>
      )}

      <main className="kl-error-screen-main">
        {icone && (
          <span className="kl-error-screen-badge" aria-hidden="true">
            <Icon icon={icone} />
          </span>
        )}
        <p className="kl-error-screen-code" aria-hidden="true">
          {codigo}
        </p>
        <h1 className="kl-error-screen-title">
          <span className="kl-sr">Erro {codigo}: </span>
          {titulo}
        </h1>
        {descricao && <div className="kl-error-screen-desc">{descricao}</div>}
        {acoes && <div className="kl-error-screen-actions">{acoes}</div>}
        {detalhe && <div className="kl-error-screen-detail">{detalhe}</div>}
      </main>
    </div>
  );
}
