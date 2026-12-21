import { PDFDocument, degrees } from "pdf-lib";

export const LIMITE_MB = 50;
export const LIMITE_BYTES = LIMITE_MB * 1024 * 1024;

export class PdfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PdfError";
  }
}

export function formatoBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1).replace(".", ",")} KB`;
  return `${(n / 1024 / 1024).toFixed(2).replace(".", ",")} MB`;
}

export function validarArchivo(f: { name: string; size: number; type?: string }): string | null {
  const esPdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
  if (!esPdf) return `«${f.name}» no es un PDF.`;
  if (f.size > LIMITE_BYTES) return `«${f.name}» pesa ${formatoBytes(f.size)} y supera el límite de ${LIMITE_MB} MB.`;
  if (f.size === 0) return `«${f.name}» está vacío.`;
  return null;
}

/** Traduce los errores de pdf-lib / pdf.js a mensajes entendibles. */
export function mensajeError(e: unknown, nombre = "el archivo"): string {
  if (e instanceof PdfError) return e.message;
  const txt = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  if (/encrypt|password/i.test(txt)) return `${nombre} está protegido con contraseña. Quitale la contraseña y probá de nuevo.`;
  return `No se pudo leer ${nombre}. Puede estar dañado o no ser un PDF válido.`;
}

export async function cargarPdf(bytes: Uint8Array, nombre = "el archivo"): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(bytes);
  } catch (e) {
    throw new PdfError(mensajeError(e, `«${nombre}»`));
  }
}

export async function unirPdfs(
  archivos: { nombre: string; bytes: Uint8Array }[],
  onProgreso?: (hecho: number, total: number) => void
): Promise<Uint8Array> {
  if (archivos.length < 2) throw new PdfError("Elegí al menos dos PDF para unir.");
  const salida = await PDFDocument.create();
  let i = 0;
  for (const a of archivos) {
    const doc = await cargarPdf(a.bytes, a.nombre);
    const paginas = await salida.copyPages(doc, doc.getPageIndices());
    paginas.forEach((p) => salida.addPage(p));
    i++;
    onProgreso?.(i, archivos.length);
  }
  return salida.save();
}

/**
 * Interpreta rangos como "1-3, 5, 8-10". Devuelve índices base 0, en el orden pedido.
 * Lanza PdfError con un mensaje claro si hay algo inválido.
 */
export function parsearRangos(texto: string, totalPaginas: number): number[] {
  const t = texto.trim();
  if (!t) throw new PdfError("Escribí qué páginas querés, por ejemplo 1-3, 5, 8-10.");
  const out: number[] = [];
  for (const parte of t.split(/[,;]/)) {
    const p = parte.trim();
    if (!p) continue;
    const m = p.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!m) throw new PdfError(`No entiendo «${p}». Usá números y guiones, por ejemplo 1-3, 5.`);
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < 1) throw new PdfError("Las páginas empiezan en 1.");
    if (a > totalPaginas || b > totalPaginas) throw new PdfError(`El PDF tiene ${totalPaginas} páginas y pediste la ${Math.max(a, b)}.`);
    if (a > b) throw new PdfError(`El rango «${p}» está al revés: ponelo como ${b}-${a}.`);
    for (let n = a; n <= b; n++) out.push(n - 1);
  }
  if (out.length === 0) throw new PdfError("No elegiste ninguna página.");
  return out;
}

export async function extraerPaginas(bytes: Uint8Array, indices: number[], nombre?: string): Promise<Uint8Array> {
  const doc = await cargarPdf(bytes, nombre);
  const salida = await PDFDocument.create();
  const paginas = await salida.copyPages(doc, indices);
  paginas.forEach((p) => salida.addPage(p));
  return salida.save();
}

export async function dividirUnaPorArchivo(
  bytes: Uint8Array,
  nombre?: string,
  onProgreso?: (hecho: number, total: number) => void
): Promise<Uint8Array[]> {
  const doc = await cargarPdf(bytes, nombre);
  const total = doc.getPageCount();
  const out: Uint8Array[] = [];
  for (let i = 0; i < total; i++) {
    out.push(await extraerPaginas(bytes, [i], nombre));
    onProgreso?.(i + 1, total);
  }
  return out;
}

export async function contarPaginas(bytes: Uint8Array, nombre?: string): Promise<number> {
  return (await cargarPdf(bytes, nombre)).getPageCount();
}

/** Rota páginas. `indices` null = todas. `grados` múltiplo de 90 (positivo = horario). */
export async function rotarPaginas(bytes: Uint8Array, grados: number, indices: number[] | null, nombre?: string): Promise<Uint8Array> {
  if (grados % 90 !== 0) throw new PdfError("La rotación tiene que ser múltiplo de 90°.");
  const doc = await cargarPdf(bytes, nombre);
  const paginas = doc.getPages();
  const objetivo = indices ?? paginas.map((_, i) => i);
  for (const i of objetivo) {
    const p = paginas[i];
    if (!p) continue;
    const actual = p.getRotation().angle;
    p.setRotation(degrees((((actual + grados) % 360) + 360) % 360));
  }
  return doc.save();
}

/** Arma un PDF a partir de imágenes JPEG (usado por la compresión). Cada página mantiene su tamaño en puntos. */
export async function pdfDesdeJpegs(paginas: { jpeg: Uint8Array; anchoPt: number; altoPt: number }[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const p of paginas) {
    const img = await doc.embedJpg(p.jpeg);
    const page = doc.addPage([p.anchoPt, p.altoPt]);
    page.drawImage(img, { x: 0, y: 0, width: p.anchoPt, height: p.altoPt });
  }
  return doc.save();
}
