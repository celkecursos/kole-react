import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import { Sobreposicao } from './Overlay';
import './Dialog.css';
import { useMessages } from '../../i18n/context';

export type DialogSize = 'small' | 'medium' | 'large' | 'xlarge' | 'full';

/** Efeito de entrada do diálogo central. */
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
  /** Tela cheia só abaixo desta largura (`sm` 36rem · `md` 48rem · `lg` 64rem · `xl` 75rem · `xxl` 87.5rem). */
  fullScreenBelow?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  /**
   * `central` (padrão) · `aside` = painel encostado à direita, altura
   * total (gaveta). No lateral, `full` cai para `large`.
   */
  appearance?: 'central' | 'side';
  /** Onde o diálogo central fica: `center` (padrão) ou `top`. */
  position?: 'center' | 'top';
  /**
   * Conteúdo longo: `body` (padrão) rola só o miolo, com cabeçalho e rodapé
   * fixos · `page` deixa o diálogo crescer e rola a máscara inteira.
   */
  scroll?: 'body' | 'page';
  animation?: DialogAnimation;
  /** `dark` = cabeçalho na cor da marca. */
  tone?: 'light' | 'dark';
  /** Esc / clique fora fecham (padrão: sim). */
  dismissible?: boolean;
  /** Botões do rodapé. */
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
