import { forwardRef, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { formatBytes, fileIcon } from '../../utils/attachments';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Button } from '../Button/Button';
import { useFieldIds } from '../Field/Field';
import './MessageInput.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

/** Arquivo anexado à mensagem, mostrado em chip acima do texto. */
export interface MessageAttachment {
  id: string | number;
  name: string;
  /** Em bytes. */
  size?: number;
  /** Tipo MIME (define o ícone). */
  type?: string;
  /** Envio em andamento, de 0 a 100: a barra aparece e o Enviar espera. */
  progress?: number;
  /** O envio falhou: o chip fica vermelho com este texto. */
  error?: string;
}

export interface MessageInputProps {
  value: string;
  onChange: (valor: string) => void;
  /** Recebe o texto sem espaços nas pontas; só vem vazio quando há anexos. */
  onSend: (texto: string) => void;
  /** Uma resposta está chegando: o Enviar vira Parar. */
  generating?: boolean;
  /** Chamado pelo botão Parar (sem ele, o Parar fica desabilitado). */
  onStop?: () => void;
  disabled?: boolean;
  placeholder?: string;
  /** Limite de caracteres; o contador aparece perto do limite. */
  maxChars?: number;
  /** Até quantas linhas o campo cresce antes de rolar. */
  maxRows?: number;
  autoFocus?: boolean;
  /** Botões próprios do app à esquerda do Enviar (anexar, escolher documentos…). */
  extraActions?: ReactNode;
  /** Chips dos arquivos anexados, acima do texto. Com anexos, dá para enviar sem texto. */
  attachments?: MessageAttachment[];
  /** Mostra o "×" em cada chip. */
  onAttachmentRemove?: (id: MessageAttachment['id']) => void;
  /** Arquivos soltos sobre o campo ou colados nele (Ctrl+V de uma imagem): o app valida e envia. */
  onFilesAdd?: (arquivos: File[]) => void;
  /** Rótulo do campo para leitores de tela. */
  label?: string;
  sendLabel?: string;
  stopLabel?: string;
  id?: string;
  className?: string;
}

/** a partir de que fração do limite o contador aparece */
const AVISO_CONTADOR = 0.8;

/**
 * Campo de envio de mensagem: Enter envia, Shift+Enter quebra a linha. Cresce
 * com o texto até `maxRows` e depois rola.
 */
