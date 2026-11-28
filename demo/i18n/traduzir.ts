/**
 * Translation of the demo texts, without React (also works in Node). Interpolation
 * and plurals are the library's (`interpolate`/`pluralize`).
 */
import { interpolate, pluralize, type Language, type Plural } from '../../src/i18n/languages';
import { textosDemoEn } from './en';
import { textosDemoEs } from './es';
import { textosDemoPtBR } from './pt-BR';
import type { ChavePlural, ChaveTexto, TextosDemoParciais } from './tipos';

type Valores = Record<string, string | number>;

const DICIONARIOS: Record<string, TextosDemoParciais | undefined> = { en: textosDemoEn, es: textosDemoEs };

function obter(dic: unknown, chave: string): unknown {
  let v = dic;
  for (const parte of chave.split('.')) {
    if (!v || typeof v !== 'object') return undefined;
    v = (v as Record<string, unknown>)[parte];
  }
  return v;
}

/** The key's value in the language; whatever's missing (or a language without a dictionary) comes from pt-BR. */
function valorDe(idioma: Language, chave: string): unknown {
  return obter(DICIONARIOS[idioma], chave) ?? obter(textosDemoPtBR, chave);
}

/** Demo text in the language, with `{valor}` replaced. */
export function traduzir(idioma: Language, chave: ChaveTexto, valores?: Valores): string {
  const v = valorDe(idioma, chave);
  return typeof v === 'string' ? interpolate(v, valores) : chave;
}

/** Demo plural in the language, with `{n}` formatted in the language. */
export function traduzirPlural(idioma: Language, chave: ChavePlural, n: number, valores?: Valores): string {
  const v = valorDe(idioma, chave);
  return v && typeof v === 'object' ? pluralize(idioma, n, v as Plural, valores) : chave;
}
