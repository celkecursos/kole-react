import { Icon } from '../../utils/Icon';
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Field.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

/** Props comuns a todo campo de formulário. */
export interface FieldBaseProps {
  label?: string;
  /** Texto de ajuda abaixo do campo. */
  tooltip?: string;
  /** Mensagem de erro (pinta o campo de vermelho). */
  error?: string;
  /** Aviso não-bloqueante (âmbar). */
  warning?: string;
  required?: boolean;
  /** `field` = rótulo em cima · `inline` = pílula com rótulo dentro (barras de filtro). */
  variant?: 'field' | 'inline';
  className?: string;
}

export interface FieldProps extends FieldBaseProps {
  htmlFor?: string;
  msgId?: string;
  children: ReactNode;
}

/**
 * Contador de "tentativas de salvar" do formulário em volta. O `Form` o
 * incrementa a cada envio; acima de zero, todo campo revela sua pendência
 * mesmo sem ter sido tocado.
 */
export const RevealFieldsCtx = createContext(0);

/** O texto padrão em pt-BR (os campos usam o do idioma ativo). */
export const REQUIRED_MESSAGE = 'Campo obrigatório';

interface OpcoesValidacao {
  value: string;
  /** Regra de formato do campo: mensagem, ou `''` se válido. */
  validate?: (valor: string) => string;
  required?: boolean;
  /** Erro vindo do app — sempre vence. */
  error?: string;
  warning?: string;
}

/**
 * Regra de exibição de pendência:
 * - o erro só aparece ao SAIR do campo depois de o usuário mexer nele, ou
 *   quando o formulário tenta salvar;
 * - um valor recebido de fora (carga de registro) que não atende ao formato
 *   NÃO é reformatado nem recusado: vira aviso âmbar não bloqueante.
 */
export function useFieldValidation({ value: valor, validate: validar, required: obrigatorio, error: erro, warning: aviso }: OpcoesValidacao) {
  const t = useMessages();
  const tentativas = useContext(RevealFieldsCtx);
  const [mexido, setMexido] = useState(false);
  const [revelado, setRevelado] = useState(false);

  const vazio = !valor?.trim();
  const formato = !vazio && validar ? validar(valor) : '';
  const visivel = revelado || tentativas > 0;

  let erroFinal = erro;
  let avisoFinal = aviso;
  if (!erroFinal) {
    if (vazio && obrigatorio && visivel) erroFinal = t.comum.campoObrigatorio;
    else if (formato && mexido && visivel) erroFinal = formato;
    else if (formato && !mexido && !avisoFinal) avisoFinal = interpolate(t.validacao.mantido, { mensagem: formato });
  }

  return {
    erro: erroFinal || undefined,
    aviso: avisoFinal || undefined,
    /** Chame no evento de digitação/gesto real do usuário. */
    aoInteragir: () => setMexido(true),
    /** Chame no blur do controle. */
    aoSair: () => mexido && setRevelado(true),
  };
}

/** Ids estáveis do campo e da mensagem associada (aria-describedby). */
export function useFieldIds(idExterno?: string) {
  const gerado = useId();
  const id = idExterno ?? `kl-${gerado.replace(/:/g, '')}`;
  return { id, msgId: `${id}-msg` };
}

export function descricaoDe(p: Pick<FieldBaseProps, 'error' | 'warning' | 'tooltip'>, msgId: string) {
  return p.error || p.warning || p.tooltip ? msgId : undefined;
}

/**
 * Moldura de campo: rótulo, asterisco de obrigatório, erro/aviso/dica.
 * Envolve qualquer controle — os campos da biblioteca já a usam por dentro.
 */
export function Field({
  label: rotulo,
  tooltip: dica,
  error: erro,
  warning: aviso,
  required: obrigatorio,
  variant: variante = 'field',
  className,
  htmlFor,
  msgId,
  children,
}: FieldProps) {
  const inline = variante === 'inline';
  const rotuloRef = useRef<HTMLLabelElement>(null);
  const [rotuloW, setRotuloW] = useState(0);

  // no inline o rótulo é sobreposto: o valor recua a largura medida dele
  useLayoutEffect(() => {
    if (!inline || !rotuloRef.current) return;
    const el = rotuloRef.current;
    const medir = () => setRotuloW(el.offsetWidth);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [inline, rotulo]);

  const estilo = inline ? ({ '--rotulo-w': `${rotuloW}px` } as CSSProperties) : undefined;

  return (
    <div
      className={cx('kl-field', inline && 'kl-field--inline', inline && erro && 'is-invalid', className)}
      style={estilo}
      title={inline ? erro || aviso || undefined : undefined}
    >
      {rotulo &&
        (inline ? (
          <label ref={rotuloRef} className="kl-field-label-inline" htmlFor={htmlFor}>
            {rotulo}
            {obrigatorio && <span className="kl-field-required" aria-hidden="true">*</span>}:
          </label>
        ) : (
          <label className="kl-field-label" htmlFor={htmlFor}>
            <span className="kl-field-label-text">{rotulo}</span>
            {obrigatorio && <span className="kl-field-required" aria-hidden="true">*</span>}
          </label>
        ))}

      <div className="kl-field-ctl">{children}</div>

      {inline ? (
        erro ? (
          <>
            <Icon icon="circle-alert" className="kl-field-icon-danger" />
            <span className="kl-sr" role="alert" id={msgId}>{erro}</span>
          </>
        ) : aviso ? (
          <>
            <Icon icon="triangle-alert" className="kl-field-icon-warning" />
            <span className="kl-sr" id={msgId}>{aviso}</span>
          </>
        ) : dica ? (
          <span className="kl-sr" id={msgId}>{dica}</span>
        ) : null
      ) : erro ? (
        <span className="kl-field-msg kl-field-msg--danger" role="alert" id={msgId}>{erro}</span>
      ) : aviso ? (
        <span className="kl-field-msg kl-field-msg--warning" id={msgId}>
          <Icon icon="triangle-alert" />
          <span>{aviso}</span>
        </span>
      ) : dica ? (
        <span className="kl-field-msg kl-field-msg--tooltip" id={msgId}>{dica}</span>
      ) : null}
    </div>
  );
}
