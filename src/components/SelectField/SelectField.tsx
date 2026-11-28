import { Icon } from '../../utils/Icon';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { portal } from '../../utils/portal';
import { cx } from '../../utils/cx';
import { normalize } from '../../utils/text';
import type { Option } from '../../utils/types';
import { useCliqueFora } from '../../utils/useClickOutside';
import { usePosicaoFlutuante } from '../../utils/useFloatingPosition';
import { Field, descricaoDe, useFieldIds, type FieldBaseProps } from '../Field/Field';
import './SelectField.css';
import { useMessages } from '../../i18n/context';

interface BaseSelectProps<V> extends FieldBaseProps {
  options: Option<V>[];
  placeholder?: string;
  /** Typing filters the options. */
  withSearch?: boolean;
  /** Shows the "×" to clear when there's a value. */
  clearButton?: boolean;
  disabled?: boolean;
  id?: string;
}

export interface SelectFieldProps<V = string> extends BaseSelectProps<V> {
  value?: V | null;
  onChange?: (valor: V | null) => void;
}

export interface MultiSelectFieldProps<V = string> extends BaseSelectProps<V> {
  value?: V[];
  onChange?: (valor: V[]) => void;
}


interface InternoProps<V> extends BaseSelectProps<V> {
  multiple: boolean;
  selected: V[];
  alternar: (o: Option<V>) => void;
  limpar: () => void;
}

