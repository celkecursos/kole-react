import { useMemo } from 'react';
import { useLanguage } from '../../src/i18n/context';
import type { Language } from '../../src/i18n/languages';
import { traduzirConteudo } from './conteudo';
import { traduzir, traduzirPlural } from './traduzir';
import type { ChavePlural, ChaveTexto } from './tipos';

type Valores = Record<string, string | number>;

export interface TradutorDemo {
  /** The active language (the same as the library's `useLanguage()`). */
  idioma: Language;
  /** `t('docs.instalacao.titulo')`, `t('chave', { nome: 'Ana' })` for `{nome}`. */
  t: (chave: ChaveTexto, valores?: Valores) => string;
  /** `tp('docs.indice.textos.resumo', 12)` → `12 páginas, cada uma…`. */
  tp: (chave: ChavePlural, n: number, valores?: Valores) => string;
  /** Sample data by its pt-BR text: `tc(cliente.nome)`, `tc('Arroz tipo 1 — 5 kg')` (see conteudo.ts). */
  tc: <T>(texto: T) => T;
}

/**
 * Demo texts in the topbar picker's language. Follows the library's
 * `useLanguage()`: switching the language re-renders whoever uses the hook, without reloading.
 */
export function useT(): TradutorDemo {
  const idioma = useLanguage();
  return useMemo(
    () => ({
      idioma,
      t: (chave, valores) => traduzir(idioma, chave, valores),
      tp: (chave, n, valores) => traduzirPlural(idioma, chave, n, valores),
      tc: (texto) => traduzirConteudo(idioma, texto),
    }),
    [idioma],
  );
}
