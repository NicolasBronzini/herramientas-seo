import { TITULOS, bulletsDe, lineasDe, seccionVacia, seccionVisible, type CV, type Plantilla } from "./cv";

type Estilo = { base: number; titulo: number; nombre: number; interlineado: number; separacion: number; margen: number; acento: [number, number, number]; encabezado: "linea" | "color" };

const ESTILOS: Record<Plantilla, Estilo> = {
  clasica: { base: 10.5, titulo: 11.5, nombre: 20, interlineado: 1.3, separacion: 5, margen: 18, acento: [0, 0, 0], encabezado: "linea" },
  moderna: { base: 10.5, titulo: 11.5, nombre: 22, interlineado: 1.3, separacion: 5.5, margen: 18, acento: [37, 78, 150], encabezado: "color" },
  compacta: { base: 9.5, titulo: 10.5, nombre: 17, interlineado: 1.22, separacion: 3.5, margen: 14, acento: [60, 60, 60], encabezado: "linea" },
};

export const MARCA_CV = "Hecho con Generador de CV compatible con ATS";

function rango(desde: string, hasta: string): string {
  const d = desde.trim();
  const h = hasta.trim();
  if (d && h) return `${d} – ${h}`;
  return d || h;
}

/** Genera un PDF de una sola columna con texto real (seleccionable y legible por ATS). */
export async function generarPdfCv(cv: CV, marca = true) {
  const { jsPDF } = await import("jspdf");
  const e = ESTILOS[cv.plantilla];
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const ancho = W - e.margen * 2;
  let y = e.margen;
  const alto = (pt: number) => (pt * 0.3528) * e.interlineado;

  const asegurar = (necesario: number) => {
    if (y + necesario > H - e.margen - 6) {
      doc.addPage();
      y = e.margen;
    }
  };

  const texto = (t: string, o: { x?: number; w?: number; size?: number; bold?: boolean; color?: [number, number, number]; align?: "left" | "center" | "right" } = {}) => {
    const size = o.size ?? e.base;
    doc.setFont("helvetica", o.bold ? "bold" : "normal");
    doc.setFontSize(size);
    const c = o.color ?? [30, 30, 30];
    doc.setTextColor(c[0], c[1], c[2]);
    const lineas = doc.splitTextToSize(t, o.w ?? ancho) as string[];
    for (const l of lineas) {
      asegurar(alto(size));
      const x = o.align === "center" ? W / 2 : o.x ?? e.margen;
      doc.text(l, x, y + size * 0.3528, { align: o.align });
      y += alto(size);
    }
  };

  const encabezado = (titulo: string) => {
    asegurar(alto(e.titulo) + e.separacion + 8);
    y += e.separacion;
    const t = titulo.toUpperCase();
    texto(t, { size: e.titulo, bold: true, color: e.acento });
    if (e.encabezado === "linea" || cv.plantilla === "moderna") {
      doc.setDrawColor(e.acento[0], e.acento[1], e.acento[2]);
      doc.setLineWidth(0.3);
      doc.line(e.margen, y, W - e.margen, y);
    }
    y += 1.5;
  };

  // Cabecera
  texto(cv.nombre.trim() || "Tu nombre", { size: e.nombre, bold: true, align: cv.plantilla === "clasica" ? "center" : "left", color: cv.plantilla === "moderna" ? e.acento : [20, 20, 20] });
  if (cv.titular.trim()) texto(cv.titular.trim(), { size: e.base + 1.5, align: cv.plantilla === "clasica" ? "center" : "left", color: [70, 70, 70] });
  const contacto = [cv.email, cv.telefono, cv.ubicacion, cv.linkedin, cv.web].map((s) => s.trim()).filter(Boolean).join("  |  ");
  if (contacto) texto(contacto, { align: cv.plantilla === "clasica" ? "center" : "left", color: [70, 70, 70] });

  for (const s of cv.orden) {
    if (!seccionVisible(cv, s) || seccionVacia(cv, s)) continue;
    encabezado(TITULOS[s]);
    switch (s) {
      case "resumen":
        texto(cv.resumen.trim());
        break;
      case "experiencia":
        for (const x of cv.experiencia) {
          if (!x.puesto.trim() && !x.empresa.trim()) continue;
          y += 1.2;
          const fechas = rango(x.desde, x.hasta);
          asegurar(alto(e.base) * 3);
          const izq = [x.puesto.trim(), x.empresa.trim()].filter(Boolean).join(" – ");
          doc.setFont("helvetica", "bold");
          doc.setFontSize(e.base);
          const anchoFechas = fechas ? doc.getTextWidth(fechas) + 4 : 0;
          const yLinea = y;
          texto(izq, { bold: true, w: ancho - anchoFechas });
          if (fechas) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(e.base);
            doc.setTextColor(70, 70, 70);
            doc.text(fechas, W - e.margen, yLinea + e.base * 0.3528, { align: "right" });
          }
          for (const b of bulletsDe(x.bullets)) texto(`•  ${b}`, { x: e.margen + 2, w: ancho - 2 });
        }
        break;
      case "educacion":
        for (const x of cv.educacion) {
          if (!x.titulo.trim() && !x.institucion.trim()) continue;
          const fechas = rango(x.desde, x.hasta);
          const izq = [x.titulo.trim(), x.institucion.trim()].filter(Boolean).join(" – ");
          doc.setFont("helvetica", "bold");
          doc.setFontSize(e.base);
          const anchoFechas = fechas ? doc.getTextWidth(fechas) + 4 : 0;
          const yLinea = y;
          texto(izq, { bold: true, w: ancho - anchoFechas });
          if (fechas) {
            doc.setFont("helvetica", "normal");
            doc.setTextColor(70, 70, 70);
            doc.text(fechas, W - e.margen, yLinea + e.base * 0.3528, { align: "right" });
          }
        }
        break;
      case "habilidades":
        texto(lineasDe(cv.habilidades).join("  •  "));
        break;
      case "idiomas":
        texto(cv.idiomas.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join("  •  "));
        break;
      case "certificaciones":
        for (const l of cv.certificaciones.split(/\r?\n/).map((t) => t.trim()).filter(Boolean)) texto(`•  ${l}`, { x: e.margen + 2, w: ancho - 2 });
        break;
      case "proyectos":
        for (const p of cv.proyectos) {
          if (!p.nombre.trim() && !p.descripcion.trim()) continue;
          if (p.nombre.trim()) texto(p.nombre.trim(), { bold: true });
          if (p.descripcion.trim()) texto(p.descripcion.trim());
        }
        break;
    }
  }

  const paginas = doc.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(150, 150, 150);
    if (marca) doc.text(MARCA_CV, e.margen, H - 6);
    if (paginas > 1) doc.text(`${p}/${paginas}`, W - e.margen, H - 6, { align: "right" });
  }
  return doc;
}
