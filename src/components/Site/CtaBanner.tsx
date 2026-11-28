import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './CtaBanner.css';

export interface CtaBannerProps {
  title: string;
  description?: ReactNode;
  /** Botões à direita. */
  actions?: ReactNode;
  /** `primary` = azul da marca (padrão) · `dark` = marinho. */
  color?: 'primary' | 'dark';
  /** Nível do título. Padrão: `2`. */
  level?: 2 | 3;
  className?: string;
}

/** Faixa de chamada para ação ("Pronto para começar?"), com botões. */
export function CtaBanner({ title: titulo, description: descricao, actions: acoes, color: cor = 'primary', level: nivel = 2, className }: CtaBannerProps) {
  const Titulo = `h${nivel}` as 'h2' | 'h3';
  return (
    <div className={cx('kl-cta-banner', `kl-cta-banner--${cor}`, className)}>
      <div className="kl-cta-banner-text">
        <Titulo className="kl-cta-banner-title">{titulo}</Titulo>
        {descricao && <p className="kl-cta-banner-desc">{descricao}</p>}
      </div>
      {acoes && <div className="kl-cta-banner-actions">{acoes}</div>}
    </div>
  );
}
