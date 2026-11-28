/**
 * Demo menu with a translation key. `demo/nav.ts` and `demo/docs/nav.ts`
 * keep the pt-BR label (the visual test reads these files in Node) and the
 * `menu.*` key; `traduzirNav` swaps the label for the active language's.
 */
import type { NavItem, NavSection } from '../../src';
import type { Language } from '../../src/i18n/languages';
import { traduzir } from './traduzir';
import type { ChaveTexto } from './tipos';

/** Only the keys of the `menu.*` group. */
export type ChaveMenu = Extract<ChaveTexto, `menu.${string}`>;

export interface ItemNavDemo extends Omit<NavItem, 'children'> {
  /** Label key in the dictionary (`label` stays as the pt-BR text). */
  chave: ChaveMenu;
  filhos?: ItemNavDemo[];
}

export interface SecaoNavDemo extends Omit<NavSection, 'items'> {
  /** Section label key (only when it has a `label`). */
  chave?: ChaveMenu;
  items: ItemNavDemo[];
}

function traduzirItem(item: ItemNavDemo, idioma: Language): NavItem {
  const { chave, filhos, ...resto } = item;
  return { ...resto, label: traduzir(idioma, chave), ...(filhos && { children: filhos.map((f) => traduzirItem(f, idioma)) }) };
}

/** The menu in the language (`AppShell` derives the breadcrumb and the Ctrl K search from it). */
export function traduzirNav(nav: SecaoNavDemo[], idioma: Language): NavSection[] {
  return nav.map(({ chave, items: itens, ...resto }) => ({
    ...resto,
    ...(chave && { label: traduzir(idioma, chave) }),
    items: itens.map((i) => traduzirItem(i, idioma)),
  }));
}

/**
 * Pairs of the file's pt-BR label × the dictionary's pt-BR text that don't match:
 * the two must be equal so the demo's Portuguese doesn't change.
 */
export function divergenciasPtBR(nav: SecaoNavDemo[]): string[] {
  const erros: string[] = [];
  const conferir = (rotulo: string | undefined, chave: ChaveMenu | undefined) => {
    if (chave && rotulo !== traduzir('pt-BR', chave)) erros.push(`${chave}: "${rotulo}" ≠ "${traduzir('pt-BR', chave)}"`);
  };
  const percorrer = (itens: ItemNavDemo[]) =>
    itens.forEach((i) => {
      conferir(i.label, i.chave);
      percorrer(i.filhos ?? []);
    });
  nav.forEach((s) => {
    conferir(s.label, s.chave);
    percorrer(s.items);
  });
  return erros;
}
