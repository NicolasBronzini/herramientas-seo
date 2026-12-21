"use client";

import { useState } from "react";
import { zipSync } from "fflate";
import { FileDrop } from "@/components/FileDrop";
import { Progreso } from "@/components/Progreso";
import { trackEvent } from "@/lib/track";
import { descargarBytes, respirar, sinExtension } from "@/lib/descarga";
import { contarPaginas, dividirUnaPorArchivo, extraerPaginas, formatoBytes, mensajeError, parsearRangos, validarArchivo } from "@/lib/pdfops";

type Cargado = { file: File; bytes: Uint8Array; paginas: number };

export function DividirTool() {
  const [pdf, setPdf] = useState<Cargado | null>(null);
  const [modo, setModo] = useState<"rangos" | "una">("rangos");
  const [rangos, setRangos] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [prog, setProg] = useState({ hecho: 0, total: 0 });
  const [ok, setOk] = useState("");

  async function cargar(files: File[]) {
    setError("");
    setOk("");
    const f = files[0];
    const e = validarArchivo(f);
    if (e) return setError(e);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const paginas = await contarPaginas(bytes, f.name);
      setPdf({ file: f, bytes, paginas });
    } catch (err) {
      setPdf(null);
      setError(mensajeError(err, `«${f.name}»`));
    }
  }

  async function dividir() {
    if (!pdf) return;
    setError("");
    setOk("");
    setTrabajando(true);
    try {
      await respirar();
      const base = sinExtension(pdf.file.name);
      if (modo === "rangos") {
        const idx = parsearRangos(rangos, pdf.paginas);
        const out = await extraerPaginas(pdf.bytes, idx, pdf.file.name);
        descargarBytes(out, `${base}-paginas.pdf`);
        setOk(`Se extrajeron ${idx.length} páginas (${formatoBytes(out.length)}).`);
      } else {
        setProg({ hecho: 0, total: pdf.paginas });
        const partes = await dividirUnaPorArchivo(pdf.bytes, pdf.file.name, (hecho, total) => setProg({ hecho, total }));
        const ancho = String(partes.length).length;
        const archivos: Record<string, Uint8Array> = {};
        partes.forEach((p, i) => {
          archivos[`${base}-pagina-${String(i + 1).padStart(ancho, "0")}.pdf`] = p;
        });
        const zip = zipSync(archivos, { level: 0 });
        descargarBytes(zip, `${base}-paginas.zip`, "application/zip");
        setOk(`Se generaron ${partes.length} archivos en un ZIP (${formatoBytes(zip.length)}).`);
      }
      trackEvent("tool_used");
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <div className="space-y-4">
      <FileDrop onFiles={cargar} />
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {pdf ? (
        <div className="card space-y-4">
          <p className="text-sm text-slate-700">
            <strong>{pdf.file.name}</strong> · {pdf.paginas} {pdf.paginas === 1 ? "página" : "páginas"} · {formatoBytes(pdf.file.size)}
          </p>
          <fieldset className="space-y-2 text-sm">
            <legend className="sr-only">Modo de división</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="modo" checked={modo === "rangos"} onChange={() => setModo("rangos")} /> Extraer páginas o rangos
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="modo" checked={modo === "una"} onChange={() => setModo("una")} /> Una página por archivo (ZIP)
            </label>
          </fieldset>
          {modo === "rangos" ? (
            <div>
              <label className="label" htmlFor="rangos">
                Páginas a extraer
              </label>
              <input id="rangos" className="input" placeholder="1-3, 5, 8-10" value={rangos} onChange={(e) => setRangos(e.target.value)} />
            </div>
          ) : null}
          <button type="button" className="btn" onClick={dividir} disabled={trabajando}>
            {trabajando ? "Procesando…" : "Dividir y descargar"}
          </button>
          {trabajando && modo === "una" ? <Progreso hecho={prog.hecho} total={prog.total} /> : null}
          {ok ? <p className="text-sm font-medium text-emerald-700">{ok}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
