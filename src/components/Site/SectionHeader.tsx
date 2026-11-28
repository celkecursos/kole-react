import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './SectionHeader.css';

export interface SectionHeaderProps {
  title: string;
  /** Short text above the title, uppercase and orange (e.g. "Novidades"). */
  eyebrow?: string;
  description?: ReactNode;
  /** On the right (e.g. a "Ver todos →" link). */
  action?: ReactNode;
  /** Heading level. Default: `2`. */
  level?: 1 | 2 | 3;
  /** Page `title` (larger) or `section` (default). */
  size?: 'page' | 'section';
  /** `center` for centered sections (FAQ, plans). */
  align?: 'start' | 'center';
  className?: string;
}

/** Site section or page title, with an eyebrow and an action. */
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
