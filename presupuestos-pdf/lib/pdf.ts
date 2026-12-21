import { aNumero, calcularTotales, fechaLarga, formatoMoneda, type Datos } from "./presupuesto";

export const MARCA = "Hecho con Generador de Presupuestos PDF";

function tipoImagen(dataUrl: string): "PNG" | "JPEG" | null {
  if (dataUrl.startsWith("data:image/png")) return "PNG";
  if (dataUrl.startsWith("data:image/jpeg") || dataUrl.startsWith("data:image/jpg")) return "JPEG";
  return null;
}

/** Genera el PDF en el navegador. Con marca=true agrega el pie "Hecho con…". */
export async function generarPdf(datos: Datos, marca = true) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const ancho = doc.internal.pageSize.getWidth();
  const alto = doc.internal.pageSize.getHeight();
  const margen = 15;
  const m = (n: number) => formatoMoneda(n, datos.moneda, "codigo");
  const t = calcularTotales(datos.items, datos.ivaModo, datos.ivaPct, datos.moneda);

  let y = margen;
  const tipo = datos.emisor.logo ? tipoImagen(datos.emisor.logo) : null;
  let xTexto = margen;
  if (tipo) {
    try {
      const props = doc.getImageProperties(datos.emisor.logo);
      const maxAlto = 18;
      const maxAncho = 45;
      let h = maxAlto;
      let w = (props.width / props.height) * h;
      if (w > maxAncho) {
        w = maxAncho;
        h = (props.height / props.width) * w;
      }
      doc.addImage(datos.emisor.logo, tipo, margen, y, w, h);
      xTexto = margen + w + 5;
    } catch {
      /* si el logo falla, se omite */
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(datos.emisor.nombre || "Tu nombre o empresa", xTexto, y + 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90);
  let yEmisor = y + 10;
  if (datos.emisor.cuit) {
    doc.text(`CUIT: ${datos.emisor.cuit}`, xTexto, yEmisor);
    yEmisor += 4.5;
  }
  if (datos.emisor.contacto) {
    for (const linea of doc.splitTextToSize(datos.emisor.contacto, 90) as string[]) {
      doc.text(linea, xTexto, yEmisor);
      yEmisor += 4.5;
    }
  }

  doc.setTextColor(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("PRESUPUESTO", ancho - margen, y + 6, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`N° ${datos.numero}`, ancho - margen, y + 12, { align: "right" });
  doc.text(`Fecha: ${fechaLarga(datos.fecha)}`, ancho - margen, y + 17, { align: "right" });
  const validez = Math.round(aNumero(datos.validezDias));
  if (validez > 0) doc.text(`Válido por ${validez} días`, ancho - margen, y + 22, { align: "right" });

  y = Math.max(yEmisor, y + 26) + 4;
  doc.setDrawColor(210);
  doc.line(margen, y, ancho - margen, y);
  y += 7;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text("PARA", margen, y);
  doc.setTextColor(30);
  doc.setFontSize(11);
  doc.text(datos.cliente.nombre || "Cliente", margen, y + 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90);
  if (datos.cliente.contacto) {
    let yc = y + 10;
    for (const linea of doc.splitTextToSize(datos.cliente.contacto, 100) as string[]) {
      doc.text(linea, margen, yc);
      yc += 4.5;
    }
    y = yc - 4;
  } else {
    y += 6;
  }
  y += 6;

  autoTable(doc, {
    startY: y,
    margin: { left: margen, right: margen, bottom: 20 },
    head: [["Descripción", "Cant.", "Precio unit.", "Desc.", "Importe"]],
    body: datos.items.map((it, i) => [
      it.descripcion || `Ítem ${i + 1}`,
      String(aNumero(it.cantidad)),
      m(aNumero(it.precio)),
      aNumero(it.descuento) > 0 ? `${aNumero(it.descuento)}%` : "-",
      m(t.lineas[i]?.neto ?? 0),
    ]),
    styles: { font: "helvetica", fontSize: 9, cellPadding: 2.5, textColor: 40 },
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { halign: "right", cellWidth: 16 },
      2: { halign: "right", cellWidth: 34 },
      3: { halign: "right", cellWidth: 16 },
      4: { halign: "right", cellWidth: 34 },
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const docConTabla = doc as unknown as { lastAutoTable?: { finalY: number } };
  y = (docConTabla.lastAutoTable?.finalY ?? y) + 8;
  if (y > alto - 60) {
    doc.addPage();
    y = margen;
  }

  const xEtiqueta = ancho - margen - 70;
  const fila = (etiqueta: string, valor: string, negrita = false) => {
    doc.setFont("helvetica", negrita ? "bold" : "normal");
    doc.setFontSize(negrita ? 12 : 10);
    doc.setTextColor(30);
    doc.text(etiqueta, xEtiqueta, y);
    doc.text(valor, ancho - margen, y, { align: "right" });
    y += negrita ? 7 : 5.5;
  };
  fila("Subtotal", m(t.subtotal));
  if (datos.ivaModo === "discrimina") fila(`IVA (${aNumero(datos.ivaPct)}%)`, m(t.iva));
  doc.setDrawColor(200);
  doc.line(xEtiqueta, y - 3, ancho - margen, y - 3);
  fila("TOTAL", m(t.total), true);

  y += 4;
  const bloques: [string, string][] = [];
  if (datos.notas.trim()) bloques.push(["Notas", datos.notas.trim()]);
  if (datos.condiciones.trim()) bloques.push(["Condiciones", datos.condiciones.trim()]);
  for (const [titulo, texto] of bloques) {
    const lineas = doc.splitTextToSize(texto, ancho - margen * 2) as string[];
    if (y + 6 + lineas.length * 4.5 > alto - 20) {
      doc.addPage();
      y = margen;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(titulo.toUpperCase(), margen, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60);
    for (const l of lineas) {
      doc.text(l, margen, y);
      y += 4.5;
    }
    y += 4;
  }

  const paginas = doc.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(150);
    if (marca) doc.text(MARCA, margen, alto - 8);
    doc.text(`Página ${p} de ${paginas}`, ancho - margen, alto - 8, { align: "right" });
  }
  return doc;
}

export async function descargarPdf(datos: Datos, marca = true) {
  const doc = await generarPdf(datos, marca);
  const nombre = `presupuesto-${(datos.numero || "0001").replace(/[^\w-]/g, "")}.pdf`;
  doc.save(nombre);
}
