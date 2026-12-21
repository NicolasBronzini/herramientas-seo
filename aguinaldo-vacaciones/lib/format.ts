const moneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 });
const numero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

export function ars(n: number): string {
  return moneda.format(n);
}

export function num(n: number): string {
  return numero.format(n);
}

export function redondear(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
