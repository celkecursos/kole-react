/**
 * Type test of the demo texts: runs in `npm run typecheck` (tsc), not in the
 * browser; nothing imports this file.
 *
 * Each `@ts-expect-error` asserts that the line below does NOT compile. If it ever
 * starts compiling (the type got loose), tsc itself flags the unused
 * directive and the typecheck fails.
 */
import type { Language } from '../../src/i18n/languages';
import { traduzir, traduzirPlural } from './traduzir';
import type { ChavePlural, ChaveTexto, TextosDemoParciais } from './tipos';
import type { TradutorDemo } from './useT';

export function testeChaves(idioma: Language, { t, tp }: TradutorDemo): string[] {
  return [
    // keys that exist in pt-BR, in each group of the convention
    t('menu.itens.painel'),
    t('menu.secoes.paginas'),
    t('paginas.painel.titulo'),
    t('docs.instalacao.titulo'),
    t('docs.instalacao.secoes.instalar', { versao: '0.5' }),
    tp('docs.indice.textos.resumo', 3),
    traduzir(idioma, 'docs.indice.titulo'),
    traduzirPlural(idioma, 'docs.indice.textos.resumo', 1),

    // @ts-expect-error key used in code and missing from pt-BR
    t('menu.itens.naoExiste'),
    // @ts-expect-error screen not in the dictionary
    t('paginas.telaInexistente.titulo'),
    // @ts-expect-error incomplete path: points to a group, not to a text
    t('docs.instalacao.secoes'),
    // @ts-expect-error a plural doesn't work as plain text
    t('docs.indice.textos.resumo'),
    // @ts-expect-error plain text doesn't work as a plural
    tp('docs.instalacao.titulo', 2),
    // @ts-expect-error the React-free function also checks the key
    traduzir(idioma, 'docs.naoExiste.titulo'),
  ];
}

// the partials (en, es) only accept pt-BR keys and leaves of the right type
export const parcialValido: TextosDemoParciais = { docs: { instalacao: { titulo: 'Installation' } } };

export const parcialComChaveNova: TextosDemoParciais = {
  menu: {
    itens: {
      painel: 'Dashboard',
      // @ts-expect-error key that doesn't exist in pt-BR
      extra: 'Extra',
    },
  },
};

export const parcialComFolhaErrada: TextosDemoParciais = {
  docs: {
    indice: {
      // @ts-expect-error text where pt-BR has a group
      textos: 'texto',
    },
  },
};

// key unions can't turn into `string` (which would accept any key)
type EhString<T> = string extends T ? true : false;
export const chaveTextoFechada: EhString<ChaveTexto> = false;
export const chavePluralFechada: EhString<ChavePlural> = false;
