/**
 * Today's date as a local `YYYY-MM-DD` string. Deliberately uses local
 * getters (never `toISOString().split('T')[0]`), which shifts to the
 * following UTC day in the evening for any timezone behind UTC.
 */
export function todayISODate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** The date `days` before a `YYYY-MM-DD` one, in the same format. */
export function isoDaysBefore(fecha: string, days: number): string {
  const date = new Date(`${fecha}T12:00:00`);
  date.setDate(date.getDate() - days);
  return todayISODate(date);
}

/**
 * Reads a stored date. One without a time is that day here: `new Date` alone
 * takes it as midnight in UTC, which is still the day before in Colombia.
 */
export const parseFecha = (fecha: string): Date =>
  new Date(/^\d{4}-\d{2}-\d{2}$/.test(fecha) ? `${fecha}T00:00:00` : fecha);
