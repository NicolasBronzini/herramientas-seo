"use client";

import { useState } from "react";
import { FileDrop } from "@/components/FileDrop";
import { trackEvent } from "@/lib/track";
import { descargarBytes, respirar, sinExtension } from "@/lib/descarga";
import { contarPaginas, formatoBytes, mensajeError, parsearRangos, rotarPaginas, validarArchivo } from "@/lib/pdfops";

type Cargado = { file: File; bytes: Uint8Array; paginas: number };

export function RotarTool() {
  const [pdf, setPdf] = useState<Cargado | null>(null);
  const [grados, setGrados] = useState(90);
  const [rangos, setRangos] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [ok, setOk] = useState("");

  async function cargar(files: File[]) {
    setError("");
    setOk("");
    const f = files[0];
    const e = validarArchivo(f);
    if (e) return setError(e);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      setPdf({ file: f, bytes, paginas: await contarPaginas(bytes, f.name) });
    } catch (err) {
      setPdf(null);
      setError(mensajeError(err, `«${f.name}»`));
    }
  }

  async function rotar() {
    if (!pdf) return;
    setError("");
    setOk("");
    setTrabajando(true);
    try {
      await respirar();
      const idx = rangos.trim() ? parsearRangos(rangos, pdf.paginas) : null;
      const out = await rotarPaginas(pdf.bytes, grados, idx, pdf.file.name);
      descargarBytes(out, `${sinExtension(pdf.file.name)}-rotado.pdf`);
      setOk(`Listo: ${idx ? idx.length : pdf.paginas} páginas rotadas (${formatoBytes(out.length)}).`);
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="grados">
                Rotación
              </label>
              <select id="grados" className="input" value={grados} onChange={(e) => setGrados(Number(e.target.value))}>
                <option value={90}>90° a la derecha (horario)</option>
                <option value={180}>180° (dar vuelta)</option>
                <option value={-90}>90° a la izquierda (antihorario)</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="rangos-rot">
                Páginas (vacío = todas)
              </label>
              <input id="rangos-rot" className="input" placeholder="2, 5-7" value={rangos} onChange={(e) => setRangos(e.target.value)} />
            </div>
          </div>
          <button type="button" className="btn" onClick={rotar} disabled={trabajando}>
            {trabajando ? "Procesando…" : "Rotar y descargar"}
          </button>
          {ok ? <p className="text-sm font-medium text-emerald-700">{ok}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
