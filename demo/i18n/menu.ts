/**
 * Demo menu with a translation key. `demo/nav.ts` and `demo/docs/nav.ts`
 * keep the pt-BR label (the visual test reads these files in Node) and the
 * `menu.*` key; `translateNav` swaps the label for the active language's.
 */
import type { NavItem, NavSection } from '../../src';
import type { Language } from '../../src/i18n/languages';
import { translate } from './translate';
import type { TextKey } from './types';

/** Only the keys of the `menu.*` group. */
export type MenuKey = Extract<TextKey, `menu.${string}`>;

export interface ItemNavDemo extends Omit<NavItem, 'children'> {
  /** Label key in the dictionary (`label` stays as the pt-BR text). */
  key: MenuKey;
  childList?: ItemNavDemo[];
}

export interface DemoNavSection extends Omit<NavSection, 'items'> {
  /** Section label key (only when it has a `label`). */
  key?: MenuKey;
  items: ItemNavDemo[];
}

function translateItem(item: ItemNavDemo, language: Language): NavItem {
  const { key, childList, ...rest } = item;
  return { ...rest, label: translate(language, key), ...(childList && { children: childList.map((f) => translateItem(f, language)) }) };
}

/** The menu in the language (`AppShell` derives the breadcrumb and the Ctrl K search from it). */
export function translateNav(nav: DemoNavSection[], language: Language): NavSection[] {
  return nav.map(({ key, items, ...rest }) => ({
    ...rest,
    ...(key && { label: translate(language, key) }),
    items: items.map((i) => translateItem(i, language)),
  }));
}

/**
 * Pairs of the file's pt-BR label × the dictionary's pt-BR text that don't match:
 * the two must be equal so the demo's Portuguese doesn't change.
 */
export function ptBRMismatches(nav: DemoNavSection[]): string[] {
  const errors: string[] = [];
  const check = (label: string | undefined, key: MenuKey | undefined) => {
    if (key && label !== translate('pt-BR', key)) errors.push(`${key}: "${label}" ≠ "${translate('pt-BR', key)}"`);
  };
  const walk = (items: ItemNavDemo[]) =>
    items.forEach((i) => {
      check(i.label, i.key);
      walk(i.childList ?? []);
    });
  nav.forEach((s) => {
    check(s.label, s.key);
    walk(s.items);
  });
  return errors;
}
