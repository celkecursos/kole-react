/**
 * Types of the demo texts. Keys come from pt-BR: using a key in the code
 * that isn't there is a type error (see chaves.tipos.ts).
 */
import type { Plural } from '../../src/i18n/languages';
import type { textosDemoPtBR } from './pt-BR';

/** The shape of the demo dictionary (pt-BR's). */
export type TextosDemo = typeof textosDemoPtBR;

/** Plural leaf: an object with `other` (the `Intl.PluralRules` forms). */
type EhPlural<T> = T extends { other: string } ? true : false;

/** Another language's dictionary: everything optional, but only with pt-BR keys. */
export type TextosDemoParciais<T = TextosDemo> = {
  [K in keyof T]?: T[K] extends string ? string : EhPlural<T[K]> extends true ? Plural : TextosDemoParciais<T[K]>;
};

/** `'menu.itens.painel'`, `'docs.instalacao.secoes.instalar'`…: the text keys, for `t`. */
export type ChaveTexto<T = TextosDemo, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : EhPlural<T[K]> extends true
      ? never
      : ChaveTexto<T[K], `${P}${K}.`>;
}[keyof T & string];

/** The plural keys (`'docs.indice.textos.resumo'`), for `tp`. */
export type ChavePlural<T = TextosDemo, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? never
    : EhPlural<T[K]> extends true
      ? `${P}${K}`
      : ChavePlural<T[K], `${P}${K}.`>;
}[keyof T & string];
