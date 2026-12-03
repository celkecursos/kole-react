import { activeLanguage, interpolate, type Language } from '../i18n/languages';
import { getMessages } from '../i18n/messages';

/** Password policy: the app declares only what changes over `DEFAULT_PASSWORD_POLICY`. */
export interface PasswordPolicy {
  min: number;
  requireLowercase?: boolean;
  requireUppercase?: boolean;
  requireDigit?: boolean;
  requireSymbol?: boolean;
  /** Longest accepted password (none by default). */
  max?: number;
  /**
   * The symbols the server accepts (e.g. "#%+:$@&"). With them, `requireSymbol` asks for one of these, and
   * anything other than unaccented letters, digits and these symbols is refused ("Latin alphabet only").
   */
  symbols?: string;
}

/** One line of the requirements list under the field. */
export interface PasswordRequirement {
  key: 'length' | 'lowercase' | 'uppercase' | 'digit' | 'symbol' | 'latin';
  met: boolean;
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

const escapeClass = (symbols: string) => symbols.replace(/[\\\]\[^-]/g, '\\$&');
const hasSymbol = (p: string, policy: PasswordPolicy) =>
  policy.symbols ? new RegExp(`[${escapeClass(policy.symbols)}]`).test(p) : CLASSES.symbol.test(p);
const onlyAllowed = (p: string, policy: PasswordPolicy) =>
  !policy.symbols || new RegExp(`^[A-Za-z0-9${escapeClass(policy.symbols)}]*$`).test(p);

/** What the requirements list shows, in order, and whether `password` already meets each one. */
export function passwordRequirements(password: string, policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY): PasswordRequirement[] {
  const list: PasswordRequirement[] = [
    { key: 'length', met: password.length >= policy.min && (!policy.max || password.length <= policy.max) },
  ];
  if (policy.requireLowercase) list.push({ key: 'lowercase', met: CLASSES.lowercase.test(password) });
  if (policy.requireUppercase) list.push({ key: 'uppercase', met: CLASSES.uppercase.test(password) });
  if (policy.requireDigit) list.push({ key: 'digit', met: CLASSES.digit.test(password) });
  if (policy.requireSymbol) list.push({ key: 'symbol', met: hasSymbol(password, policy) && onlyAllowed(password, policy) });
  if (policy.symbols) list.push({ key: 'latin', met: password.length > 0 && onlyAllowed(password, policy) });
  return list;
}

/** First broken rule (length → lowercase → uppercase → digit → symbol → allowed characters), or `''`. */
export function validatePassword(password: string, policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY, language: Language = activeLanguage()): string {
  if (!password) return '';
  const t = getMessages(language).password;
  if (password.length < policy.min) return interpolate(t.minLength, { n: policy.min });
  if (policy.max && password.length > policy.max) return interpolate(t.maxLength, { n: policy.max });
  if (policy.requireLowercase && !CLASSES.lowercase.test(password)) return t.lowercase;
  if (policy.requireUppercase && !CLASSES.uppercase.test(password)) return t.uppercase;
  if (policy.requireDigit && !CLASSES.digit.test(password)) return t.digit;
  if (policy.requireSymbol && !hasSymbol(password, policy)) return policy.symbols ? interpolate(t.symbolOf, { symbols: policy.symbols }) : t.symbol;
  if (!onlyAllowed(password, policy)) return interpolate(t.latin, { symbols: policy.symbols ?? '' });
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
