/** JWT utilities (only reads the payload — does NOT verify the signature). */

/** Decodes the payload (Base64Url, accepts accents); `null` if malformed. */
export function decodeJwt<T = Record<string, unknown>>(token: string): T | null {
  const partes = (token ?? '').split('.');
  if (partes.length !== 3) return null;
  try {
    const b64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64.padEnd(b64.length + ((4 - (b64.length % 4)) % 4), '='));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

/** Expiration date (`exp`), or `null`. */
export function jwtExpiration(token: string): Date | null {
  const exp = decodeJwt<{ exp?: number }>(token)?.exp;
  return typeof exp === 'number' ? new Date(exp * 1000) : null;
}

/** `true` if invalid or if it expires in less than `margemSegundos` (proactive renewal). */
export function isJwtExpired(token: string, margemSegundos = 0): boolean {
  const exp = jwtExpiration(token);
  if (!exp) return true;
  return exp.getTime() - Date.now() < margemSegundos * 1000;
}

/** Caps the renewal margin at half the token's lifetime. */
export function jwtRefreshMargin(token: string, margemSegundos: number): number {
  const p = decodeJwt<{ exp?: number; iat?: number }>(token);
  if (!p || typeof p.exp !== 'number' || typeof p.iat !== 'number' || p.exp <= p.iat) return margemSegundos;
  return Math.min(margemSegundos, (p.exp - p.iat) / 2);
}

/** Environment convention: `'#'` marks an unconfigured API. */
export function isApiDefined(url: string | null | undefined): url is string {
  return !!url && url !== '#';
}
