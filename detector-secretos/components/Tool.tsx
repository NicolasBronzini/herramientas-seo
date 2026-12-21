"use client";

import { useRef, useState } from "react";
import { unzipSync } from "fflate";
import { trackEvent } from "@/lib/track";
import { WAITLIST_URL } from "@/lib/site";
import { MAX_BYTES_ARCHIVO, debeIgnorarse, escanearTexto, ordenar, pareceTexto, resumen, type Hallazgo, type Severidad } from "@/lib/secretos";

const ETIQUETA: Record<Severidad, string> = { critica: "Crítica", alta: "Alta", media: "Media", baja: "Baja", info: "Probablemente pública" };
const ESTILO: Record<Severidad, string> = {
  critica: "bg-red-100 text-red-800",
  alta: "bg-orange-100 text-orange-800",
  media: "bg-amber-100 text-amber-800",
  baja: "bg-sky-100 text-sky-800",
  info: "bg-slate-100 text-slate-700",
};

const MAX_TOTAL = 40 * 1024 * 1024;
const MAX_ARCHIVOS = 3000;

const pausa = () => new Promise<void>((r) => setTimeout(r, 0));

type Entrada = { nombre: string; texto: string };

async function leerArchivos(files: File[], omitidos: string[]): Promise<Entrada[]> {
  const out: Entrada[] = [];
  let total = 0;
  const decodificador = new TextDecoder("utf-8", { fatal: false });

  const agregar = (nombre: string, bytes: Uint8Array) => {
    if (out.length >= MAX_ARCHIVOS) return omitidos.push(`${nombre} (demasiados archivos)`);
    if (debeIgnorarse(nombre)) return;
    if (bytes.length > MAX_BYTES_ARCHIVO) return omitidos.push(`${nombre} (pesa más de 5 MB)`);
    if (!pareceTexto(bytes)) return omitidos.push(`${nombre} (no es texto)`);
    total += bytes.length;
    if (total > MAX_TOTAL) return omitidos.push(`${nombre} (se superó el máximo total)`);
    out.push({ nombre, texto: decodificador.decode(bytes) });
  };

  for (const f of files) {
    const ruta = (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name;
    if (/\.zip$/i.test(f.name)) {
      try {
        if (f.size > 100 * 1024 * 1024) {
          omitidos.push(`${f.name} (el ZIP pesa más de 100 MB)`);
          continue;
        }
        const zip = unzipSync(new Uint8Array(await f.arrayBuffer()), {
          filter: (e) => !e.name.endsWith("/") && !debeIgnorarse(e.name) && e.originalSize <= MAX_BYTES_ARCHIVO,
        });
        for (const [n, b] of Object.entries(zip)) {
          agregar(`${f.name}/${n}`, b);
          if (out.length % 50 === 0) await pausa();
        }
      } catch {
        omitidos.push(`${f.name} (no se pudo abrir el ZIP)`);
      }
    } else {
      if (debeIgnorarse(ruta)) continue;
      if (f.size > MAX_BYTES_ARCHIVO) {
        omitidos.push(`${ruta} (pesa más de 5 MB)`);
        continue;
      }
      agregar(ruta, new Uint8Array(await f.arrayBuffer()));
    }
  }
  return out;
}

export function Tool() {
  const [texto, setTexto] = useState("");
  const [hallazgos, setHallazgos] = useState<Hallazgo[] | null>(null);
  const [omitidos, setOmitidos] = useState<string[]>([]);
  const [escaneados, setEscaneados] = useState(0);
  const [trabajando, setTrabajando] = useState(false);
  const [sobre, setSobre] = useState(false);
  const [error, setError] = useState("");
  const inputArchivos = useRef<HTMLInputElement>(null);
  const inputCarpeta = useRef<HTMLInputElement>(null);

  async function correr(entradas: Entrada[], noLeidos: string[] = []) {
    setError("");
    setTrabajando(true);
    setOmitidos(noLeidos);
    try {
      await pausa();
      const todos: Hallazgo[] = [];
      let i = 0;
      for (const e of entradas) {
        todos.push(...escanearTexto(e.texto, e.nombre));
        if (++i % 10 === 0) await pausa();
      }
      setEscaneados(entradas.length);
      setHallazgos(ordenar(todos));
      trackEvent("tool_used");
    } catch {
      setError("Ocurrió un error al escanear. Probá con menos archivos.");
    } finally {
      setTrabajando(false);
    }
  }

  async function escanearPegado() {
    if (!texto.trim()) return setError("Pegá algo de código para escanear.");
    await correr([{ nombre: "texto pegado", texto }]);
  }

  async function escanearArchivos(files: File[]) {
    if (!files.length) return;
    setError("");
    setTrabajando(true);
    const omit: string[] = [];
    try {
      const entradas = await leerArchivos(files, omit);
      await correr(entradas, omit);
    } catch {
      setError("No se pudieron leer los archivos.");
      setTrabajando(false);
    }
  }

  const r = hallazgos ? resumen(hallazgos) : null;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        <strong>Todo se procesa en tu navegador.</strong> Tu código no se envía a ningún servidor: podés comprobarlo en la pestaña «Red» de las herramientas de desarrollo, o desconectándote de internet después de cargar la página.
      </div>

      <div className="card space-y-3">
        <label className="label" htmlFor="codigo">
          Pegá tu código o tu archivo .env
        </label>
        <textarea id="codigo" rows={8} className="input font-mono text-xs" spellCheck={false} placeholder="Pegá acá el contenido a revisar…" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={escanearPegado} disabled={trabajando}>
            {trabajando ? "Escaneando…" : "Buscar secretos"}
          </button>
          <button type="button" className="btn-secondary" onClick={() => { setTexto(""); setHallazgos(null); setOmitidos([]); setError(""); }} disabled={trabajando}>
            Limpiar
          </button>
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setSobre(true);
        }}
        onDragLeave={() => setSobre(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSobre(false);
          escanearArchivos(Array.from(e.dataTransfer.files));
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center ${sobre ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-white"}`}
      >
        <p className="text-slate-700">O arrastrá archivos (.env, .js, .ts, .py, .json, .yml…) o un ZIP del proyecto</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" className="btn-secondary" onClick={() => inputArchivos.current?.click()} disabled={trabajando}>
            Elegir archivos o ZIP
          </button>
          <button type="button" className="btn-secondary" onClick={() => inputCarpeta.current?.click()} disabled={trabajando}>
            Elegir carpeta
          </button>
        </div>
        <input ref={inputArchivos} type="file" multiple className="sr-only" aria-label="Elegir archivos" onChange={(e) => { escanearArchivos(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
        <input
          ref={(el) => {
            inputCarpeta.current = el;
            if (el) el.setAttribute("webkitdirectory", "");
          }}
          type="file"
          multiple
          className="sr-only"
          aria-label="Elegir carpeta"
          onChange={(e) => { escanearArchivos(Array.from(e.target.files ?? [])); e.target.value = ""; }}
        />
        <p className="muted mt-3">Se ignoran node_modules, .git, imágenes y archivos binarios. Máximo 5 MB por archivo.</p>
      </div>

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {hallazgos && r ? (
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-slate-900">
              {hallazgos.length === 0 ? "No encontramos secretos" : `${hallazgos.length} ${hallazgos.length === 1 ? "hallazgo" : "hallazgos"}`}
            </h3>
            <p className="muted mt-1">
              Se revisaron {escaneados} {escaneados === 1 ? "archivo" : "archivos"}.{" "}
              {hallazgos.length === 0 ? "Esto no garantiza que no haya secretos: solo cubrimos los formatos más comunes." : (Object.keys(r) as Severidad[]).filter((k) => r[k] > 0).map((k) => `${r[k]} ${ETIQUETA[k].toLowerCase()}`).join(" · ")}
            </p>
            {omitidos.length ? (
              <details className="mt-2 text-sm text-slate-600">
                <summary className="cursor-pointer">{omitidos.length} archivos omitidos</summary>
                <ul className="mt-1 list-disc pl-5">
                  {omitidos.slice(0, 50).map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </div>

          {hallazgos.length > 0 ? (
            <ul className="space-y-3">
              {hallazgos.map((h) => (
                <li key={h.id} className="card">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ESTILO[h.severidad]}`}>{ETIQUETA[h.severidad]}</span>
                    <span className="font-semibold text-slate-900">{h.tipo}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {h.archivo} · línea {h.linea}
                  </p>
                  <p className="mt-1 break-all rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs text-slate-800">{h.enmascarado}</p>
                  <p className="mt-2 text-sm text-slate-700">
                    <strong>Qué hacer:</strong> {h.queHacer}
                  </p>
                  <details className="mt-2 text-sm text-slate-600">
                    <summary className="cursor-pointer font-medium text-indigo-700">Por qué lo marcamos</summary>
                    <ol className="mt-1 list-decimal space-y-1 pl-5">
                      {h.pasos.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ol>
                  </details>
                </li>
              ))}
            </ul>
          ) : null}

          {hallazgos.length > 0 ? (
            <div className="card">
              <h3 className="font-semibold text-slate-900">Qué hacer si encontraste una clave expuesta</h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-slate-700">
                <li>
                  <strong>Revocá y rotá la clave ya.</strong> Si estuvo en un repositorio o en un sitio publicado, asumí que alguien pudo copiarla.
                </li>
                <li>
                  <strong>Sacala del código</strong> y leela desde variables de entorno, en el servidor.
                </li>
                <li>
                  <strong>Limpiá el historial de git</strong> si ya la subiste (por ejemplo con git filter-repo): borrar el archivo en un commit nuevo no alcanza.
                </li>
                <li>
                  <strong>Cuidado con NEXT_PUBLIC_ y VITE_:</strong> todo lo que lleve ese prefijo se incluye en el código que descarga cualquier visitante. Nunca pongas ahí claves secretas.
                </li>
                <li>
                  <strong>Falsos positivos:</strong> algunas claves están pensadas para ser públicas (la clave anon de Supabase con RLS activado, la configuración web de Firebase, las claves publicables de Stripe). Las marcamos como «probablemente pública».
                </li>
              </ol>
            </div>
          ) : null}

          <div className="card border-indigo-200 bg-indigo-50">
            <h3 className="font-semibold text-indigo-900">Esto es solo una parte de una auditoría</h3>
            <p className="mt-1 text-sm text-indigo-900">Buscar claves no revisa las reglas de tu base de datos, la autenticación, las dependencias vulnerables ni las cabeceras de seguridad. Estamos armando un auditor completo para apps hechas con IA.</p>
            {WAITLIST_URL ? (
              <a className="btn mt-3" href={WAITLIST_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("pro_click")}>
                Quiero el auditor completo
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
