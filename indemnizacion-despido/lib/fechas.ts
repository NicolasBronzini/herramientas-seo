/** Utilidades de fechas en UTC (formato ISO yyyy-mm-dd). */
const DIA = 86_400_000;

export function parseISO(s: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  const f = new Date(Date.UTC(y, m - 1, d));
  if (f.getUTCFullYear() !== y || f.getUTCMonth() !== m - 1 || f.getUTCDate() !== d) return null;
  return f;
}

export function utc(y: number, m: number, d: number): Date {
  return new Date(Date.UTC(y, m - 1, d));
}

/** Cantidad de días entre dos fechas, contando ambos extremos. */
export function diasInclusive(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DIA) + 1;
}

export function addYears(d: Date, n: number): Date {
  const f = new Date(d.getTime());
  f.setUTCFullYear(f.getUTCFullYear() + n);
  return f;
}

export function addMonths(d: Date, n: number): Date {
  const f = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const max = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)).getUTCDate();
  f.setUTCDate(Math.min(d.getUTCDate(), max));
  return f;
}

/** Años cumplidos entre dos fechas. */
export function aniosCompletos(desde: Date, hasta: Date): number {
  let a = hasta.getUTCFullYear() - desde.getUTCFullYear();
  const cumple = addYears(desde, a);
  if (cumple.getTime() > hasta.getTime()) a -= 1;
  return Math.max(a, 0);
}

/** Meses completos entre dos fechas. */
export function mesesCompletos(desde: Date, hasta: Date): number {
  let m = (hasta.getUTCFullYear() - desde.getUTCFullYear()) * 12 + (hasta.getUTCMonth() - desde.getUTCMonth());
  if (hasta.getUTCDate() < desde.getUTCDate()) m -= 1;
  return Math.max(m, 0);
}

export function diasDelMes(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function fmtFecha(d: Date): string {
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export function hoyISO(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}
