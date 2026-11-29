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
export function entityTitle(entity: string | Entity, mode: Mode, language: Language = activeLanguage()): string {
  const e: Entity = typeof entity === 'string' ? { name: entity } : entity;
  const declared = e[mode]?.trim();
  return declared || `${getMessages(language).entity[mode]} ${e.name}`.trim();
}

/** Replaces `\ / : * ? " < > |` with `-` and collapses spaces — a safe name for "Save as PDF". */
export function fileName(text: string): string {
  return (text ?? '')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}
