import { describe, expect, it } from "vitest";
import { calcularSAC, calcularVacaciones, diasPorAntiguedad } from "./aguinaldo";
import { parseISO } from "./fechas";

describe("calcularSAC", () => {
  it("semestre completo es la mitad del mejor sueldo", () => {
    const r = calcularSAC({ mejorSueldo: 600000, anio: 2026, semestre: 2, descuentoPct: 17 });
    expect(r.ok && r.bruto).toBe(300000);
    expect(r.ok && r.descuentos).toBe(51000);
    expect(r.ok && r.neto).toBe(249000);
    expect(r.ok && r.proporcional).toBe(false);
  });

  it("proporcional al ingresar durante el semestre (2° semestre, desde el 1/10)", () => {
    const r = calcularSAC({ mejorSueldo: 600000, anio: 2026, semestre: 2, ingreso: "2026-10-01", descuentoPct: 0 });
    // 92 días de 184 = la mitad
    expect(r.ok && r.bruto).toBe(150000);
    expect(r.ok && r.proporcional).toBe(true);
  });

  it("usa la cantidad real de días del 1° semestre (año no bisiesto: 181)", () => {
    const r = calcularSAC({ mejorSueldo: 181000, anio: 2026, semestre: 1, ingreso: "2026-06-01", descuentoPct: 0 });
    // 30 días de 181: 90500 × 30 / 181 = 15000
    expect(r.ok && r.bruto).toBe(15000);
  });

  it("ingreso anterior al semestre paga completo", () => {
    const r = calcularSAC({ mejorSueldo: 400000, anio: 2026, semestre: 1, ingreso: "2020-01-15", descuentoPct: 0 });
    expect(r.ok && r.bruto).toBe(200000);
    expect(r.ok && r.proporcional).toBe(false);
  });

  it("rechaza un ingreso posterior al semestre", () => {
    const r = calcularSAC({ mejorSueldo: 400000, anio: 2026, semestre: 1, ingreso: "2026-08-01", descuentoPct: 0 });
    expect(r.ok).toBe(false);
  });

  it("rechaza datos inválidos", () => {
    expect(calcularSAC({ mejorSueldo: 0, anio: 2026, semestre: 1, descuentoPct: 0 }).ok).toBe(false);
    expect(calcularSAC({ mejorSueldo: 1, anio: 2026, semestre: 1, descuentoPct: 120 }).ok).toBe(false);
  });
});

describe("vacaciones", () => {
  it("14 días hasta 5 años de antigüedad", () => {
    expect(diasPorAntiguedad(parseISO("2022-01-10")!, 2026).dias).toBe(14);
  });

  it("exactamente 5 años al 31/12 sigue siendo 14 días", () => {
    expect(diasPorAntiguedad(parseISO("2021-12-31")!, 2026).dias).toBe(14);
  });

  it("más de 5 años: 21 días", () => {
    expect(diasPorAntiguedad(parseISO("2021-12-30")!, 2026).dias).toBe(21);
  });

  it("28 y 35 días en los tramos largos", () => {
    expect(diasPorAntiguedad(parseISO("2012-01-01")!, 2026).dias).toBe(28);
    expect(diasPorAntiguedad(parseISO("2000-01-01")!, 2026).dias).toBe(35);
  });

  it("calcula el valor con sueldo ÷ 25", () => {
    const r = calcularVacaciones({ ingreso: "2020-03-10", anio: 2026, sueldo: 500000 });
    expect(r.ok && r.diasCorresponden).toBe(21);
    expect(r.ok && r.valor).toBe(420000);
  });

  it("proporcional si trabajó menos de la mitad del año", () => {
    const r = calcularVacaciones({ ingreso: "2026-10-01", anio: 2026, sueldo: 500000 });
    // 92 días trabajados → 4 días
    expect(r.ok && r.proporcional).toBe(true);
    expect(r.ok && r.diasCorresponden).toBe(4);
    expect(r.ok && r.valor).toBe(80000);
  });

  it("si trabajó más de la mitad del año paga los días completos", () => {
    const r = calcularVacaciones({ ingreso: "2026-03-01", anio: 2026, sueldo: 250000 });
    expect(r.ok && r.proporcional).toBe(false);
    expect(r.ok && r.diasCorresponden).toBe(14);
  });

  it("rechaza fechas inválidas", () => {
    expect(calcularVacaciones({ ingreso: "no-fecha", anio: 2026, sueldo: 1 }).ok).toBe(false);
    expect(calcularVacaciones({ ingreso: "2027-01-01", anio: 2026, sueldo: 1 }).ok).toBe(false);
  });
});
