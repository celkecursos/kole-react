import { Icon } from '../../utils/Icon';
import { useContext, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import {
  filterItems,
  moveToTarget,
  moveToSource,
  normalizePicklistValue,
  reorderList,
  type PicklistValue,
} from '../../utils/picklist';
import { Button } from '../Button/Button';
import { Field, RevealFieldsCtx, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './Picklist.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface PicklistProps<T> extends Omit<FieldBaseProps, 'variant'> {
  value?: PicklistValue<T>;
  onChange?: (valor: PicklistValue<T>) => void;
  sourceLabel?: string;
  targetLabel?: string;
  /** Texto do item (linha, filtro e anúncios). Obrigatório para objetos. */
  toLabel?: (item: T) => string;
  /** Linha customizada; padrão = `toLabel(item)`. */
  renderItem?: (item: T) => ReactNode;
  /** Campo de busca no topo de cada lista. */
  filter?: boolean;
  /** Arrastar e soltar como caminho ADICIONAL (o teclado sempre funciona). */
  dragdrop?: boolean;
  /** Reordenar dentro da lista (Alt + setas, ou arrastando). */
  reorder?: boolean;
  listHeight?: string;
  disabled?: boolean;
  id?: string;
}

type Lado = 'source' | 'target';

/**
 * Transferência entre duas listas (disponíveis × selecionados). Teclado:
 * setas movem o foco, Espaço marca, Enter transfere, Alt+setas reordena;
 * duplo clique também transfere.
 */
export function Picklist<T>({
  label: rotulo,
  tooltip: dica,
  error: erro,
  warning: aviso,
  required: obrigatorio,
  className,
  id: idExterno,
  value: valorBruto,
  onChange: aoMudar,
  sourceLabel: rotuloFonteProp,
  targetLabel: rotuloAlvoProp,
  toLabel: paraRotulo = (i) => (typeof i === 'string' ? i : String(i)),
  renderItem,
  filter: filtro = false,
  dragdrop = true,
  reorder: reordenar = true,
  listHeight: alturaLista = '15rem',
  disabled = false,
}: PicklistProps<T>) {
  const t = useMessages();
  const rotuloFonte = rotuloFonteProp ?? t.picklist.disponiveis;
  const rotuloAlvo = rotuloAlvoProp ?? t.picklist.selecionados;
  const { id, msgId } = useFieldIds(idExterno);
  const valor = normalizePicklistValue(valorBruto);
  const [sel, setSel] = useState<{ source: Set<T>; target: Set<T> }>({ source: new Set(), target: new Set() });
  const [termo, setTermo] = useState({ source: '', target: '' });
  const [foco, setFoco] = useState({ source: 0, target: 0 });
  const [anuncio, setAnuncio] = useState('');
  const [mexido, setMexido] = useState(false);
  const tentativas = useContext(RevealFieldsCtx);
  const arrastado = useRef<{ side: Lado; item: T } | null>(null);

  const visiveis = {
    source: filterItems(valor.source, termo.source, paraRotulo),
    target: filterItems(valor.target, termo.target, paraRotulo),
  };

  const mudar = (v: PicklistValue<T>, msg: string) => {
    setMexido(true);
    setAnuncio(msg);
    aoMudar?.(v);
  };

  const transferir = (de: Lado, itens: readonly T[]) => {
    if (!itens.length || disabled) return;
    const v = de === 'source' ? moveToTarget(valor, itens) : moveToSource(valor, itens);
    setSel({ source: new Set(), target: new Set() });
    const destino = de === 'source' ? rotuloAlvo : rotuloFonte;
    mudar(v, itens.length === 1 ? interpolate(t.picklist.movido, { nome: paraRotulo(itens[0]), destino }) : interpolate(t.picklist.movidos, { n: itens.length, destino }));
  };

  const marcar = (lado: Lado, item: T, aditivo: boolean) => {
    setSel((s) => {
      const atual = new Set(aditivo ? s[lado] : []);
      if (aditivo && atual.has(item)) atual.delete(item);
      else atual.add(item);
      return { ...s, [lado]: atual };
    });
  };

  const reordenarItem = (lado: Lado, item: T, passo: number) => {
    const lista = valor[lado];
    const i = lista.indexOf(item);
    const j = i + passo;
    if (i < 0 || j < 0 || j >= lista.length) return;
    mudar({ ...valor, [lado]: reorderList(lista, i, j) }, interpolate(t.picklist.posicao, { nome: paraRotulo(item), n: j + 1 }));
  };

  const aoTeclar = (lado: Lado) => (e: KeyboardEvent<HTMLUListElement>) => {
    const lista = visiveis[lado];
    const i = Math.min(foco[lado], lista.length - 1);
    const item = lista[i];
    const focar = (n: number) => setFoco((f) => ({ ...f, [lado]: Math.max(0, Math.min(lista.length - 1, n)) }));
    if (e.altKey && reordenar && item && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      if (termo[lado]) return; // reordenar com filtro ativo embaralharia a posição real
      const passo = e.key === 'ArrowUp' ? -1 : 1;
      reordenarItem(lado, item, passo);
      focar(i + passo);
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focar(i + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focar(i - 1);
        break;
      case 'Home':
        e.preventDefault();
        focar(0);
        break;
      case 'End':
        e.preventDefault();
        focar(lista.length - 1);
        break;
      case ' ':
        e.preventDefault();
        if (item) marcar(lado, item, true);
        break;
      case 'Enter': {
        e.preventDefault();
        const marcados = lista.filter((x) => sel[lado].has(x));
        transferir(lado, marcados.length ? marcados : item ? [item] : []);
        break;
      }
    }
  };

  const soltar = (lado: Lado, antesDe?: T) => (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const a = arrastado.current;
    arrastado.current = null;
    if (!a || disabled) return;
    if (a.side !== lado) {
      transferir(a.side, [a.item]);
      return;
    }
    if (!reordenar || antesDe === undefined || antesDe === a.item) return;
    const lista = valor[lado];
    mudar({ ...valor, [lado]: reorderList(lista, lista.indexOf(a.item), lista.indexOf(antesDe)) }, interpolate(t.picklist.reordenado, { nome: paraRotulo(a.item) }));
  };

  const erroFinal = erro || (obrigatorio && !valor.target.length && (mexido || tentativas > 0) ? t.comum.campoObrigatorio : undefined);

  const coluna = (lado: Lado, titulo: string) => {
    const lista = visiveis[lado];
    const listaId = `${id}-${lado}`;
    const ativo = Math.min(foco[lado], lista.length - 1);
    return (
      <div className="kl-picklist-col">
        <div className="kl-picklist-head">
          <span id={`${listaId}-t`}>{titulo}</span>
          <span className="kl-counter">{valor[lado].length}</span>
        </div>
        {filtro && (
          <div className="kl-picklist-filter">
            <Icon icon="search" />
            <input
              className="kl-input kl-input--bare"
              placeholder={t.comum.buscar}
              aria-label={interpolate(t.picklist.buscarEm, { nome: titulo })}
              disabled={disabled}
              value={termo[lado]}
              onChange={(e) => {
                setTermo((t) => ({ ...t, [lado]: e.target.value }));
                setFoco((f) => ({ ...f, [lado]: 0 }));
              }}
            />
          </div>
        )}
        <ul
          id={listaId}
          role="listbox"
          aria-multiselectable="true"
          aria-labelledby={`${listaId}-t`}
          aria-activedescendant={lista.length ? `${listaId}-${ativo}` : undefined}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          className="kl-picklist-list"
          style={{ height: alturaLista }}
          onKeyDown={aoTeclar(lado)}
          onDragOver={(e) => dragdrop && e.preventDefault()}
          onDrop={soltar(lado)}
        >
          {lista.map((item, i) => (
            <li
              key={i}
              id={`${listaId}-${i}`}
              role="option"
              aria-selected={sel[lado].has(item)}
              data-active={i === ativo || undefined}
              className="kl-picklist-item"
              draggable={dragdrop && !disabled}
              onDragStart={() => (arrastado.current = { side: lado, item })}
              onDragOver={(e) => dragdrop && e.preventDefault()}
              onDrop={soltar(lado, item)}
              onClick={(e) => {
                if (disabled) return;
                setFoco((f) => ({ ...f, [lado]: i }));
                marcar(lado, item, e.ctrlKey || e.metaKey);
              }}
              onDoubleClick={() => transferir(lado, [item])}
            >
              {dragdrop && !disabled && <Icon icon="menu" className="kl-picklist-handle" />}
              <span className="kl-picklist-label">{renderItem ? renderItem(item) : paraRotulo(item)}</span>
            </li>
          ))}
          {!lista.length && <li className="kl-picklist-empty">{termo[lado] ? t.picklist.nadaEncontrado : t.picklist.nenhumItem}</li>}
        </ul>
      </div>
    );
  };

  const marcadosFonte = visiveis.source.filter((x) => sel.source.has(x));
  const marcadosAlvo = visiveis.target.filter((x) => sel.target.has(x));

  return (
    <Field label={rotulo} tooltip={dica} error={erroFinal} warning={aviso} required={obrigatorio} className={className} msgId={msgId}>
      <div className={cx('kl-picklist', disabled && 'is-disabled', erroFinal && 'is-invalid')} aria-describedby={erroFinal || aviso || dica ? msgId : undefined}>
        {coluna('source', rotuloFonte)}
        <div className="kl-picklist-actions">
          <Button icon="chevron-right" severity="secondary" appearance="outline" tooltip={t.picklist.moverSelecionados} aria-label={t.picklist.moverSelecionados} disabled={disabled || !marcadosFonte.length} onClick={() => transferir('source', marcadosFonte)} />
          <Button icon="chevrons-right" severity="secondary" appearance="outline" tooltip={t.picklist.moverTodos} aria-label={t.picklist.moverTodos} disabled={disabled || !visiveis.source.length} onClick={() => transferir('source', visiveis.source)} />
          <Button icon="chevron-left" severity="secondary" appearance="outline" tooltip={t.picklist.devolverSelecionados} aria-label={t.picklist.devolverSelecionados} disabled={disabled || !marcadosAlvo.length} onClick={() => transferir('target', marcadosAlvo)} />
          <Button icon="chevrons-left" severity="secondary" appearance="outline" tooltip={t.picklist.devolverTodos} aria-label={t.picklist.devolverTodos} disabled={disabled || !visiveis.target.length} onClick={() => transferir('target', visiveis.target)} />
        </div>
        {coluna('target', rotuloAlvo)}
        <span className="kl-sr" aria-live="polite">
          {anuncio}
        </span>
      </div>
    </Field>
  );
}
