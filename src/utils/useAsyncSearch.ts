import { useEffect, useRef, useState } from 'react';

/** Default wait between the last keystroke and the search (ms). */
export const SEARCH_DELAY_MS = 300;

export interface AsyncSearchOptions<T> {
  /** The search belongs to the module: term → records. */
  search: (termo: string) => Promise<T[]>;
  /** Only searches while `true` (e.g. panel open). When turned on, searches right away, with no delay. */
  active?: boolean;
  /** Minimum number of characters; below it, clears without calling the API. */
  min?: number;
  delay?: number;
}

/**
 * Remote search with typing debounce and stale-response discarding: only the
 * MOST RECENT request writes the result ("ab" coming back after
 * "abc" is ignored). An API error becomes an empty list.
 */
export function useAsyncSearch<T>({ search: buscar, active: ativo = true, min: minimo = 0, delay: atraso = SEARCH_DELAY_MS }: AsyncSearchOptions<T>) {
  const [termo, setTermo] = useState('');
  const [resultados, setResultados] = useState<T[]>([]);
  const [carregando, setCarregando] = useState(false);
  const seq = useRef(0);
  const buscarRef = useRef(buscar);
  buscarRef.current = buscar;
  const estavaAtivo = useRef(false);

  useEffect(() => {
    if (!ativo) {
      estavaAtivo.current = false;
      seq.current++;
      setCarregando(false);
      return;
    }
    const primeira = !estavaAtivo.current;
    estavaAtivo.current = true;
    if (termo.trim().length < minimo) {
      seq.current++;
      setResultados([]);
      setCarregando(false);
      return;
    }
    const minha = ++seq.current;
    setCarregando(true);
    const t = setTimeout(
      () => {
        buscarRef
          .current(termo.trim())
          .then((r) => minha === seq.current && setResultados(r))
          .catch(() => minha === seq.current && setResultados([]))
          .finally(() => minha === seq.current && setCarregando(false));
      },
      primeira ? 0 : atraso,
    );
    return () => clearTimeout(t);
  }, [termo, ativo, minimo, atraso]);

  // desmontou: nenhuma promessa pendente escreve mais
  useEffect(() => () => void seq.current++, []);

  return { termo, setTermo, resultados, carregando };
}
