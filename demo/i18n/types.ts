/**
 * Types of the demo texts. Keys come from pt-BR: using a key in the code
 * that isn't there is a type error (see chaves.tipos.ts).
 */
import type { Plural } from '../../src/i18n/languages';
import type { demoTextsPtBR } from './pt-BR';

/** The shape of the demo dictionary (pt-BR's). */
export type DemoTexts = typeof demoTextsPtBR;

/** Plural leaf: an object with `other` (the `Intl.PluralRules` forms). */
type IsPlural<T> = T extends { other: string } ? true : false;

/** Another language's dictionary: everything optional, but only with pt-BR keys. */
export type PartialDemoTexts<T = DemoTexts> = {
  [K in keyof T]?: T[K] extends string ? string : IsPlural<T[K]> extends true ? Plural : PartialDemoTexts<T[K]>;
};

/** `'menu.items.dashboard'`, `'docs.installation.sections.install'`…: the text keys, for `t`. */
export type TextKey<T = DemoTexts, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : IsPlural<T[K]> extends true
      ? never
      : TextKey<T[K], `${P}${K}.`>;
}[keyof T & string];

/** The plural keys (`'docs.index.texts.summary'`), for `tp`. */
export type PluralKey<T = DemoTexts, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? never
    : IsPlural<T[K]> extends true
      ? `${P}${K}`
      : PluralKey<T[K], `${P}${K}.`>;
}[keyof T & string];
