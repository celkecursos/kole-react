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
  lowercase: /[a-z]/,
  uppercase: /[A-Z]/,
  digit: /\d/,
  symbol: /[^a-zA-Z0-9]/,
};

/** First broken rule (length → lowercase → uppercase → digit → symbol), or `''`. */
export function validatePassword(password: string, policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY, language: Language = activeLanguage()): string {
  if (!password) return '';
  const t = getMessages(language).password;
  if (password.length < policy.min) return interpolate(t.minLength, { n: policy.min });
  if (policy.requireLowercase && !CLASSES.lowercase.test(password)) return t.lowercase;
  if (policy.requireUppercase && !CLASSES.uppercase.test(password)) return t.uppercase;
  if (policy.requireDigit && !CLASSES.digit.test(password)) return t.digit;
  if (policy.requireSymbol && !CLASSES.symbol.test(password)) return t.symbol;
  return '';
}

/** Cheap heuristic: +1 per character class, +1 with a length of `min + 4`. */
export function passwordStrength(password: string, policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY): PasswordStrength {
  if (!password) return { score: 0, level: 'empty' };
  if (password.length < policy.min) return { score: 1, level: 'weak' };
  let score = Object.values(CLASSES).filter((re) => re.test(password)).length;
  if (password.length >= policy.min + 4) score++;
  score = Math.max(1, Math.min(4, score));
  return { score, level: score >= 3 ? 'strong' : score === 2 ? 'medium' : 'weak' };
}

export function passwordsMatch(a: string, b: string): boolean {
  return a === b;
}
