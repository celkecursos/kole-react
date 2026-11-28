import { useEffect, useId, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Card.css';
import { useMessages } from '../../i18n/context';

/** Same colors as `Alert`/`Badge`. */
export type CardColor = Severity | 'primary' | 'accent';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick' | 'title'> {
  /** Cover that bleeds to the edge (image, map…). */
  media?: ReactNode;
  /**
   * Where the media goes: `top` (default) · `base` · `left`/`right` (horizontal card) · `background` (text
   * over the image, with a dark overlay).
   */
  mediaPosition?: 'top' | 'base' | 'left' | 'right' | 'background';
  /** Header title (with a line below). */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Content to the right of the title (buttons, badge). */
  tools?: ReactNode;
  /** Button in the header to collapse/expand the body. */
  collapsible?: boolean;
  /** Starts collapsed (with `collapsible`). */
  defaultCollapsed?: boolean;
  /** Close button in the header: the card leaves the screen. */
  dismissible?: boolean;
  onClose?: () => void;
  /** Button that opens the card full screen (Esc goes back). */
  fullScreen?: boolean;
  /** Floating actions in the top right corner (appear on hover). */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Background in the color (light/dark text depending on contrast). */
  color?: CardColor;
  /** Border in the color, normal background. */
  border?: CardColor;
  align?: 'left' | 'center' | 'right';
  /** Body with no inner padding (lists, tables, full image). */
  noBodyPadding?: boolean;
  /**
   * Read panel that COVERS the card on hover or focus (e.g. a few lines of `<Details>`). A quick enrichment,
   * it doesn't replace the record sheet.
   */
  details?: ReactNode;
  /** Makes the whole card clickable (role=button + Enter/Space). */
  onClick?: () => void;
  children?: ReactNode;
}

export function Card({
  media: midia,
  mediaPosition: posicaoMidia = 'top',
  title: titulo,
  subtitle: subtitulo,
  tools: ferramentas,
  collapsible: recolhivel = false,
  defaultCollapsed: recolhidoInicial = false,
  dismissible: dispensavel = false,
  onClose: aoFechar,
  fullScreen: telaCheia = false,
  actions: acoes,
  footer: rodape,
  color: cor,
  border: borda,
  align: alinhamento,
  noBodyPadding: corpoSemEspaco = false,
  details: detalhes,
  onClick: aoClicar,
  children,
  className,
  ...resto
}: CardProps) {
  const t = useMessages();
  const [recolhido, setRecolhido] = useState(recolhidoInicial);
  const [fechado, setFechado] = useState(false);
  const [cheio, setCheio] = useState(false);
  const corpoId = useId();

  // full screen: Esc goes back and the page behind doesn't scroll
  useEffect(() => {
    if (!cheio) return;
    const h = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setCheio(false);
    document.addEventListener('keydown', h);
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', h);
      document.body.style.overflow = antes;
    };
  }, [cheio]);

  if (fechado) return null;

  const interativo = !!aoClicar;
  const aoTeclar = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      aoClicar?.();
    }
  };

  const comFerramentas = recolhivel || dispensavel || telaCheia || !!ferramentas;
  const cabecalho = (titulo || subtitulo || comFerramentas) && (
    <div className="kl-card-head">
      <div className="kl-card-titles">
        {titulo && <div className="kl-card-title">{titulo}</div>}
        {subtitulo && <div className="kl-card-subtitle">{subtitulo}</div>}
      </div>
      {comFerramentas && (
        <div className="kl-card-tools" onClick={(e) => e.stopPropagation()}>
          {ferramentas}
          {recolhivel && (
            <button type="button" className="kl-card-tool" aria-expanded={!recolhido} aria-controls={corpoId} aria-label={recolhido ? t.comum.expandir : t.comum.recolher} title={recolhido ? t.comum.expandir : t.comum.recolher} onClick={() => setRecolhido((x) => !x)}>
              <Icon icon={recolhido ? 'chevron-down' : 'chevron-up'} />
            </button>
          )}
          {telaCheia && (
            <button type="button" className="kl-card-tool" aria-pressed={cheio} aria-label={cheio ? t.card.sairTelaCheia : t.card.telaCheia} title={cheio ? t.card.sairTelaCheia : t.card.telaCheia} onClick={() => setCheio((x) => !x)}>
              <Icon icon={cheio ? 'minimize' : 'maximize'} />
            </button>
          )}
          {dispensavel && (
            <button
              type="button"
              className="kl-card-tool"
              aria-label={t.comum.fechar}
              title={t.comum.fechar}
              onClick={() => {
                aoFechar?.();
                setFechado(true);
              }}
            >
              <Icon icon="x" />
            </button>
          )}
        </div>
      )}
    </div>
  );

  const fundo = posicaoMidia === 'background';
  const horizontal = posicaoMidia === 'left' || posicaoMidia === 'right';
  const conteudo = (
    <>
      {cabecalho}
      <div id={corpoId} className={cx('kl-card-body', corpoSemEspaco && 'kl-card-body--no-spacing')} hidden={recolhido}>
        {children}
      </div>
      {rodape && !recolhido && <div className="kl-card-footer">{rodape}</div>}
    </>
  );

  return (
    <div
      className={cx(
        'kl-card',
        interativo && 'kl-card--interactive',
        !!midia && `kl-card--media-${posicaoMidia}`,
        cor && 'kl-card--color',
        borda && 'kl-card--border',
        alinhamento && alinhamento !== 'left' && `kl-card--${alinhamento}`,
        cheio && 'kl-card--full',
        className,
      )}
      data-color={cor ?? borda}
      role={interativo ? 'button' : undefined}
      tabIndex={interativo ? 0 : undefined}
      onClick={aoClicar}
      onKeyDown={interativo ? aoTeclar : undefined}
      {...resto}
    >
      {acoes && (
        <div className="kl-card-actions" onClick={(e) => e.stopPropagation()}>
          {acoes}
        </div>
      )}
      {midia && posicaoMidia !== 'base' && posicaoMidia !== 'right' && <div className="kl-card-media">{midia}</div>}
      {horizontal || fundo ? <div className="kl-card-content">{conteudo}</div> : conteudo}
      {midia && (posicaoMidia === 'base' || posicaoMidia === 'right') && <div className="kl-card-media">{midia}</div>}
      {detalhes && (
        <div className="kl-card-details" tabIndex={0} role="group" aria-label={t.comum.detalhes}>
          {detalhes}
        </div>
      )}
    </div>
  );
}

/** Cards joined side by side, with the same height (becomes a column on narrow screens). */
export function CardGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('kl-group-cards', className)}>{children}</div>;
}
