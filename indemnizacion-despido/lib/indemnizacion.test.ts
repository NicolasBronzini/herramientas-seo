import { describe, expect, it } from "vitest";
import { aniosIndemnizables, calcularIndemnizacion, type EntradaIndemnizacion } from "./indemnizacion";
import { parseISO } from "./fechas";

const base: EntradaIndemnizacion = {
  ingreso: "2020-03-01",
  egreso: "2026-06-15",
  mejorSueldo: 1_000_000,
  preavisoOtorgado: false,
  vacacionesGozadas: 0,
  incluirDiasDelMes: true,
};

function rubro(r: ReturnType<typeof calcularIndemnizacion>, id: string) {
  if (!r.ok) throw new Error("no ok");
  return r.rubros.find((x) => x.id === id);
}

describe("años a indemnizar", () => {
  it("fracción exactamente de 3 meses no suma un año", () => {
    const r = aniosIndemnizables(parseISO("2023-01-01")!, parseISO("2024-04-01")!);
    expect(r.anios).toBe(1);
  });

  it("fracción mayor a 3 meses suma un año", () => {
    const r = aniosIndemnizables(parseISO("2023-01-01")!, parseISO("2024-04-02")!);
    expect(r.anios).toBe(2);
  });

  it("menos de 3 meses de antigüedad no suma años", () => {
    expect(aniosIndemnizables(parseISO("2026-01-01")!, parseISO("2026-02-20")!).anios).toBe(0);
  });
});

describe("calcularIndemnizacion", () => {
  it("calcula los rubros principales de un caso típico", () => {
    const r = calcularIndemnizacion(base);
    expect(r.ok).toBe(true);
    // 6 años cumplidos + fracción de 3,5 meses = 7 años
    expect(rubro(r, "antiguedad")?.monto).toBe(7_000_000);
    // más de 5 años: 2 sueldos
    expect(rubro(r, "preaviso")?.monto).toBe(2_000_000);
    // 15 días restantes de junio
    expect(rubro(r, "integracion")?.monto).toBe(500_000);
    expect(rubro(r, "sac-preaviso")?.monto).toBe(208_333.33);
    expect(rubro(r, "dias-mes")?.monto).toBe(500_000);
  });

  it("el total es la suma de los rubros", () => {
    const r = calcularIndemnizacion(base);
    if (!r.ok) throw new Error("no ok");
    const suma = Math.round(r.rubros.reduce((a, x) => a + x.monto, 0) * 100) / 100;
    expect(r.total).toBe(suma);
  });

  it("aplica el tope cuando el sueldo lo supera", () => {
    const r = calcularIndemnizacion({ ...base, tope: 800_000 });
    expect(rubro(r, "antiguedad")?.monto).toBe(5_600_000);
  });

  it("no aplica el tope si el sueldo es menor", () => {
    const r = calcularIndemnizacion({ ...base, tope: 2_000_000 });
    expect(rubro(r, "antiguedad")?.monto).toBe(7_000_000);
  });

  it("con preaviso otorgado no hay preaviso ni integración", () => {
    const r = calcularIndemnizacion({ ...base, preavisoOtorgado: true });
    expect(rubro(r, "preaviso")).toBeUndefined();
    expect(rubro(r, "integracion")).toBeUndefined();
    expect(rubro(r, "sac-preaviso")).toBeUndefined();
  });

  it("despido el último día del mes no integra el mes", () => {
    const r = calcularIndemnizacion({ ...base, egreso: "2026-06-30" });
    expect(rubro(r, "integracion")).toBeUndefined();
  });

  it("hasta 5 años corresponde un mes de preaviso", () => {
    const r = calcularIndemnizacion({ ...base, ingreso: "2023-01-10", egreso: "2026-06-30" });
    expect(rubro(r, "preaviso")?.monto).toBe(1_000_000);
  });

  it("menos de 3 meses: preaviso de 15 días y sin indemnización por antigüedad", () => {
    const r = calcularIndemnizacion({ ...base, ingreso: "2026-05-01", egreso: "2026-06-10" });
    expect(rubro(r, "antiguedad")?.monto).toBe(0);
    expect(rubro(r, "preaviso")?.monto).toBe(500_000);
  });

  it("descuenta las vacaciones ya gozadas", () => {
    const sin = calcularIndemnizacion(base);
    const con = calcularIndemnizacion({ ...base, vacacionesGozadas: 5 });
    expect((rubro(con, "vacaciones")?.monto ?? 0) < (rubro(sin, "vacaciones")?.monto ?? 0)).toBe(true);
  });

  it("las vacaciones gozadas no generan montos negativos", () => {
    const r = calcularIndemnizacion({ ...base, vacacionesGozadas: 100 });
    expect(rubro(r, "vacaciones")?.monto).toBe(0);
  });

  it("valida las fechas y los montos", () => {
    expect(calcularIndemnizacion({ ...base, egreso: "2019-01-01" }).ok).toBe(false);
    expect(calcularIndemnizacion({ ...base, ingreso: "" }).ok).toBe(false);
    expect(calcularIndemnizacion({ ...base, mejorSueldo: 0 }).ok).toBe(false);
  });
});
