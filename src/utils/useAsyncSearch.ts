import { useEffect, useRef, useState } from 'react';

/** Default wait between the last keystroke and the search (ms). */
export const SEARCH_DELAY_MS = 300;

export interface AsyncSearchOptions<T> {
  /** The search belongs to the module: term → records. */
  search: (term: string) => Promise<T[]>;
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
export function useAsyncSearch<T>({ search, active: active = true, min: min = 0, delay: delay = SEARCH_DELAY_MS }: AsyncSearchOptions<T>) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const seq = useRef(0);
  const searchRef = useRef(search);
  searchRef.current = search;
  const wasActive = useRef(false);

  useEffect(() => {
    if (!active) {
      wasActive.current = false;
      seq.current++;
      setLoading(false);
      return;
    }
    const first = !wasActive.current;
    wasActive.current = true;
    if (term.trim().length < min) {
      seq.current++;
      setResults([]);
      setLoading(false);
      return;
    }
    const mine = ++seq.current;
    setLoading(true);
    const t = setTimeout(
      () => {
        searchRef
          .current(term.trim())
          .then((r) => mine === seq.current && setResults(r))
          .catch(() => mine === seq.current && setResults([]))
          .finally(() => mine === seq.current && setLoading(false));
      },
      first ? 0 : delay,
    );
    return () => clearTimeout(t);
  }, [term, active, min, delay]);

  // desmontou: nenhuma promessa pendente escreve mais
  useEffect(() => () => void seq.current++, []);

  return { term, setTerm, results, loading };
}
