import { useT } from '../../../i18n/useT';

export type Navigate = (route: string) => void;

/** Texts of the exams dictionary (pages.examsApp.texts.*), dates and numbers in the language. */
export function useX() {
  const { t, tp, language } = useT();
  const x = (k: string, v?: Record<string, string | number>) => t(`pages.examsApp.texts.${k}` as never, v as never);
  const xp = (k: string, n: number, v?: Record<string, string | number>) => tp(`pages.examsApp.texts.${k}` as never, n, v as never);
  const date = (iso: string) => new Intl.DateTimeFormat(language, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso.length > 10 ? iso : `${iso}T12:00`));
  const dateTime = (iso: string) => new Intl.DateTimeFormat(language, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const short = (iso: string) => new Intl.DateTimeFormat(language, { day: '2-digit', month: '2-digit' }).format(new Date(`${iso}T12:00`));
  const number = (n: number, digits = 0) => new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  return { x, xp, date, dateTime, short, number, language };
}
