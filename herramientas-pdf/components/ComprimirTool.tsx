"use client";

import { useState } from "react";
import { FileDrop } from "@/components/FileDrop";
import { Progreso } from "@/components/Progreso";
import { trackEvent } from "@/lib/track";
import { CALIDADES, comprimirPdf, type Calidad } from "@/lib/comprimir";
import { descargarBytes, respirar, sinExtension } from "@/lib/descarga";
import { formatoBytes, mensajeError, validarArchivo } from "@/lib/pdfops";

export function ComprimirTool() {
  const [file, setFile] = useState<File | null>(null);
  const [calidad, setCalidad] = useState<Calidad>("media");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [prog, setProg] = useState({ hecho: 0, total: 0 });
  const [res, setRes] = useState<{ bytes: Uint8Array; antes: number } | null>(null);

  function elegir(files: File[]) {
    setError("");
    setRes(null);
    const e = validarArchivo(files[0]);
    if (e) {
      setFile(null);
      return setError(e);
    }
    setFile(files[0]);
  }

  async function comprimir() {
    if (!file) return;
    setError("");
    setRes(null);
    setTrabajando(true);
    setProg({ hecho: 0, total: 0 });
    try {
      await respirar();
      const bytes = new Uint8Array(await file.arrayBuffer());
      const out = await comprimirPdf(bytes, calidad, file.name, (hecho, total) => setProg({ hecho, total }));
      setRes({ bytes: out, antes: file.size });
      trackEvent("tool_used");
    } catch (e) {
      setError(mensajeError(e, file ? `«${file.name}»` : undefined));
    } finally {
      setTrabajando(false);
    }
  }

  const reduccion = res ? Math.round((1 - res.bytes.length / res.antes) * 100) : 0;

  return (
    <div className="space-y-4">
      <FileDrop onFiles={elegir} />
      <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
        <strong>Importante:</strong> para achicar el archivo, cada página se convierte en una imagen. El PDF resultante <strong>pierde el texto seleccionable</strong>. Guardá siempre el original.
      </p>
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {file ? (
        <div className="card space-y-4">
          <p className="text-sm text-slate-700">
            <strong>{file.name}</strong> · {formatoBytes(file.size)}
          </p>
          <div>
            <label className="label" htmlFor="calidad">
              Calidad
            </label>
            <select id="calidad" className="input" value={calidad} onChange={(e) => setCalidad(e.target.value as Calidad)}>
              {(Object.keys(CALIDADES) as Calidad[]).map((c) => (
                <option key={c} value={c}>
                  {CALIDADES[c].texto}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="btn" onClick={comprimir} disabled={trabajando}>
            {trabajando ? "Comprimiendo…" : "Comprimir PDF"}
          </button>
          {trabajando && prog.total > 0 ? <Progreso hecho={prog.hecho} total={prog.total} /> : null}
        </div>
      ) : null}
      {res && file ? (
        <div className="card border-emerald-300 bg-emerald-50">
          <p className="font-semibold text-emerald-900">
            Antes: {formatoBytes(res.antes)} → Después: {formatoBytes(res.bytes.length)}
          </p>
          <p className="text-sm text-emerald-900">
            {reduccion > 0
              ? `Se redujo un ${reduccion}%.`
              : "El resultado pesa más que el original (pasa con PDF de solo texto). Conviene quedarte con el original o probar con calidad baja."}
          </p>
          <button type="button" className="btn mt-3" onClick={() => descargarBytes(res.bytes, `${sinExtension(file.name)}-comprimido.pdf`)}>
            Descargar PDF comprimido
          </button>
        </div>
      ) : null}
    </div>
  );
}
