import { useEffect, useId, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Card.css';
import { useMessages } from '../../i18n/context';

/** Mesmas cores do `Alert`/`Badge`. */
export type CardColor = Severity | 'primary' | 'accent';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick' | 'title'> {
  /** Capa que sangra até a borda (imagem, mapa…). */
  media?: ReactNode;
  /**
   * Onde fica a mídia: `top` (padrão) · `base` · `left`/`right`
   * (card horizontal) · `background` (texto sobre a imagem, com véu escuro).
   */
  mediaPosition?: 'top' | 'base' | 'left' | 'right' | 'background';
  /** Título do cabeçalho (com linha embaixo). */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Conteúdo à direita do título (botões, badge). */
  tools?: ReactNode;
  /** Botão de recolher/expandir o corpo no cabeçalho. */
  collapsible?: boolean;
  /** Começa recolhido (com `collapsible`). */
  defaultCollapsed?: boolean;
  /** Botão de fechar no cabeçalho: o card sai da tela. */
  dismissible?: boolean;
  onClose?: () => void;
  /** Botão que abre o card em tela cheia (Esc volta). */
  fullScreen?: boolean;
  /** Ações flutuantes no canto superior direito (aparecem no hover). */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Fundo na cor (texto claro/escuro conforme o contraste). */
  color?: CardColor;
  /** Borda na cor, fundo normal. */
  border?: CardColor;
  align?: 'left' | 'center' | 'right';
  /** Corpo sem espaçamento interno (listas, tabelas, imagem inteira). */
  noBodyPadding?: boolean;
  /**
   * Painel de leitura que COBRE o card ao passar o mouse ou focar (ex.: algumas
   * linhas de `<Details>`). Enriquecimento rápido, não substitui a ficha.
   */
  details?: ReactNode;
  /** Torna o card inteiro clicável (role=button + Enter/Espaço). */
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

  // tela cheia: Esc volta e a página atrás não rola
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

/** Cards colados lado a lado, com a mesma altura (vira coluna em tela estreita). */
export function CardGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('kl-group-cards', className)}>{children}</div>;
}
