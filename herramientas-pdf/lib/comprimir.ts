import { PdfError, mensajeError, pdfDesdeJpegs } from "./pdfops";

export type Calidad = "baja" | "media" | "alta";

/** escala = píxeles por punto del PDF; jpeg = calidad JPEG. */
export const CALIDADES: Record<Calidad, { escala: number; jpeg: number; texto: string }> = {
  baja: { escala: 1.0, jpeg: 0.5, texto: "Baja (archivo más chico, ~72 ppp)" },
  media: { escala: 1.5, jpeg: 0.65, texto: "Media (equilibrada, ~108 ppp)" },
  alta: { escala: 2.0, jpeg: 0.8, texto: "Alta (más nítida, ~144 ppp)" },
};

const MAX_LADO_PX = 4096;

export async function comprimirPdf(
  bytes: Uint8Array,
  calidad: Calidad,
  nombre: string,
  onProgreso?: (hecho: number, total: number) => void
): Promise<Uint8Array> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

  const tarea = pdfjs.getDocument({ data: new Uint8Array(bytes) });
  let doc;
  try {
    // pdf.js se queda con el buffer, así que le pasamos una copia
    doc = await tarea.promise;
  } catch (e) {
    throw new PdfError(mensajeError(e, `«${nombre}»`));
  }

  const { escala, jpeg } = CALIDADES[calidad];
  const paginas: { jpeg: Uint8Array; anchoPt: number; altoPt: number }[] = [];
  try {
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      let s = escala;
      const mayor = Math.max(base.width, base.height) * s;
      if (mayor > MAX_LADO_PX) s = (MAX_LADO_PX / Math.max(base.width, base.height));
      const vp = page.getViewport({ scale: s });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(vp.width));
      canvas.height = Math.max(1, Math.floor(vp.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new PdfError("Tu navegador no pudo crear el lienzo para procesar el PDF.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
      const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", jpeg));
      if (!blob) throw new PdfError("No se pudo convertir una página a imagen.");
      paginas.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), anchoPt: base.width, altoPt: base.height });
      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
      onProgreso?.(n, doc.numPages);
    }
  } finally {
    await tarea.destroy();
  }
  return pdfDesdeJpegs(paginas);
}
