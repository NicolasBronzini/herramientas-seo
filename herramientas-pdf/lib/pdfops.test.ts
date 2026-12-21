import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  contarPaginas,
  dividirUnaPorArchivo,
  extraerPaginas,
  formatoBytes,
  mensajeError,
  parsearRangos,
  pdfDesdeJpegs,
  rotarPaginas,
  unirPdfs,
  validarArchivo,
} from "./pdfops";

async function pdfDe(n: number): Promise<Uint8Array> {
  const d = await PDFDocument.create();
  for (let i = 0; i < n; i++) d.addPage([300 + i, 400]);
  return d.save();
}

describe("parsearRangos", () => {
  it("interpreta rangos y páginas sueltas", () => {
    expect(parsearRangos("1-3, 5, 8-10", 10)).toEqual([0, 1, 2, 4, 7, 8, 9]);
    expect(parsearRangos("2", 3)).toEqual([1]);
  });
  it("falla con mensajes claros", () => {
    expect(() => parsearRangos("", 5)).toThrow(/Escribí/);
    expect(() => parsearRangos("0", 5)).toThrow(/empiezan en 1/);
    expect(() => parsearRangos("9", 5)).toThrow(/tiene 5 páginas/);
    expect(() => parsearRangos("4-2", 5)).toThrow(/al revés/);
    expect(() => parsearRangos("a-b", 5)).toThrow(/No entiendo/);
  });
});

describe("unir / dividir / rotar", () => {
  it("une PDFs conservando el orden y la cantidad de páginas", async () => {
    const out = await unirPdfs([
      { nombre: "a.pdf", bytes: await pdfDe(2) },
      { nombre: "b.pdf", bytes: await pdfDe(3) },
    ]);
    expect(await contarPaginas(out)).toBe(5);
    const doc = await PDFDocument.load(out);
    expect(doc.getPage(2).getWidth()).toBe(300); // primera página del segundo archivo
  });

  it("une un PDF con muchas páginas", async () => {
    const out = await unirPdfs([
      { nombre: "a.pdf", bytes: await pdfDe(150) },
      { nombre: "b.pdf", bytes: await pdfDe(150) },
    ]);
    expect(await contarPaginas(out)).toBe(300);
  });

  it("exige al menos dos archivos", async () => {
    await expect(unirPdfs([{ nombre: "a.pdf", bytes: await pdfDe(1) }])).rejects.toThrow(/al menos dos/);
  });

  it("extrae las páginas pedidas", async () => {
    const out = await extraerPaginas(await pdfDe(5), [0, 4]);
    expect(await contarPaginas(out)).toBe(2);
  });

  it("divide en un archivo por página", async () => {
    const partes = await dividirUnaPorArchivo(await pdfDe(4));
    expect(partes).toHaveLength(4);
    expect(await contarPaginas(partes[3])).toBe(1);
  });

  it("rota todas o algunas páginas y acumula la rotación", async () => {
    const base = await pdfDe(3);
    const r1 = await rotarPaginas(base, 90, [1]);
    const d1 = await PDFDocument.load(r1);
    expect(d1.getPage(0).getRotation().angle).toBe(0);
    expect(d1.getPage(1).getRotation().angle).toBe(90);
    const r2 = await rotarPaginas(r1, -180, null);
    const d2 = await PDFDocument.load(r2);
    expect(d2.getPage(0).getRotation().angle).toBe(180);
    expect(d2.getPage(1).getRotation().angle).toBe(270);
  });

  it("rechaza grados que no son múltiplo de 90", async () => {
    await expect(rotarPaginas(await pdfDe(1), 45, null)).rejects.toThrow(/múltiplo de 90/);
  });
});

describe("errores y validación", () => {
  it("un archivo corrupto da un mensaje entendible", async () => {
    await expect(unirPdfs([
      { nombre: "roto.pdf", bytes: new Uint8Array([1, 2, 3, 4]) },
      { nombre: "b.pdf", bytes: await pdfDe(1) },
    ])).rejects.toThrow(/«roto.pdf»/);
  });

  it("detecta PDFs con contraseña por el texto del error", () => {
    expect(mensajeError(new Error("Input document to `PDFDocument.load` is encrypted"), "«x.pdf»")).toMatch(/contraseña/);
    expect(mensajeError(new Error("PasswordException: No password given"), "«x.pdf»")).toMatch(/contraseña/);
  });

  it("valida tipo y tamaño", () => {
    expect(validarArchivo({ name: "a.pdf", size: 1000 })).toBeNull();
    expect(validarArchivo({ name: "a.txt", size: 1000 })).toMatch(/no es un PDF/);
    expect(validarArchivo({ name: "a.pdf", size: 60 * 1024 * 1024 })).toMatch(/límite/);
    expect(validarArchivo({ name: "a.pdf", size: 0 })).toMatch(/vacío/);
  });

  it("formatea bytes", () => {
    expect(formatoBytes(500)).toBe("500 B");
    expect(formatoBytes(1536)).toBe("1,5 KB");
    expect(formatoBytes(5 * 1024 * 1024)).toBe("5,00 MB");
  });
});

describe("pdfDesdeJpegs", () => {
  it("arma un PDF desde un JPEG mínimo", async () => {
    // JPEG 1x1 válido
    const jpeg = Uint8Array.from(
      atob(
        "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA="
      ),
      (c) => c.charCodeAt(0)
    );
    const out = await pdfDesdeJpegs([{ jpeg, anchoPt: 200, altoPt: 300 }]);
    const doc = await PDFDocument.load(out);
    expect(doc.getPage(0).getHeight()).toBe(300);
  });
});
