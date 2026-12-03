/**
 * Demo sample data (customers, products, tasks, transactions…): the
 * translation comes from the pt-BR text itself, in a table per language
 * (`en/conteudo.ts`, `es/conteudo.ts`). The data stays written in pt-BR,
 * with the usual types; the page translates at display time, with `useT()`'s
 * `tc`. Text that isn't in the table (a proper name, what the person
 * typed) comes out as is.
 */
import type { Language } from '../../src/i18n/languages';
import { enContent } from './en/content';
import { esContent } from './es/content';

const TABLES: Record<string, Record<string, string> | undefined> = { en: enContent, es: esContent };

/**
 * The sample text in the language. The type doesn't change (works for literals and
 * unions); what isn't text (number, React element) comes out as is.
 */
export function translateContent<T>(language: Language, text: T): T {
  if (typeof text !== 'string' || !text) return text;
  return (TABLES[language]?.[text] ?? text) as T;
}

/** pt-BR words that, left over after a partial translation, mean the result would be half pt-BR. */
const PT_LEFTOVER = /(^|[^\p{L}])(de|da|do|das|dos|em|no|na|nos|nas|para|pra|com|sem|por|pelo|pela|que|não|um|uma|os|as|ao|aos|à|às|e|ou|se|mais|seu|sua)(?=$|[^\p{L}])|[ãõçáéíóúâêôà]/iu;

const LOOSE_CACHE = new Map<string, RegExp | null>();
function keysPattern(language: Language): RegExp | null {
  if (!LOOSE_CACHE.has(language)) {
    const table = TABLES[language];
    const keys = table ? Object.keys(table).filter((k) => k.length > 2).sort((a, b) => b.length - a.length) : [];
    const escaped = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    LOOSE_CACHE.set(language, escaped.length ? new RegExp(`(?<![\\p{L}\\p{N}])(${escaped.join('|')})(?![\\p{L}\\p{N}])`, 'gu') : null);
  }
  return LOOSE_CACHE.get(language) ?? null;
}

/**
 * Like `translateContent`, and when the whole text isn't in the table, translates the known
 * pieces of a composed text ("Move Pedido 1042", "Remove Cliente: Mercado Bom Preço",
 * "Visita · 09:00"). The result is only used when no pt-BR word is left between the pieces,
 * so a sentence never comes out half translated.
 */
export function translateLoose(language: Language, text: string): string {
  if (!text || language === 'pt-BR') return text;
  const whole = translateContent(language, text);
  if (whole !== text) return whole;
  const pattern = keysPattern(language);
  if (!pattern) return text;
  const table = TABLES[language]!;
  let changed = false;
  const out = text.replace(pattern, (k: string) => {
    changed = true;
    return table[k] ?? k;
  });
  if (!changed) return text;
  const leftover = text.replace(pattern, ' ');
  // only short composed labels: a sentence that isn't whole in the table may be English already
  // ("General Data Protection Law" must not become "General Date…")
  if ((leftover.match(/\p{L}+/gu) ?? []).length > 5) return text;
  return PT_LEFTOVER.test(leftover.replace(/[A-ZÀ-Ý][\p{L}]*(\s+[A-ZÀ-Ý][\p{L}]*)*/gu, ' ')) ? text : out;
}

/**
 * A code block with its pt-BR sample texts in the language: whole JSX texts and quoted strings
 * found in the content table (pieces of short labels too, see translateLoose). Identifiers and
 * comments stay as they are.
 */
export function translateCode(language: Language, source: string): string {
  if (language === 'pt-BR') return source;
  const tr = (s: string) => translateLoose(language, s);
  // JSX text first: a sentence with "quotes" inside is translated whole
  return source
    .replace(/>(\s*)([^<>{}\n]+?)(\s*)</g, (whole, a: string, s: string, b: string) => {
      const out = tr(s);
      return out === s ? whole : `>${a}${out}${b}<`;
    })
    // `*`, not `+`: an empty string ('') must take its two quotes, or the next ones pair wrong
    .replace(/'((?:[^'\\\n]|\\.)*)'/g, (whole, s: string) => {
      const plain = s.replace(/\\'/g, "'");
      const out = plain ? tr(plain) : plain;
      return out === plain ? whole : `'${out.replace(/'/g, "\\'")}'`;
    })
    .replace(/"([^"\n]*)"/g, (whole, s: string) => {
      const out = s ? tr(s) : s;
      return out === s ? whole : `"${out.replace(/"/g, '&quot;')}"`;
    })
    // template strings: the fixed pieces between ${…} (`Escolheu: ${id}` → `Chose: ${id}`)
    .replace(/`([^`\n]*)`/g, (whole, body: string) => {
      const out = body.replace(/(^|\})([^$}]+?)(?=\$\{|$)/g, (piece, brace: string, text: string) => {
        const lead = text.match(/^\s*/)?.[0] ?? '';
        const trail = text.match(/[\s:·,.-]*$/)?.[0] ?? '';
        const core = text.slice(lead.length, text.length - trail.length);
        const next = core ? tr(core) : core;
        return next === core ? piece : `${brace}${lead}${next}${trail}`;
      });
      return out === body ? whole : `\`${out}\``;
    });
}