function SelectInterno<V>({
  label: rotulo,
  tooltip: dica,
  error: erro,
  warning: aviso,
  required: obrigatorio,
  variant: variante = 'field',
  className,
  id: idExterno,
  options: opcoes,
  placeholder: placeholderProp,
  withSearch: comBusca = false,
  clearButton: botaoLimpar = false,
  disabled = false,
  multiple: multiplo,
  selected: selecionados,
  alternar,
  limpar,
}: InternoProps<V>) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.comum.selecione;
  const { id, msgId } = useFieldIds(idExterno);
  const listaId = `${id}-lista`;
  const inline = variante === 'inline';

  const moldura = useRef<HTMLDivElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const gatilho = useRef<HTMLDivElement & HTMLInputElement>(null);

  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const [termo, setTermo] = useState('');

  const pos = usePosicaoFlutuante(moldura, aberto);
  const estaSel = (o: Option<V>) => selecionados.some((v) => Object.is(v, o.value));

  const visiveis = comBusca && termo.trim()
    ? opcoes.filter((o) => normalize(o.label).includes(normalize(termo.trim())))
    : opcoes;

  const rotuloSelecao = opcoes
    .filter(estaSel)
    .map((o) => o.label)
    .join(', ');

  const fechar = useCallback(() => {
    setAberto(false);
    setTermo('');
    setAtivo(-1);
  }, []);

  const abrir = () => {
    if (disabled) return;
    const idx = opcoes.findIndex(estaSel);
    setAtivo(idx >= 0 ? idx : 0);
    setAberto(true);
  };

  useCliqueFora([moldura, painel], aberto, fechar);

  // keeps the active option visible while navigating by keyboard
  useEffect(() => {
    if (aberto && ativo >= 0) document.getElementById(`${id}-op-${ativo}`)?.scrollIntoView({ block: 'nearest' });
  }, [aberto, ativo, id]);

  const mover = (passo: number) => {
    if (!visiveis.length) return;
    let i = ativo;
    for (let n = 0; n < visiveis.length; n++) {
      i = (i + passo + visiveis.length) % visiveis.length;
      if (!visiveis[i].disabled) break;
    }
    setAtivo(i);
  };

  const escolher = (o: Option<V>) => {
    if (o.disabled) return;
    alternar(o);
    if (!multiplo) {
      fechar();
      gatilho.current?.focus();
    } else {
      setTermo('');
    }
  };

  const aoTeclar = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (aberto) mover(1);
        else abrir();
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (aberto) mover(-1);
        else abrir();
        break;
      case 'Home':
        if (aberto) {
          e.preventDefault();
          setAtivo(0);
        }
        break;
      case 'End':
        if (aberto) {
          e.preventDefault();
          setAtivo(visiveis.length - 1);
        }
        break;
      case 'Enter':
        e.preventDefault();
        if (aberto && visiveis[ativo]) escolher(visiveis[ativo]);
        else if (!aberto) abrir();
        break;
      case ' ':
        if (comBusca) break;
        e.preventDefault();
        if (aberto && visiveis[ativo]) escolher(visiveis[ativo]);
        else abrir();
        break;
      case 'Escape':
        if (aberto) {
          e.preventDefault();
          e.stopPropagation();
          fechar();
        }
        break;
      case 'Tab':
        if (aberto) fechar();
        break;
    }
  };

  const ariaComum = {
    id,
    role: 'combobox',
    'aria-expanded': aberto,
    'aria-controls': listaId,
    'aria-haspopup': 'listbox' as const,
    'aria-activedescendant': aberto && ativo >= 0 ? `${id}-op-${ativo}` : undefined,
    'aria-required': obrigatorio || undefined,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': descricaoDe({ error: erro, warning: aviso, tooltip: dica }, msgId),
    'aria-disabled': disabled || undefined,
    onKeyDown: aoTeclar,
  };

  return (
    <Field
      label={rotulo}
      tooltip={dica}
      error={erro}
      warning={aviso}
      required={obrigatorio}
      variant={variante}
      className={className}
      htmlFor={id}
      msgId={msgId}
    >
      <div
        ref={moldura}
        className={cx('kl-select', 'kl-select--list', !inline && 'kl-ctl-frame', erro && 'is-invalid', disabled && 'is-disabled')}
        // a click on the inner border (outside the text, arrow and clear) also opens/closes
        onClick={(e) => {
          if (e.target !== e.currentTarget || disabled) return;
          if (aberto) fechar();
          else {
            abrir();
            gatilho.current?.focus();
          }
        }}
      >
        {comBusca ? (
          <input
            ref={gatilho}
            {...ariaComum}
            className="kl-input kl-input--bare kl-select-input"
            aria-autocomplete="list"
            autoComplete="off"
            disabled={disabled}
            placeholder={rotuloSelecao || placeholder}
            value={aberto ? termo : rotuloSelecao}
            onChange={(e) => {
              setTermo(e.target.value);
              setAtivo(0);
              if (!aberto) setAberto(true);
            }}
            onClick={() => !aberto && abrir()}
          />
        ) : (
          <div
            ref={gatilho}
            {...ariaComum}
            tabIndex={disabled ? -1 : 0}
            className="kl-select-trigger"
            onClick={() => (aberto ? fechar() : abrir())}
          >
            <span className={cx('kl-select-text', !rotuloSelecao && 'kl-select-placeholder')}>{rotuloSelecao || placeholder}</span>
          </div>
        )}
        {botaoLimpar && selecionados.length > 0 && !disabled && (
          <button type="button" className="kl-ctl-suffix" aria-label={t.comum.limparSelecao} onClick={limpar}>
            <Icon icon="x" />
          </button>
        )}
        <button
          type="button"
          className="kl-ctl-suffix kl-select-arrow"
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled}
          onClick={() => {
            if (aberto) fechar();
            else {
              abrir();
              gatilho.current?.focus();
            }
          }}
        >
          <Icon icon={aberto ? 'chevron-up' : 'chevron-down'} />
        </button>
      </div>

      {aberto &&
        pos &&
        portal(
          <div
            ref={painel}
            className="kl-select-panel"
            style={{
              top: pos.top,
              left: pos.left,
              width: pos.width,
              transform: pos.acima ? 'translateY(-100%)' : undefined,
            }}
          >
            <ul id={listaId} role="listbox" className="kl-select-list" aria-multiselectable={multiplo || undefined}>
              {visiveis.map((o, i) => {
                const sel = estaSel(o);
                return (
                  <li
                    key={i}
                    id={`${id}-op-${i}`}
                    role="option"
                    aria-selected={sel}
                    aria-disabled={o.disabled || undefined}
                    data-active={i === ativo || undefined}
                    className="kl-select-option"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setAtivo(i)}
                    onClick={() => escolher(o)}
                  >
                    {multiplo && <span className="kl-select-check" aria-hidden="true" />}
                    {o.label}
                  </li>
                );
              })}
            </ul>
            {!visiveis.length && (
              <div className="kl-select-none" role="status">
                {t.busca.nenhumResultado}
              </div>
            )}
          </div>,
        )}
    </Field>
  );
}

/** Single-option select. */
export function SelectField<V = string>({ value: valor, onChange: aoMudar, ...p }: SelectFieldProps<V>) {
  const temValor = valor !== null && valor !== undefined;
  return (
    <SelectInterno<V>
      {...p}
      multiple={false}
      selected={temValor ? [valor] : []}
      alternar={(o) => aoMudar?.(o.value)}
      limpar={() => aoMudar?.(null)}
    />
  );
}

/** Multiple-option select (with checkboxes). */
export function MultiSelectField<V = string>({ value: valor = [], onChange: aoMudar, ...p }: MultiSelectFieldProps<V>) {
  return (
    <SelectInterno<V>
      {...p}
      multiple
      selected={valor}
      alternar={(o) =>
        aoMudar?.(valor.some((v) => Object.is(v, o.value)) ? valor.filter((v) => !Object.is(v, o.value)) : [...valor, o.value])
      }
      limpar={() => aoMudar?.([])}
    />
  );
}
