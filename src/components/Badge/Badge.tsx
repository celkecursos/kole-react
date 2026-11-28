import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Badge.css';

/** Mesmas cores do `Alert`: severidades + `primary` (azul) e `featured` (laranja). */
export type BadgeColor = Severity | 'primary' | 'accent';

export interface BadgeProps {
  color?: BadgeColor;
  /**
   * `solid` (padrão) · `soft` = fundo claro · `outline` = só a borda ·
   * `gradient` · `inverse` = fundo da superfície com texto colorido (para
   * usar dentro de um botão sólido da mesma cor).
   */
  appearance?: 'solid' | 'soft' | 'outline' | 'gradient' | 'inverse';
  /** `pill` = cantos totalmente arredondados. */
  format?: 'default' | 'pill';
  /** `inherit` = acompanha o tamanho do texto em volta (títulos). */
  size?: 'small' | 'medium' | 'inherit';
  icon?: IconProp;
  /** Texto do badge (ou use `children`). */
  label?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Etiqueta curta: contagem, rótulo de novidade, categoria. */
export function Badge({ color: cor = 'primary', appearance: aparencia = 'solid', format: formato = 'default', size: tamanho = 'small', icon: icone, label: rotulo, children, className }: BadgeProps) {
  return (
    <span
      className={cx('kl-badge', `kl-badge--${aparencia}`, formato === 'pill' && 'kl-badge--pill', `kl-badge--${tamanho}`, className)}
      data-color={cor}
    >
      <Icon icon={icone} />
      {rotulo}
      {children}
    </span>
  );
}

export interface WithBadgeProps {
  /** Elemento que recebe o badge (avatar, botão, ícone). */
  children: ReactNode;
  /** Contagem ou texto no canto; com `dot`, é ignorado. */
  content?: ReactNode;
  /** Acima disto vira "N+" (só para números; padrão: 99). */
  max?: number;
  /** Só um ponto (ex.: "online", "não lido"). */
  dot?: boolean;
  color?: BadgeColor;
  /** Canto do badge (padrão: superior direito). */
  position?: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';
  /** Texto para leitor de tela (ex.: "99 mensagens não lidas"). */
  description?: string;
  className?: string;
}

/** Posiciona um badge (ou ponto) no canto de outro elemento. */
export function WithBadge({ children, content: conteudo, max = 99, dot: ponto = false, color: cor = 'danger', position: posicao = 'top-right', description: descricao, className }: WithBadgeProps) {
  const vazio = conteudo === undefined || conteudo === null || conteudo === false || conteudo === '';
  const texto = typeof conteudo === 'number' && conteudo > max ? `${max}+` : conteudo;
  return (
    <span className={cx('kl-with-badge', className)}>
      {children}
      {(ponto || !vazio) && (
        <span className={cx('kl-with-badge-brand', `is-${posicao}`, ponto ? 'kl-with-badge-dot' : 'kl-badge kl-badge--solid kl-badge--pill kl-badge--small')} data-color={cor}>
          {!ponto && texto}
          {descricao && <span className="kl-sr">{descricao}</span>}
        </span>
      )}
    </span>
  );
}
