/**
 * Bridge between pt-BR text (`dd/mm/yyyy`, `HH:mm`) and `Date`.
 * Validation is round-trip: `31/04/2026` becomes `null`, not May 1st.
 */

const p2 = (n: number) => String(n).padStart(2, '0');

/** `dd/mm/yyyy` → `Date`, or `null` if malformed or nonexistent in the calendar. */
export function parseBrDate(s: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((s ?? '').trim());
  if (!m) return null;
  const [d, month, a] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(a, month - 1, d);
  return dt.getFullYear() === a && dt.getMonth() === month - 1 && dt.getDate() === d ? dt : null;
}

export function formatBrDate(d: Date): string {
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** `HH:mm` → TODAY's `Date` at that time. */
export function parseBrTime(s: string): Date | null {
  const m = /^(\d{2}):(\d{2})$/.exec((s ?? '').trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  const d = new Date();
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return d;
}

export function formatBrTime(d: Date): string {
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

/** `dd/mm/yyyy[ HH:mm]` → `Date` (no time = 00:00). */
export function parseBrDateTime(s: string): Date | null {
  const [data, time] = (s ?? '').trim().split(/\s+/);
  const d = parseBrDate(data ?? '');
  if (!d) return null;
  if (time) {
    const h = parseBrTime(time);
    if (!h) return null;
    d.setHours(h.getHours(), h.getMinutes(), 0, 0);
  }
  return d;
}

export function formatBrDateTime(d: Date): string {
  return `${formatBrDate(d)} ${formatBrTime(d)}`;
}

/** ISO `yyyy-mm-dd` (`DateField` value) → `dd/mm/yyyy`. Empty if not ISO. */
export function isoToBrDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/** `dd/mm/yyyy` → ISO `yyyy-mm-dd` (for `DateField`). Empty if the date doesn't exist. */
export function brDateToIso(s: string): string {
  const d = parseBrDate(s);
  return d ? `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` : '';
}
