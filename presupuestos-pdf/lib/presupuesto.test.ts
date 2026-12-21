import { describe, expect, it } from "vitest";
import { aNumero, calcularTotales, datosIniciales, formatoMoneda, siguienteNumero, type Item } from "./presupuesto";
import { generarPdf } from "./pdf";

const item = (cantidad: string, precio: string, descuento = "", descripcion = "x"): Item => ({
  id: Math.random().toString(36).slice(2),
  descripcion,
  cantidad,
  precio,
  descuento,
});

describe("aNumero", () => {
  it("interpreta el formato argentino y el simple", () => {
    expect(aNumero("1.234.567,89")).toBe(1234567.89);
    expect(aNumero("1234.5")).toBe(1234.5);
    expect(aNumero("")).toBe(0);
    expect(aNumero("abc")).toBe(0);
  });
});

describe("calcularTotales", () => {
  it("aplica descuentos por ítem y suma el subtotal", () => {
    const t = calcularTotales([item("2", "1000", "10"), item("1", "500")], "no", "21");
    expect(t.lineas[0].neto).toBe(1800);
    expect(t.lineas[1].neto).toBe(500);
    expect(t.subtotal).toBe(2300);
    expect(t.iva).toBe(0);
    expect(t.total).toBe(2300);
  });

  it("discrimina el IVA cuando se pide", () => {
    const t = calcularTotales([item("2", "1000", "10"), item("1", "500")], "discrimina", "21");
    expect(t.iva).toBe(483);
    expect(t.total).toBe(2783);
  });

  it("maneja decimales y números grandes sin errores de redondeo", () => {
    const t = calcularTotales([item("3", "0,10"), item("1", "1.234.567,89")], "no", "0");
    expect(t.lineas[0].neto).toBe(0.3);
    expect(t.total).toBe(1234568.19);
  });

  it("limita el descuento al 100% y no genera negativos", () => {
    const t = calcularTotales([item("1", "100", "250")], "no", "0");
    expect(t.total).toBe(0);
  });

  it("incluye el paso a paso", () => {
    const t = calcularTotales([item("2", "1000", "10")], "discrimina", "21");
    expect(t.steps.length).toBeGreaterThanOrEqual(4);
  });
});

describe("formato y numeración", () => {
  it("formatea en estilo argentino", () => {
    expect(formatoMoneda(1234567.89, "ARS", "codigo")).toBe("ARS 1.234.567,89");
  });

  it("incrementa el número del presupuesto conservando ceros", () => {
    expect(siguienteNumero("0001")).toBe("0002");
    expect(siguienteNumero("A-0099")).toBe("A-0100");
  });
});

describe("generarPdf", () => {
  it("genera un PDF con varias páginas cuando hay muchos ítems", async () => {
    const d = datosIniciales();
    d.emisor.nombre = "Estudio Ñandú";
    d.cliente.nombre = "Cliente de prueba";
    d.items = Array.from({ length: 60 }, (_, i) => item("1", String(1000 + i), "", `Servicio número ${i + 1}`));
    const doc = await generarPdf(d, true);
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
    const bytes = doc.output("arraybuffer");
    expect(bytes.byteLength).toBeGreaterThan(1000);
  });
});
