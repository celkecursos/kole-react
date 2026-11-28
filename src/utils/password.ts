import { activeLanguage, interpolate, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

/** Password policy: the app declares only what changes over `DEFAULT_PASSWORD_POLICY`. */
export interface PasswordPolicy {
  min: number;
  requireLowercase?: boolean;
  requireUppercase?: boolean;
  requireDigit?: boolean;
  requireSymbol?: boolean;
}

export type PasswordStrengthLevel = 'empty' | 'weak' | 'medium' | 'strong';

export interface PasswordStrength {
  /** 0 (empty) to 4. Below the minimum it's held at 1. */
  score: number;
  level: PasswordStrengthLevel;
}

/** Library default: length only. */
export const DEFAULT_PASSWORD_POLICY: PasswordPolicy = { min: 8 };

const CLASSES = {
  minuscula: /[a-z]/,
  maiuscula: /[A-Z]/,
  digito: /\d/,
  simbolo: /[^a-zA-Z0-9]/,
};

/** First broken rule (length → lowercase → uppercase → digit → symbol), or `''`. */
export function validatePassword(senha: string, politica: PasswordPolicy = DEFAULT_PASSWORD_POLICY, idioma: Language = activeLanguage()): string {
  if (!senha) return '';
  const t = getMessages(idioma).senha;
  if (senha.length < politica.min) return interpolate(t.minimo, { n: politica.min });
  if (politica.requireLowercase && !CLASSES.minuscula.test(senha)) return t.minuscula;
  if (politica.requireUppercase && !CLASSES.maiuscula.test(senha)) return t.maiuscula;
  if (politica.requireDigit && !CLASSES.digito.test(senha)) return t.digito;
  if (politica.requireSymbol && !CLASSES.simbolo.test(senha)) return t.simbolo;
  return '';
}

/** Cheap heuristic: +1 per character class, +1 with a length of `min + 4`. */
export function passwordStrength(senha: string, politica: PasswordPolicy = DEFAULT_PASSWORD_POLICY): PasswordStrength {
  if (!senha) return { score: 0, level: 'empty' };
  if (senha.length < politica.min) return { score: 1, level: 'weak' };
  let score = Object.values(CLASSES).filter((re) => re.test(senha)).length;
  if (senha.length >= politica.min + 4) score++;
  score = Math.max(1, Math.min(4, score));
  return { score, level: score >= 3 ? 'strong' : score === 2 ? 'medium' : 'weak' };
}

export function passwordsMatch(a: string, b: string): boolean {
  return a === b;
}
