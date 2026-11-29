/**
 * Simple typing mask, without dependencies.
 *
 * Pattern wildcards: `0` digit · `A` letter · `S` letter or digit · `*` anything.
 * Any other character is a literal and goes in by itself.
 * Several patterns (array) = the first one that fits the typed text wins
 * (e.g. landline × mobile phone).
 */
export type Mask = string | string[];

const WILDCARDS: Record<string, RegExp> = {
  '0': /\d/,
  A: /[a-zA-Z]/,
  S: /[a-zA-Z0-9]/,
  '*': /./,
};

function capacity(fallback: string): number {
  return [...fallback].filter((c) => c in WILDCARDS).length;
}

/** Removes the mask's literals, leaving only what the user typed. */
export function unmask(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, '');
}

export function applyMask(value: string, mask: Mask): string {
  const defaults = (Array.isArray(mask) ? mask : [mask])
    .slice()
    .sort((a, b) => capacity(a) - capacity(b));
  const raw = unmask(value);
  const fallback = defaults.find((p) => capacity(p) >= raw.length) ?? defaults[defaults.length - 1];

  let result = '';
  let i = 0;
  for (const c of fallback) {
    if (i >= raw.length) break;
    const wildcard = WILDCARDS[c];
    if (wildcard) {
      // discards what doesn't match the wildcard until it finds a valid character
      while (i < raw.length && !wildcard.test(raw[i])) i++;
      if (i >= raw.length) break;
      result += raw[i++];
    } else {
      result += c;
    }
  }
  return result;
}

export const MASKS = {
  cpf: '000.000.000-00',
  cnpj: '00.000.000/0000-00',
  cep: '00000-000',
  phone: ['(00) 0000-0000', '(00) 00000-0000'],
  licensePlate: 'AAA0S00',
} as const;
