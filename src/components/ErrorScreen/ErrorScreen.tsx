import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Brand } from '../AppShell/AppShell';
import './ErrorScreen.css';

export interface ErrorScreenProps {
  /** Código grande em destaque (ex.: 404). */
  code: string | number;
  /** Frase principal (vira o `h1` da página). */
  title: string;
  description?: ReactNode;
  /** Ícone no selo acima do código. */
  icon?: IconProp;
  /** Cor do código: `primary` (padrão) · `warning` · `danger`. */
  color?: 'primary' | 'warning' | 'danger';
  /** Botões (voltar, tentar de novo, entrar…). */
  actions?: ReactNode;
  /** Informação técnica miúda (ex.: código do incidente para o suporte). */
  detail?: ReactNode;
  /** Marca no topo, como na tela de login. */
  brand?: Brand;
  /** `full` (padrão) ocupa a janela; `contained` cabe dentro da moldura do sistema. */
  fullScreen?: 'full' | 'contained';
  className?: string;
}

/** Página de erro (401, 404, 500…) com código em destaque e caminhos de saída. */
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
