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
  /** UF que filtra os municípios (`''` = nenhuma). Trocar de UF limpa a cidade. */
  uf: string;
  /**
   * Municípios da UF. Sem esta função o campo vira texto livre
   * (continua utilizável, só não sugere).
   */
  searchByState?: (uf: string) => Promise<City[]>;
  /** O município escolhido — ou o texto digitado, no modo texto livre. */
  value?: City | string | null;
  onChange?: (valor: City | string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
}

/**
 * Município filtrado pela UF, com a cascata UF → cidade embutida: quando a
 * UF muda, a cidade da UF anterior é limpa pelo próprio campo.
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

  // cascata: a cidade escolhida sob outra UF deixa de valer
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
