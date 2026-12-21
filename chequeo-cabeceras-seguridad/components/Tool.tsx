"use client";

import { useState } from "react";
import { Steps } from "@/components/Steps";
import { trackEvent } from "@/lib/track";
import { WAITLIST_URL } from "@/lib/site";
import { NOTA_CSP, PLATAFORMAS } from "@/lib/snippets";
import type { Informe } from "@/lib/chequeo";

type Falla = { ok: false; codigo: string; mensaje: string };

const COLOR_LETRA: Record<string, string> = {
  A: "bg-emerald-600",
  B: "bg-lime-600",
  C: "bg-yellow-500",
  D: "bg-orange-500",
  E: "bg-red-500",
  F: "bg-red-700",
};

const ETIQUETA = { bien: "Bien", mejorable: "Mejorable", falta: "Falta", na: "No aplica" } as const;
const ESTILO = {
  bien: "bg-emerald-100 text-emerald-800",
  mejorable: "bg-amber-100 text-amber-800",
  falta: "bg-red-100 text-red-800",
  na: "bg-slate-100 text-slate-600",
} as const;
const RIESGO = { alto: "Riesgo alto", medio: "Riesgo medio", bajo: "Riesgo bajo" } as const;

export function Tool() {
  const [url, setUrl] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [informe, setInforme] = useState<Informe | null>(null);
  const [plataforma, setPlataforma] = useState(PLATAFORMAS[0].id);
  const [copiado, setCopiado] = useState(false);

  async function analizar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInforme(null);
    if (!url.trim()) return setError("Escribí la dirección de un sitio, por ejemplo ejemplo.com.");
    setCargando(true);
    try {
      const r = await fetch("/api/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      const data = (await r.json()) as Informe | Falla;
      if (!data.ok) setError(data.mensaje);
      else {
        setInforme(data);
        trackEvent("tool_used");
      }
    } catch {
      setError("No pudimos completar la consulta. Revisá tu conexión y probá de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  const snippet = PLATAFORMAS.find((p) => p.id === plataforma) ?? PLATAFORMAS[0];

  async function copiar() {
    try {
      await navigator.clipboard.writeText(snippet.codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* ignorar */
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={analizar} className="card space-y-3">
        <label className="label" htmlFor="url">
          Dirección de tu sitio
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input id="url" className="input" inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder="ejemplo.com" value={url} onChange={(e) => setUrl(e.target.value)} />
          <button type="submit" className="btn shrink-0" disabled={cargando}>
            {cargando ? "Analizando…" : "Analizar"}
          </button>
        </div>
        <p className="muted">Hacemos una lectura pasiva de las cabeceras públicas, igual que un navegador. No atacamos ni escaneamos puertos, y no guardamos la dirección que consultás.</p>
      </form>

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {informe ? (
        <>
          <div className="card flex items-center gap-5">
            <div className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-5xl font-extrabold text-white ${COLOR_LETRA[informe.letra]}`} aria-label={`Nota ${informe.letra}`}>
              {informe.letra}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold text-slate-900">
                {informe.nota} / 100 <span className="text-sm font-normal text-slate-500">· respuesta {informe.status}</span>
              </p>
              <p className="truncate text-sm text-slate-600">{informe.urlFinal}</p>
              {informe.redirecciones.length ? <p className="muted">Siguió {informe.redirecciones.length} redirección(es).</p> : null}
            </div>
          </div>

          <div className="card">
            <h3 className="mb-3 font-semibold text-slate-900">Resultado por cabecera</h3>
            <ul className="divide-y divide-slate-100">
              {informe.items.map((i) => (
                <li key={i.id} className="py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900">{i.nombre}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ESTILO[i.estado]}`}>{ETIQUETA[i.estado]}</span>
                    <span className="text-xs text-slate-500">{RIESGO[i.riesgo]}</span>
                    <span className="ml-auto text-xs text-slate-500">
                      {i.estado === "na" ? "no cuenta" : `${i.puntos} de ${i.peso} pts`}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-700">{i.detalle}</p>
                  {i.estado !== "bien" && i.estado !== "na" ? <p className="mt-1 text-sm text-slate-500">Por qué importa: {i.porQueImporta}</p> : null}
                </li>
              ))}
            </ul>
            <Steps title="Cómo se calcula la nota" steps={informe.calculo.map((c) => ({ label: c }))} />
            <p className="muted mt-3">Cada cabecera suma su peso completo si está bien, la mitad si es mejorable y nada si falta. La nota es el porcentaje sobre los puntos que aplican. A desde 90, B desde 80, C desde 65, D desde 50, E desde 35.</p>
          </div>

          <div className="card">
            <h3 className="mb-3 font-semibold text-slate-900">Cómo arreglarlo</h3>
            <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Plataforma">
              {PLATAFORMAS.map((p) => (
                <button
                  key={p.id}
                  role="tab"
                  aria-selected={plataforma === p.id}
                  type="button"
                  onClick={() => setPlataforma(p.id)}
                  className={`rounded-full border px-3 py-1 text-sm ${plataforma === p.id ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"}`}
                >
                  {p.nombre}
                </button>
              ))}
            </div>
            <p className="muted mb-2">
              Archivo: <code>{snippet.archivo}</code>
            </p>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-900 p-3 text-xs text-slate-100">{snippet.codigo}</pre>
            <button type="button" className="btn-secondary mt-3" onClick={copiar}>
              {copiado ? "¡Copiado!" : "Copiar código"}
            </button>
            <p className="muted mt-3">{NOTA_CSP}</p>
          </div>

          <div className="card border-indigo-200 bg-indigo-50">
            <h3 className="font-semibold text-indigo-900">Esto es solo la superficie</h3>
            <p className="mt-1 text-sm text-indigo-900">
              Este chequeo mira únicamente las cabeceras que cualquiera puede ver. <strong>No</strong> detecta secretos o claves expuestas en el código, reglas de base de datos mal configuradas, autenticación débil ni permisos de más: justo los problemas más comunes en apps hechas con IA.
            </p>
            {WAITLIST_URL ? (
              <a className="btn mt-3" href={WAITLIST_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("pro_click")}>
                Quiero el auditor completo
              </a>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
