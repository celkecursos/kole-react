/**
 * Type test of the demo texts: runs in `npm run typecheck` (tsc), not in the
 * browser; nothing imports this file.
 *
 * Each `@ts-expect-error` asserts that the line below does NOT compile. If it ever
 * starts compiling (the type got loose), tsc itself flags the unused
 * directive and the typecheck fails.
 */
import type { Language } from '../../src/i18n/languages';
import { translate, translatePlural } from './translate';
import type { PluralKey, TextKey, PartialDemoTexts } from './types';
import type { DemoTranslator } from './useT';

export function keysTest(language: Language, { t, tp }: DemoTranslator): string[] {
  return [
    // keys that exist in pt-BR, in each group of the convention
    t('menu.items.dashboard'),
    t('menu.sections.pages'),
    t('pages.dashboard.title'),
    t('docs.installation.title'),
    t('docs.installation.sections.install', { versao: '0.5' }),
    tp('docs.index.texts.summary', 3),
    translate(language, 'docs.index.title'),
    translatePlural(language, 'docs.index.texts.summary', 1),

    // @ts-expect-error key used in code and missing from pt-BR
    t('menu.items.missing'),
    // @ts-expect-error screen not in the dictionary
    t('pages.missingScreen.title'),
    // @ts-expect-error incomplete path: points to a group, not to a text
    t('docs.installation.sections'),
    // @ts-expect-error a plural doesn't work as plain text
    t('docs.index.texts.summary'),
    // @ts-expect-error plain text doesn't work as a plural
    tp('docs.installation.title', 2),
    // @ts-expect-error the React-free function also checks the key
    translate(language, 'docs.missing.title'),
  ];
}

// the partials (en, es) only accept pt-BR keys and leaves of the right type
export const validPartial: PartialDemoTexts = { docs: { installation: { title: 'Installation' } } };

export const partialWithNewKey: PartialDemoTexts = {
  menu: {
    items: {
      dashboard: 'Dashboard',
      // @ts-expect-error key that doesn't exist in pt-BR
      extra: 'Extra',
    },
  },
};

export const partialWithWrongLeaf: PartialDemoTexts = {
  docs: {
    index: {
      // @ts-expect-error text where pt-BR has a group
      texts: 'text',
    },
  },
};

// key unions can't turn into `string` (which would accept any key)
type IsString<T> = string extends T ? true : false;
export const closedTextKey: IsString<TextKey> = false;
export const closedPluralKey: IsString<PluralKey> = false;
