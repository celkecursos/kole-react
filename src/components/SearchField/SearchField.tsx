import { Icon } from '../../utils/Icon';
import { useCallback, useContext, useEffect, useRef, useState, type KeyboardEvent, type Key } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { useAsyncSearch, SEARCH_DELAY_MS } from '../../utils/useAsyncSearch';
import { useCliqueFora } from '../../utils/useClickOutside';
import { usePosicaoFlutuante } from '../../utils/useFloatingPosition';
import { Field, descricaoDe, RevealFieldsCtx, useFieldIds, type FieldBaseProps } from '../Field/Field';
import '../SelectField/SelectField.css';
import './SearchField.css';
import { useMessages } from '../../i18n/context';

export interface SearchFieldProps<T> extends FieldBaseProps {
  /** The module's search: term → records. */
  search: (termo: string) => Promise<T[]>;
  /** Record text (in the field and on each row of the panel). */
  toLabel: (item: T) => string;
  /** Optional secondary line in the panel (e.g. CPF, department). */
  toDetail?: (item: T) => string | undefined;
  /** Key of each result (default: `item.id` or the label). */
  getKey?: (item: T) => Key;
  /** The chosen RECORD — typed text without a choice is not a value. */
  value?: T | null;
  onChange?: (valor: T | null) => void;
  /** Minimum number of characters to search (default: 1). */
  min?: number;
  delay?: number;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  /** Message when the search finds nothing. */
  emptyText?: string;
}

/**
 * Autocomplete with server-side search: the canonical way to search and link
 * an entity (person, employee, supplier…) too large to load whole.
 */
export function SearchField<T>({
  label: rotulo,
  tooltip: dica,
  error: erro,
  warning: aviso,
  required: obrigatorio,
  variant: variante = 'field',
  className,
  id: idExterno,
  search: buscar,
  toLabel: paraRotulo,
  toDetail: paraDetalhe,
  getKey: chave = (i) => ((i as { id?: Key }).id ?? paraRotulo(i)) as Key,
  value: valor = null,
  onChange: aoMudar,
  min: minimo = 1,
  delay: atraso = SEARCH_DELAY_MS,
  placeholder: placeholderProp,
  disabled = false,
  emptyText: vazioTextoProp,
}: SearchFieldProps<T>) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.comum.buscarReticencias;
  const vazioTexto = vazioTextoProp ?? t.busca.nenhumResultado;
  const { id, msgId } = useFieldIds(idExterno);
  const listaId = `${id}-lista`;
  const inline = variante === 'inline';
  const moldura = useRef<HTMLDivElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const [editando, setEditando] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const [revelado, setRevelado] = useState(false);
  const tentativas = useContext(RevealFieldsCtx);

  const { termo, setTermo, resultados, carregando } = useAsyncSearch({ search: buscar, active: editando, min: minimo, delay: atraso });
  const aberto = editando && termo.trim().length >= minimo;
  const pos = usePosicaoFlutuante(moldura, aberto);

  const fechar = useCallback(() => {
    setEditando(false);
    setTermo('');
  }, [setTermo]);
  useCliqueFora([moldura, painel], editando, fechar);

  useEffect(() => setAtivo(0), [resultados]);
  useEffect(() => {
    if (aberto) document.getElementById(`${id}-op-${ativo}`)?.scrollIntoView({ block: 'nearest' });
  }, [aberto, ativo, id]);

  const escolher = (item: T) => {
    aoMudar?.(item);
    fechar();
    input.current?.focus();
  };

  const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' && aberto) {
      e.preventDefault();
      setAtivo((i) => Math.min(i + 1, resultados.length - 1));
    } else if (e.key === 'ArrowUp' && aberto) {
      e.preventDefault();
      setAtivo((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && aberto && resultados[ativo]) {
      e.preventDefault();
      escolher(resultados[ativo]);
    } else if (e.key === 'Escape' && editando) {
      e.preventDefault();
      e.stopPropagation();
      fechar();
    } else if (e.key === 'Tab') {
      fechar();
    }
  };

  const erroFinal = erro || (obrigatorio && !valor && (revelado || tentativas > 0) ? t.comum.campoObrigatorio : undefined);

  return (
    <Field
      label={rotulo}
      tooltip={dica}
      error={erroFinal}
      warning={aviso}
      required={obrigatorio}
      variant={variante}
      className={className}
      htmlFor={id}
      msgId={msgId}
    >
      <div ref={moldura} className={cx('kl-select', !inline && 'kl-ctl-frame', erroFinal && 'is-invalid', disabled && 'is-disabled')}>
        <Icon icon="search" className="kl-search-field-icon" />
        <input
          ref={input}
          id={id}
          role="combobox"
          aria-expanded={aberto}
          aria-controls={listaId}
          aria-autocomplete="list"
          aria-activedescendant={aberto && resultados.length ? `${id}-op-${ativo}` : undefined}
          aria-required={obrigatorio || undefined}
          aria-invalid={erroFinal ? true : undefined}
          aria-describedby={descricaoDe({ error: erroFinal, warning: aviso, tooltip: dica }, msgId)}
          autoComplete="off"
          className="kl-input kl-input--bare kl-select-input"
          disabled={disabled}
          placeholder={placeholder}
          value={editando ? termo : valor ? paraRotulo(valor) : ''}
          onChange={(e) => {
            setEditando(true);
            setTermo(e.target.value);
            // the typed text no longer matches the chosen record
            if (valor) aoMudar?.(null);
          }}
          onKeyDown={aoTeclar}
          onBlur={() => setRevelado(true)}
        />
        {carregando && editando && (
          <span role="status" className="kl-search-field-loading">
            <Icon icon="loader-circle" rotate />
            <span className="kl-sr">{t.comum.buscando}</span>
          </span>
        )}
        {valor && !disabled && !editando && (
          <button type="button" className="kl-ctl-suffix" aria-label={t.comum.limparSelecao} onClick={() => aoMudar?.(null)}>
            <Icon icon="x" />
          </button>
        )}
      </div>

      {aberto &&
        pos &&
        portal(
          <div
            ref={painel}
            className="kl-select-panel"
            style={{ top: pos.top, left: pos.left, width: pos.width, transform: pos.acima ? 'translateY(-100%)' : undefined }}
          >
            <ul id={listaId} role="listbox" className="kl-select-list" aria-busy={carregando || undefined}>
              {resultados.map((item, i) => (
                <li
                  key={chave(item)}
                  id={`${id}-op-${i}`}
                  role="option"
                  aria-selected={i === ativo}
                  data-active={i === ativo || undefined}
                  className="kl-select-option kl-search-field-option"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setAtivo(i)}
                  onClick={() => escolher(item)}
                >
                  <span>{paraRotulo(item)}</span>
                  {paraDetalhe?.(item) && <span className="kl-search-field-detail">{paraDetalhe(item)}</span>}
                </li>
              ))}
            </ul>
            {!resultados.length && (
              <div className="kl-select-none" role="status">
                {carregando ? t.comum.buscandoReticencias : vazioTexto}
              </div>
            )}
          </div>,
        )}
    </Field>
  );
}
