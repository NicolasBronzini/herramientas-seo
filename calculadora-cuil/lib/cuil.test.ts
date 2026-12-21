import { describe, expect, it } from "vitest";
import { calcularCuil, validarCuil } from "./cuil";

describe("calcularCuil", () => {
  it("calcula un CUIL masculino conocido", () => {
    const r = calcularCuil("12345678", "M");
    expect(r.ok && r.cuil).toBe("20123456786");
    expect(r.ok && r.formateado).toBe("20-12345678-6");
  });

  it("calcula un CUIL femenino con resto 0", () => {
    const r = calcularCuil("12345678", "F");
    expect(r.ok && r.cuil).toBe("27123456780");
  });

  it("completa con ceros a la izquierda un DNI corto", () => {
    const r = calcularCuil("1234567", "M");
    expect(r.ok && r.cuil.slice(2, 10)).toBe("01234567");
  });

  it("rechaza entradas vacías o demasiado largas", () => {
    expect(calcularCuil("", "M").ok).toBe(false);
    expect(calcularCuil("123456789", "M").ok).toBe(false);
  });

  it("usa el prefijo 23 cuando el resto es 1 y el resultado valida", () => {
    let encontrado = false;
    for (let dni = 10000000; dni < 10000400 && !encontrado; dni++) {
      const hombre = calcularCuil(String(dni), "M");
      if (hombre.ok && hombre.cuil.startsWith("23")) {
        encontrado = true;
        expect(hombre.cuil.endsWith("9")).toBe(true);
        const v = validarCuil(hombre.cuil);
        expect(v.ok && v.valido).toBe(true);
      }
    }
    expect(encontrado).toBe(true);
  });

  it("usa el prefijo 23 y dígito 4 para mujeres con resto 1", () => {
    let encontrado = false;
    for (let dni = 10000000; dni < 10000400 && !encontrado; dni++) {
      const mujer = calcularCuil(String(dni), "F");
      if (mujer.ok && mujer.cuil.startsWith("23")) {
        encontrado = true;
        expect(mujer.cuil.endsWith("4")).toBe(true);
        const v = validarCuil(mujer.cuil);
        expect(v.ok && v.valido).toBe(true);
      }
    }
    expect(encontrado).toBe(true);
  });

  it("todos los resultados calculados validan correctamente", () => {
    for (let dni = 20000000; dni < 20000300; dni++) {
      for (const p of ["M", "F"] as const) {
        const r = calcularCuil(String(dni), p);
        expect(r.ok).toBe(true);
        if (r.ok) {
          const v = validarCuil(r.cuil);
          expect(v.ok && v.valido).toBe(true);
        }
      }
    }
  });

  it("calcula un CUIT de sociedad válido", () => {
    const r = calcularCuil("50000000", "S", "30");
    expect(r.ok).toBe(true);
    if (r.ok) {
      const v = validarCuil(r.cuil);
      expect(v.ok && v.valido).toBe(true);
    }
  });
});

describe("validarCuil", () => {
  it("acepta un CUIL correcto con guiones", () => {
    const v = validarCuil("20-12345678-6");
    expect(v.ok && v.valido).toBe(true);
  });

  it("rechaza un dígito verificador incorrecto e informa el esperado", () => {
    const v = validarCuil("20-12345678-5");
    expect(v.ok && v.valido).toBe(false);
    expect(v.ok && v.esperado).toBe(6);
  });

  it("rechaza largos incorrectos", () => {
    expect(validarCuil("2012345678").ok).toBe(false);
  });

  it("rechaza prefijos poco habituales", () => {
    const v = validarCuil("99-12345678-1");
    expect(v.ok && v.valido).toBe(false);
  });
});