export const MessageInput = forwardRef<HTMLTextAreaElement, MessageInputProps>(function CampoMensagem(
  {
    value: valor,
    onChange: aoMudar,
    onSend: aoEnviar,
    generating: gerando = false,
    onStop: aoParar,
    disabled: desabilitado = false,
    placeholder: placeholderProp,
    maxChars: maxCaracteres,
    maxRows: linhasMaximas = 6,
    autoFocus,
    extraActions: acoesExtras,
    attachments: anexos = [],
    onAttachmentRemove: aoRemoverAnexo,
    onFilesAdd: aoAdicionarArquivos,
    label: rotuloProp,
    sendLabel: rotuloEnviarProp,
    stopLabel: rotuloPararProp,
    id: idExterno,
    className,
  },
  ref,
) {
  const { id } = useFieldIds(idExterno);
  const t = useMessages();
  const placeholder = placeholderProp ?? t.mensagem.placeholder;
  const rotulo = rotuloProp ?? t.mensagem.rotulo;
  const rotuloEnviar = rotuloEnviarProp ?? t.mensagem.enviar;
  const rotuloParar = rotuloPararProp ?? t.mensagem.parar;
  const campo = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => campo.current as HTMLTextAreaElement);

  const texto = valor.trim();
  const anexoCarregando = anexos.some((a) => a.progress != null && a.progress < 100 && !a.error);
  const anexosOk = anexos.filter((a) => !a.error).length;
  const podeEnviar =
    !desabilitado && !gerando && !anexoCarregando && (texto !== '' || anexosOk > 0) && (!maxCaracteres || valor.length <= maxCaracteres);
  const [soltando, setSoltando] = useState(false);
  const pct = maxCaracteres ? valor.length / maxCaracteres : 0;

  // altura = conteúdo, até o limite de linhas; daí em diante, rola
  const ajustarAltura = useCallback(() => {
    const el = campo.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const linha = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
    const max = linha * linhasMaximas + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [linhasMaximas]);

  useLayoutEffect(ajustarAltura, [valor, ajustarAltura]);

  // largura mudou (janela, painel): as linhas quebram em outro ponto
  useLayoutEffect(() => {
    const el = campo.current;
    if (!el) return;
    let largura = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === largura) return;
      largura = el.clientWidth;
      ajustarAltura();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ajustarAltura]);

  const enviar = () => {
    if (!podeEnviar) return;
    aoEnviar(texto);
  };

  // arrastar arquivos para o campo, ou colar uma imagem
  const temArquivos = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');
  const arrasto = aoAdicionarArquivos
    ? {
        onDragEnter: (e: DragEvent<HTMLDivElement>) => {
          if (!temArquivos(e) || desabilitado) return;
          e.preventDefault();
          setSoltando(true);
        },
        onDragOver: (e: DragEvent<HTMLDivElement>) => {
          if (!temArquivos(e) || desabilitado) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        },
        onDragLeave: (e: DragEvent<HTMLDivElement>) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSoltando(false);
        },
        onDrop: (e: DragEvent<HTMLDivElement>) => {
          setSoltando(false);
          if (!temArquivos(e) || desabilitado) return;
          e.preventDefault();
          const arquivos = Array.from(e.dataTransfer.files);
          if (arquivos.length) aoAdicionarArquivos(arquivos);
        },
      }
    : {};
  const colar = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (!aoAdicionarArquivos) return;
    const arquivos = Array.from(e.clipboardData.files);
    if (!arquivos.length) return;
    e.preventDefault();
    aoAdicionarArquivos(arquivos);
  };

  const aoTeclar = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    // Enter que confirma a composição do IME (japonês, chinês…) não envia
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    enviar();
  };

  return (
    <div className={cx('kl-message-input', desabilitado && 'is-disabled', soltando && 'is-soltando', className)} onClick={() => campo.current?.focus()} {...arrasto}>
      <label className="kl-sr" htmlFor={id}>
        {rotulo}
      </label>
      {anexos.length > 0 && (
        <ul className="kl-message-input-attachments" aria-label={t.mensagem.anexos} onClick={(e) => e.stopPropagation()}>
          {anexos.map((a) => {
            const carregando = a.progress != null && a.progress < 100 && !a.error;
            return (
              <li key={a.id} className={cx('kl-message-input-attachment', !!a.error && 'is-erro', carregando && 'is-carregando')} title={a.error ?? a.name}>
                <Icon icon={a.error ? 'triangle-alert' : fileIcon(a.type ?? '', a.name)} className="kl-message-input-attachment-icon" />
                <span className="kl-message-input-attachment-text">
                  <span className="kl-message-input-attachment-name">{a.name}</span>
                  <span className="kl-message-input-attachment-detail">
                    {a.error ?? (carregando ? interpolate(t.mensagem.enviandoProgresso, { n: Math.round(a.progress!) }) : a.size != null ? formatBytes(a.size) : '')}
                  </span>
                </span>
                {carregando && (
                  <span className="kl-message-input-attachment-bar" role="progressbar" aria-label={interpolate(t.mensagem.enviandoNome, { nome: a.name })} aria-valuenow={Math.round(a.progress!)} aria-valuemin={0} aria-valuemax={100}>
                    <span style={{ width: `${a.progress}%` }} />
                  </span>
                )}
                {aoRemoverAnexo && (
                  <button type="button" className="kl-message-input-attachment-remove" aria-label={interpolate(t.mensagem.removerNome, { nome: a.name })} title={t.comum.remover} onClick={() => aoRemoverAnexo(a.id)}>
                    <Icon icon="x" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {soltando && (
        <div className="kl-message-input-drop" aria-hidden="true">
          <Icon icon="upload" /> Solte para anexar
        </div>
      )}
      <textarea
        ref={campo}
        id={id}
        rows={1}
        className="kl-message-input-text"
        value={valor}
        placeholder={placeholder}
        maxLength={maxCaracteres}
        disabled={desabilitado}
        autoFocus={autoFocus}
        enterKeyHint="send"
        onChange={(e) => aoMudar(e.target.value)}
        onKeyDown={aoTeclar}
        onPaste={colar}
      />
      <div className="kl-message-input-bar" onClick={(e) => e.stopPropagation()}>
        {acoesExtras && <div className="kl-message-input-extras">{acoesExtras}</div>}
        {maxCaracteres && pct >= AVISO_CONTADOR && (
          <span className={cx('kl-message-input-counter', pct >= 1 ? 'is-err' : pct >= 0.9 && 'is-warn')} aria-hidden="true">
            {valor.length}/{maxCaracteres}
          </span>
        )}
        {gerando ? (
          <Button
            
            icon="square"
            aria-label={rotuloParar}
            tooltip={rotuloParar}
            severity="secondary"
            disabled={!aoParar}
            onClick={aoParar}
          />
        ) : (
          <Button icon="send" aria-label={rotuloEnviar} tooltip={rotuloEnviar} disabled={!podeEnviar} onClick={enviar} />
        )}
      </div>
    </div>
  );
});
