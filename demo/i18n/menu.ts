/**
 * Menu da demo com chave de tradução. `demo/nav.ts` e `demo/docs/nav.ts`
 * guardam o rótulo pt-BR (o teste visual lê esses arquivos no Node) e a chave
 * `menu.*`; `traduzirNav` troca o rótulo pelo do idioma ativo.
 */
import type { NavItem, NavSection } from '../../src';
import type { Language } from '../../src/i18n/languages';
import { traduzir } from './traduzir';
import type { ChaveTexto } from './tipos';

/** Só as chaves do grupo `menu.*`. */
export type ChaveMenu = Extract<ChaveTexto, `menu.${string}`>;

export interface ItemNavDemo extends Omit<NavItem, 'children'> {
  /** Chave do rótulo no dicionário (o `rotulo` fica como o texto em pt-BR). */
  chave: ChaveMenu;
  filhos?: ItemNavDemo[];
}

export interface SecaoNavDemo extends Omit<NavSection, 'items'> {
  /** Chave do rótulo da seção (só quando ela tem `rotulo`). */
  chave?: ChaveMenu;
  items: ItemNavDemo[];
}

function traduzirItem(item: ItemNavDemo, idioma: Language): NavItem {
  const { chave, filhos, ...resto } = item;
  return { ...resto, label: traduzir(idioma, chave), ...(filhos && { children: filhos.map((f) => traduzirItem(f, idioma)) }) };
}

/** O menu no idioma (a `Estrutura` deriva dele a trilha e a busca Ctrl K). */
export function traduzirNav(nav: SecaoNavDemo[], idioma: Language): NavSection[] {
  return nav.map(({ chave, items: itens, ...resto }) => ({
    ...resto,
    ...(chave && { label: traduzir(idioma, chave) }),
    items: itens.map((i) => traduzirItem(i, idioma)),
  }));
}

/**
 * Pares rótulo pt-BR do arquivo × texto pt-BR do dicionário que não batem:
 * os dois têm que ser iguais para o português da demo não mudar.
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
