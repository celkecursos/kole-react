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
  onChange?: (valor: City | string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
}

/**
 * City filtered by state, with the state → city cascade built in: when the
 * state changes, the field itself clears the previous state's city.
 */
export function CityField({ uf, searchByState: buscarPorUf, value: valor = null, onChange: aoMudar, placeholder: placeholderProp, disabled, ...p }: CityFieldProps) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.cidade.rotulo;
  const [lista, setLista] = useState<City[]>([]);
  const ufAnterior = useRef(uf);

  useEffect(() => {
    if (!buscarPorUf || !uf) {
      setLista([]);
      return;
    }
    let vivo = true;
    buscarPorUf(uf)
      .then((l) => vivo && setLista(l))
      .catch(() => vivo && setLista([]));
    return () => {
      vivo = false;
    };
    // a função costuma ser recriada a cada render; a lista depende só da UF
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uf, !!buscarPorUf]);

  // cascade: the city chosen under another state no longer applies
  useEffect(() => {
    if (ufAnterior.current !== uf) {
      ufAnterior.current = uf;
      if (valor) aoMudar?.(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uf]);

  if (!buscarPorUf) {
    return (
      <TextField
        {...p}
        disabled={disabled}
        placeholder={placeholder}
        value={typeof valor === 'string' ? valor : valor?.name ?? ''}
        onChange={(t) => aoMudar?.(t || null)}
      />
    );
  }

  return (
    <SearchField<City>
      {...p}
      disabled={disabled || !uf}
      placeholder={uf ? placeholder : t.cidade.escolhaUf}
      min={1}
      delay={0}
      search={async (termo) => {
        const t = normalize(termo);
        return lista.filter((m) => normalize(m.name).includes(t)).slice(0, 50);
      }}
      toLabel={(m) => m.name}
      getKey={(m) => m.id}
      value={typeof valor === 'object' ? valor : null}
      onChange={aoMudar}
    />
  );
}
