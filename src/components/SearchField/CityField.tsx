import { useEffect, useRef, useState } from 'react';
import { normalize } from '../../utils/text';
import type { FieldBaseProps } from '../Field/Field';
import { TextField } from '../TextField/TextField';
import { SearchField } from './SearchField';
import { useMessages } from '../../i18n/context';

export interface City {
  id: string | number;
  name: string;
}

export interface CityFieldProps extends FieldBaseProps {
  /** State that filters the cities (`''` = none). Changing the state clears the city. */
  uf: string;
  /**
   * The state's cities. Without this function the field becomes free text (still usable, it just doesn't
   * suggest).
   */
  searchByState?: (uf: string) => Promise<City[]>;
  /** The chosen city — or the typed text, in free-text mode. */
  value?: City | string | null;
  onChange?: (value: City | string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
}

/**
 * City filtered by state, with the state → city cascade built in: when the
 * state changes, the field itself clears the previous state's city.
 */
export function CityField({ uf, searchByState, value: value = null, onChange, placeholder: placeholderProp, disabled, ...p }: CityFieldProps) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.cityField.label;
  const [list, setList] = useState<City[]>([]);
  const previousState = useRef(uf);

  useEffect(() => {
    if (!searchByState || !uf) {
      setList([]);
      return;
    }
    let alive = true;
    searchByState(uf)
      .then((l) => alive && setList(l))
      .catch(() => alive && setList([]));
    return () => {
      alive = false;
    };
    // a função costuma ser recriada a cada render; a lista depende só da UF
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uf, !!searchByState]);

  // cascade: the city chosen under another state no longer applies
  useEffect(() => {
    if (previousState.current !== uf) {
      previousState.current = uf;
      if (value) onChange?.(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uf]);

  if (!searchByState) {
    return (
      <TextField
        {...p}
        disabled={disabled}
        placeholder={placeholder}
        value={typeof value === 'string' ? value : value?.name ?? ''}
        onChange={(t) => onChange?.(t || null)}
      />
    );
  }

  return (
    <SearchField<City>
      {...p}
      disabled={disabled || !uf}
      placeholder={uf ? placeholder : t.cityField.chooseStateFirst}
      min={1}
      delay={0}
      search={async (term) => {
        const t = normalize(term);
        return list.filter((m) => normalize(m.name).includes(t)).slice(0, 50);
      }}
      toLabel={(m) => m.name}
      getKey={(m) => m.id}
      value={typeof value === 'object' ? value : null}
      onChange={onChange}
    />
  );
}
