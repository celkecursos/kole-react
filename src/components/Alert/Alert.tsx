import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconProp } from '../../utils/Icon';
import type { Severity } from '../../utils/types';
import './Alert.css';
import { useMessages } from '../../i18n/context';

/** Cores do alerta: as severidades + `primary` (azul de ação) e `featured` (laranja da marca). */
export type AlertColor = Severity | 'primary' | 'accent';

export type AlertAppearance = 'soft' | 'solid' | 'outline' | 'accent' | 'band' | 'card';

const ICONES: Record<AlertColor, string> = {
  primary: 'info',
  accent: 'circle-alert',
  success: 'circle-check',
  info: 'info',
  warning: 'triangle-alert',
  danger: 'circle-x',
  neutral: 'info',
};

export interface AlertProps {
  severity?: AlertColor;
  /**
   * `soft` (padrão) = fundo claro · `solid` = fundo cheio · `outline` =
   * só a borda · `featured` = fundo neutro com filete lateral colorido ·
   * `band` = título numa faixa sólida sobre o texto · `card` = bloco
   * centralizado com ícone grande (avisos de página, confirmações).
   */
  appearance?: AlertAppearance;
  /** `pill` = cantos totalmente arredondados. */
  format?: 'default' | 'pill';
  shadow?: 'small' | 'medium' | 'large';
  /** Linha em negrito acima da mensagem. */
  title?: ReactNode;
  message?: ReactNode;
  children?: ReactNode;
  /** Ícone da severidade por padrão; outro ícone, ou `false` para nenhum. */
  icon?: IconProp | false;
  /** Imagem/avatar no lugar do ícone. */
  media?: ReactNode;
  /** Botões ou links. */
  actions?: ReactNode;
  /** `side` = à direita da mensagem (padrão) · `below` = sob o texto. */
  actionsPosition?: 'side' | 'below';
  /** Mostra o "×" e some ao clicar (sem controle externo). */
  dismissible?: boolean;
  /** Mostra o "×" e avisa o app (que decide se o alerta sai da tela). */
  onClose?: () => void;
  /** `circle` = "×" num círculo sólido da cor do alerta. */
  closeButton?: 'simple' | 'circle';
  className?: string;
}

export function Alert({
  severity: severidade = 'info',
  appearance: aparencia = 'soft',
  format: formato = 'default',
  shadow: sombra,
  title: titulo,
  message: mensagem,
  children,
  icon: icone,
  media: midia,
  actions: acoes,
  actionsPosition: posicaoAcoes,
  dismissible: dispensavel = false,
  onClose: aoFechar,
  closeButton: botaoFechar = 'simple',
  className,
}: AlertProps) {
  const t = useMessages();
  const [fechado, setFechado] = useState(false);
  if (fechado) return null;

  const cartao = aparencia === 'card';
  const faixa = aparencia === 'band';
  const comFechar = dispensavel || !!aoFechar;
  const iconeFinal = icone === false ? null : (icone ?? ICONES[severidade]);
  const acoesAbaixo = (posicaoAcoes ?? (cartao || titulo ? 'below' : 'side')) === 'below';

  const fechar = () => {
    aoFechar?.();
    if (dispensavel) setFechado(true);
  };
  const botaoX = comFechar && (
    <button type="button" className={cx('kl-alert-close', botaoFechar === 'circle' && 'kl-alert-close--circle')} aria-label={t.alerta.fechar} onClick={fechar}>
      <Icon icon="x" />
    </button>
  );

  const texto = (mensagem || children) && (
    <span className="kl-alert-text">
      {mensagem}
      {children}
    </span>
  );
  const blocoAcoes = acoes && <span className={cx('kl-alert-actions', acoesAbaixo && 'kl-alert-actions--below')}>{acoes}</span>;

  const classes = cx(
    'kl-alert',
    `kl-alert--${aparencia}`,
    formato === 'pill' && 'kl-alert--pill',
    sombra && `kl-alert--shadow-${sombra}`,
    !!titulo && 'tem-titulo',
    comFechar && 'tem-fechar',
    className,
  );
  const papel = severidade === 'danger' ? 'alert' : 'status';

  if (faixa) {
    return (
      <div className={classes} data-color={severidade} role={papel}>
        <div className="kl-alert-band">
          {iconeFinal && <Icon icon={iconeFinal} className="kl-alert-icon" />}
          <span className="kl-alert-title">{titulo}</span>
          {botaoX}
        </div>
        <div className="kl-alert-body">
          {texto}
          {blocoAcoes}
        </div>
      </div>
    );
  }

  return (
    <div className={classes} data-color={severidade} role={papel}>
      <span className="kl-alert-msg">
        {midia ? <span className="kl-alert-media">{midia}</span> : iconeFinal && <Icon icon={iconeFinal} className="kl-alert-icon" />}
        <span className="kl-alert-content">
          {titulo && <span className="kl-alert-title">{titulo}</span>}
          {texto}
          {acoesAbaixo && blocoAcoes}
        </span>
      </span>
      {!acoesAbaixo && blocoAcoes}
      {botaoX}
    </div>
  );
}
