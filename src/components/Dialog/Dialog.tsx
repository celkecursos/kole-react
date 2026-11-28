import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Sobreposicao } from './Overlay';
import './Dialog.css';
import { useMessages } from '../../i18n/context';

export type DialogSize = 'small' | 'medium' | 'large' | 'xlarge' | 'full';

/** Entrance effect of the centered dialog. */
export type DialogAnimation =
  | 'default'
  | 'scale'
  | 'slide-right'
  | 'slide-up'
  | 'newspaper'
  | 'fall'
  | 'rotate-horizontal'
  | 'rotate-vertical'
  | 'super-scale'
  | 'licensePlate'
  | 'flip-up'
  | 'rotate-left';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: IconProp;
  size?: DialogSize;
  /** Full screen only below this width (`sm` 36rem · `md` 48rem · `lg` 64rem · `xl` 75rem · `xxl` 87.5rem). */
  fullScreenBelow?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  /**
   * `central` (default) · `aside` = panel docked to the right, full height (drawer). In lateral, `full` falls
   * back to `large`.
   */
  appearance?: 'central' | 'side';
  /** Where the central dialog sits: `center` (default) or `top`. */
  position?: 'center' | 'top';
  /**
   * Long content: `body` (default) scrolls only the middle, with fixed header and footer · `page` lets the
   * dialog grow and scrolls the whole overlay.
   */
  scroll?: 'body' | 'page';
  animation?: DialogAnimation;
  /** `dark` = header in the brand color. */
  tone?: 'light' | 'dark';
  /** Esc / outside click close it (default: yes). */
  dismissible?: boolean;
  /** Footer buttons. */
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function Dialog({
  open: aberto,
  onClose: aoFechar,
  title: titulo,
  subtitle: subtitulo,
  icon: icone,
  size: tamanho = 'medium',
  fullScreenBelow: telaCheiaAbaixo,
  appearance: aparencia = 'central',
  position: posicao = 'center',
  scroll: rolagem = 'body',
  animation: animacao = 'default',
  tone: tom = 'light',
  dismissible: dispensavel = true,
  footer: rodape,
  children,
  className,
}: DialogProps) {
  const t = useMessages();
  const tituloId = useId();
  if (!aberto) return null;
  const lateral = aparencia === 'side';
  return (
    <Sobreposicao
      aoDispensar={aoFechar}
      dismissible={dispensavel}
      rotuloId={tituloId}
      classeMascara={cx(
        lateral && 'kl-overlay--side',
        !lateral && posicao === 'top' && 'kl-overlay--top',
        !lateral && rolagem === 'page' && 'kl-overlay--scroll',
        telaCheiaAbaixo && `kl-overlay--full-${telaCheiaAbaixo}`,
      )}
      className={cx(
        'kl-dialog',
        `kl-dialog--${lateral && tamanho === 'full' ? 'large' : tamanho}`,
        lateral && 'kl-dialog--side',
        !lateral && rolagem === 'page' && 'kl-dialog--scroll-page',
        !lateral && animacao !== 'default' && `kl-dialog--anim-${animacao}`,
        telaCheiaAbaixo && `kl-dialog--full-${telaCheiaAbaixo}`,
        tom === 'dark' && 'kl-dialog--dark',
        className,
      )}
    >
      <div className="kl-dialog-head">
        {icone && (
          <span className="kl-dialog-icon">
            <Icon icon={icone} />
          </span>
        )}
        <div className="kl-dialog-titles">
          <span className="kl-dialog-title" id={tituloId}>
            {titulo}
          </span>
          {subtitulo && <span className="kl-dialog-sub">{subtitulo}</span>}
        </div>
        <button type="button" className="kl-dialog-close" aria-label={t.comum.fechar} title={t.comum.fechar} onClick={aoFechar}>
          <Icon icon="x" />
        </button>
      </div>
      <div className="kl-dialog-body">{children}</div>
      {rodape && <div className="kl-dialog-footer">{rodape}</div>}
    </Sobreposicao>
  );
}
