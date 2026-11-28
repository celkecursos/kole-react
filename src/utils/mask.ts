/**
 * Simple typing mask, without dependencies.
 *
 * Pattern wildcards: `0` digit · `A` letter · `S` letter or digit · `*` anything.
 * Any other character is a literal and goes in by itself.
 * Several patterns (array) = the first one that fits the typed text wins
 * (e.g. landline × mobile phone).
 */
export type Mask = string | string[];

const CORINGAS: Record<string, RegExp> = {
  '0': /\d/,
  A: /[a-zA-Z]/,
  S: /[a-zA-Z0-9]/,
  '*': /./,
};

function capacidade(padrao: string): number {
  return [...padrao].filter((c) => c in CORINGAS).length;
}

/** Removes the mask's literals, leaving only what the user typed. */
export function unmask(valor: string): string {
  return valor.replace(/[^a-zA-Z0-9]/g, '');
}

export function applyMask(valor: string, mascara: Mask): string {
  const padroes = (Array.isArray(mascara) ? mascara : [mascara])
    .slice()
    .sort((a, b) => capacidade(a) - capacidade(b));
  const cru = unmask(valor);
  const padrao = padroes.find((p) => capacidade(p) >= cru.length) ?? padroes[padroes.length - 1];

  let saida = '';
  let i = 0;
  for (const c of padrao) {
    if (i >= cru.length) break;
    const coringa = CORINGAS[c];
    if (coringa) {
      // discards what doesn't match the wildcard until it finds a valid character
      while (i < cru.length && !coringa.test(cru[i])) i++;
      if (i >= cru.length) break;
      saida += cru[i++];
    } else {
      saida += c;
    }
  }
  return saida;
}

export const MASKS = {
  cpf: '000.000.000-00',
  cnpj: '00.000.000/0000-00',
  cep: '00000-000',
  phone: ['(00) 0000-0000', '(00) 00000-0000'],
  licensePlate: 'AAA0S00',
} as const;
