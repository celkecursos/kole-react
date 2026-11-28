import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './SectionHeader.css';

export interface SectionHeaderProps {
  title: string;
  /** Texto curto acima do título, em maiúsculas e laranja (ex.: "Novidades"). */
  eyebrow?: string;
  description?: ReactNode;
  /** À direita (ex.: um link "Ver todos →"). */
  action?: ReactNode;
  /** Nível do título. Padrão: `2`. */
  level?: 1 | 2 | 3;
  /** `title` de página (maior) ou de `section` (padrão). */
  size?: 'page' | 'section';
  /** `center` para seções centralizadas (FAQ, planos). */
  align?: 'start' | 'center';
  className?: string;
}

/** Título de seção ou de página do site, com sobretítulo e ação. */
export function SectionHeader({ title: titulo, eyebrow: sobretitulo, description: descricao, action: acao, level: nivel = 2, size: tamanho = 'section', align: alinhamento = 'start', className }: SectionHeaderProps) {
  const Titulo = `h${nivel}` as 'h1' | 'h2' | 'h3';
  return (
    <div className={cx('kl-header-section', `kl-header-section--${tamanho}`, alinhamento === 'center' && 'kl-header-section--center', className)}>
      <div className="kl-header-section-text">
        {sobretitulo && <div className="kl-header-section-over">{sobretitulo}</div>}
        <Titulo className="kl-header-section-title">{titulo}</Titulo>
        {descricao && <p className="kl-header-section-desc">{descricao}</p>}
      </div>
      {acao && <div className="kl-header-section-action">{acao}</div>}
    </div>
  );
}
