"use client";

import { useRef, useState } from "react";
import { FileDrop } from "@/components/FileDrop";
import { Progreso } from "@/components/Progreso";
import { trackEvent } from "@/lib/track";
import { descargarBytes, respirar } from "@/lib/descarga";
import { formatoBytes, mensajeError, unirPdfs, validarArchivo } from "@/lib/pdfops";

type Entrada = { id: string; file: File };

export function UnirTool() {
  const [lista, setLista] = useState<Entrada[]>([]);
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const [prog, setProg] = useState({ hecho: 0, total: 0 });
  const [resultado, setResultado] = useState<{ bytes: Uint8Array } | null>(null);
  const arrastrando = useRef<number | null>(null);

  function agregar(files: File[]) {
    setError("");
    setResultado(null);
    const ok: Entrada[] = [];
    const errores: string[] = [];
    for (const f of files) {
      const e = validarArchivo(f);
      if (e) errores.push(e);
      else ok.push({ id: Math.random().toString(36).slice(2), file: f });
    }
    if (errores.length) setError(errores.join(" "));
    setLista((p) => [...p, ...ok]);
  }

  function mover(desde: number, hasta: number) {
    if (hasta < 0 || hasta >= lista.length || desde === hasta) return;
    setResultado(null);
    setLista((p) => {
      const c = [...p];
      const [x] = c.splice(desde, 1);
      c.splice(hasta, 0, x);
      return c;
    });
  }

  async function unir() {
    setError("");
    setTrabajando(true);
    setProg({ hecho: 0, total: lista.length });
    try {
      await respirar();
      const archivos = [];
      for (const e of lista) archivos.push({ nombre: e.file.name, bytes: new Uint8Array(await e.file.arrayBuffer()) });
      const bytes = await unirPdfs(archivos, (hecho, total) => setProg({ hecho, total }));
      setResultado({ bytes });
      trackEvent("tool_used");
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setTrabajando(false);
    }
  }

  return (
    <div className="space-y-4">
      <FileDrop multiple onFiles={agregar} />
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {lista.length > 0 ? (
        <div className="card">
          <h3 className="mb-1 font-semibold text-slate-900">Orden de unión</h3>
          <p className="muted mb-3">Arrastrá los archivos o usá las flechas para cambiar el orden.</p>
          <ul className="space-y-2">
            {lista.map((e, i) => (
              <li
                key={e.id}
                draggable
                onDragStart={() => (arrastrando.current = i)}
                onDragOver={(ev) => ev.preventDefault()}
                onDrop={(ev) => {
                  ev.preventDefault();
                  if (arrastrando.current !== null) mover(arrastrando.current, i);
                  arrastrando.current = null;
                }}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 text-sm"
              >
                <span className="w-6 text-center font-bold text-indigo-700">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">{e.file.name}</span>
                <span className="text-slate-500">{formatoBytes(e.file.size)}</span>
                <button type="button" aria-label={`Subir ${e.file.name}`} className="btn-secondary !px-2 !py-1" disabled={i === 0} onClick={() => mover(i, i - 1)}>
                  ↑
                </button>
                <button type="button" aria-label={`Bajar ${e.file.name}`} className="btn-secondary !px-2 !py-1" disabled={i === lista.length - 1} onClick={() => mover(i, i + 1)}>
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={`Quitar ${e.file.name}`}
                  className="btn-secondary !px-2 !py-1"
                  onClick={() => {
                    setResultado(null);
                    setLista((p) => p.filter((x) => x.id !== e.id));
                  }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="btn" onClick={unir} disabled={trabajando || lista.length < 2}>
              {trabajando ? "Uniendo…" : "Unir PDF"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => { setLista([]); setResultado(null); setError(""); }} disabled={trabajando}>
              Vaciar lista
            </button>
            {lista.length < 2 ? <span className="muted">Agregá al menos dos PDF.</span> : null}
          </div>
          {trabajando ? <Progreso hecho={prog.hecho} total={prog.total} /> : null}
        </div>
      ) : null}

      {resultado ? (
        <div className="card border-emerald-300 bg-emerald-50">
          <p className="font-semibold text-emerald-900">¡Listo! Tu PDF unido pesa {formatoBytes(resultado.bytes.length)}.</p>
          <button type="button" className="btn mt-3" onClick={() => descargarBytes(resultado.bytes, "unido.pdf")}>
            Descargar unido.pdf
          </button>
        </div>
      ) : null}
    </div>
  );
}
