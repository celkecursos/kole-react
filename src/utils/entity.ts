import { activeLanguage, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

/**
 * Entity vocabulary and screen titles: verb + noun
 * (`Cadastrar veículo`), without an article — never needs to know the gender.
 * When the rule doesn't fit (domain verb, deverbal noun), the
 * entity declares the WHOLE phrase of the mode.
 */

export type Mode = 'create' | 'edit' | 'view';

export interface Entity {
  /** Lowercase noun, as it goes in the sentence (`veículo`). */
  readonly name: string;
  /** Full sentences for the modes that break the rule (e.g. `Firmar contrato`). */
  readonly create?: string;
  readonly edit?: string;
  readonly view?: string;
}

/** Screen title: the mode's declared phrase or `Verb name` (the verb in `language`, default: the app's active language, `en` outside the provider). */
export function entityTitle(entidade: string | Entity, modo: Mode, idioma: Language = activeLanguage()): string {
  const e: Entity = typeof entidade === 'string' ? { name: entidade } : entidade;
  const declarada = e[modo]?.trim();
  return declarada || `${getMessages(idioma).entidade[modo]} ${e.name}`.trim();
}

/** Replaces `\ / : * ? " < > |` with `-` and collapses spaces — a safe name for "Save as PDF". */
export function fileName(texto: string): string {
  return (texto ?? '')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}
