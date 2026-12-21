import { describe, expect, it } from "vitest";
import { bulletsDe, chequearAts, cvEjemplo, cvVacio, empiezaConVerbo, importarCv, lineasDe, tieneNumero } from "./cv";
import { generarPdfCv } from "./cvpdf";

describe("helpers", () => {
  it("limpia bullets", () => {
    expect(bulletsDe("• Uno\n- Dos\n\n  * Tres")).toEqual(["Uno", "Dos", "Tres"]);
  });
  it("separa habilidades", () => {
    expect(lineasDe("SEO, Excel\nAds")).toEqual(["SEO", "Excel", "Ads"]);
  });
  it("reconoce verbos de acción", () => {
    expect(empiezaConVerbo("Gestioné un equipo")).toBe(true);
    expect(empiezaConVerbo("Redactó informes")).toBe(true); // heurística: termina en ó
    expect(empiezaConVerbo("Responsable de ventas")).toBe(false);
    expect(empiezaConVerbo("Desarrolle una app")).toBe(true); // sin tilde igual coincide con la lista
    expect(empiezaConVerbo("")).toBe(false);
  });
  it("detecta números", () => {
    expect(tieneNumero("Aumenté un 35%")).toBe(true);
    expect(tieneNumero("Mejoré procesos")).toBe(false);
  });
});

describe("chequearAts", () => {
  it("un CV vacío puntúa muy bajo", () => {
    expect(chequearAts(cvVacio()).puntaje).toBeLessThan(15);
  });

  it("el CV de ejemplo puntúa alto y explica el cálculo", () => {
    const r = chequearAts(cvEjemplo());
    expect(r.puntaje).toBeGreaterThanOrEqual(80);
    expect(r.pasos.length).toBeGreaterThan(5);
    expect(r.pasos[r.pasos.length - 1].detail).toContain(`= ${r.puntaje} / 100`);
  });

  it("el puntaje es la suma de los puntos de los chequeos y nunca supera 100", () => {
    const r = chequearAts(cvEjemplo());
    const suma = Math.round(r.chequeos.reduce((a, c) => a + c.puntos, 0));
    expect(r.puntaje).toBe(suma);
    expect(r.puntaje).toBeLessThanOrEqual(100);
    expect(r.chequeos.reduce((a, c) => a + c.peso, 0)).toBe(100);
  });

  it("detecta email inválido y pierde esos puntos", () => {
    const cv = cvEjemplo();
    const bien = chequearAts(cv).puntaje;
    const mal = chequearAts({ ...cv, email: "no-es-email" }).puntaje;
    expect(bien - mal).toBe(10);
  });

  it("penaliza experiencias con un solo logro", () => {
    const cv = cvEjemplo();
    cv.experiencia[0].bullets = "Solo uno";
    const c = chequearAts(cv).chequeos.find((x) => x.id === "bullets")!;
    expect(c.cumplido).toBe(0.5);
  });
});

describe("importar / exportar", () => {
  it("ida y vuelta por JSON", () => {
    const cv = cvEjemplo();
    expect(importarCv(JSON.stringify(cv)).nombre).toBe(cv.nombre);
  });
  it("rechaza JSON inválido y completa campos faltantes", () => {
    expect(() => importarCv("{no")).toThrow(/JSON/);
    const cv = importarCv(JSON.stringify({ nombre: "Ana", orden: ["experiencia"] }));
    expect(cv.orden).toHaveLength(7);
    expect(cv.plantilla).toBe("clasica");
  });
});

describe("generarPdfCv", () => {
  it("genera PDF con texto real en las tres plantillas", async () => {
    for (const plantilla of ["clasica", "moderna", "compacta"] as const) {
      const doc = await generarPdfCv({ ...cvEjemplo(), plantilla }, true);
      const crudo = doc.output();
      expect(crudo.startsWith("%PDF")).toBe(true);
      expect(crudo).toContain("Tj"); // operadores de texto, no una imagen de página
      expect(crudo).not.toContain("/Subtype /Image");
    }
  });

  it("pasa a una segunda página con mucho contenido", async () => {
    const cv = cvEjemplo();
    cv.experiencia = Array.from({ length: 12 }, (_, i) => ({
      id: `x${i}`, puesto: `Puesto ${i}`, empresa: "Empresa", desde: "2010", hasta: "2012",
      bullets: "Lideré un proyecto grande con muchas personas involucradas durante meses\nReduje costos un 10% en el área de compras central",
    }));
    const doc = await generarPdfCv(cv, false);
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
  });
});
