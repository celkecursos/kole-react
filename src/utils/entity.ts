import { activeLanguage, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

/**
 * Vocabulário de entidade e títulos de tela: verbo no infinitivo + substantivo
 * (`Cadastrar veículo`), sem artigo — nunca precisa saber o gênero.
 * Quando a regra não serve (verbo do domínio, substantivo deverbal), a
 * entidade declara a frase INTEIRA do modo.
 */

export type Mode = 'create' | 'edit' | 'view';

export interface Entity {
  /** Substantivo em minúsculas, como entra na frase (`veículo`). */
  readonly name: string;
  /** Frases completas para os modos que fogem da regra (ex.: `Firmar contrato`). */
  readonly create?: string;
  readonly edit?: string;
  readonly view?: string;
}

/** Título da tela: a frase declarada do modo ou `Verbo name` (o verbo no `language`, padrão: o idioma ativo do app, `en` fora do provedor). */
export function entityTitle(entidade: string | Entity, modo: Mode, idioma: Language = activeLanguage()): string {
  const e: Entity = typeof entidade === 'string' ? { name: entidade } : entidade;
  const declarada = e[modo]?.trim();
  return declarada || `${getMessages(idioma).entidade[modo]} ${e.name}`.trim();
}

/** Troca `\ / : * ? " < > |` por `-` e junta espaços — nome seguro para "Salvar como PDF". */
export function fileName(texto: string): string {
  return (texto ?? '')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}
