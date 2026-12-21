"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Steps } from "@/components/Steps";
import { trackEvent } from "@/lib/track";
import {
  EJEMPLOS_BULLETS,
  ORDEN_INICIAL,
  TITULOS,
  VERBOS_ACCION,
  bulletsDe,
  chequearAts,
  cvEjemplo,
  cvVacio,
  eduVacia,
  expVacia,
  importarCv,
  lineasDe,
  proyVacio,
  seccionVacia,
  seccionVisible,
  type CV,
  type Plantilla,
  type SeccionId,
} from "@/lib/cv";

const CLAVE = "cv-ats:cv:v1";

function Campo({ id, label, value, onChange, placeholder, type = "text" }: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input id={id} type={type} className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Area({ id, label, value, onChange, placeholder, filas = 3 }: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; filas?: number }) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <textarea id={id} rows={filas} className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Vista({ cv }: { cv: CV }) {
  const sec = (s: SeccionId) => seccionVisible(cv, s) && !seccionVacia(cv, s);
  const centrado = cv.plantilla === "clasica";
  const color = cv.plantilla === "moderna" ? "text-blue-800" : "text-slate-900";
  const comp = cv.plantilla === "compacta";
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-inner ${comp ? "text-[12px] leading-snug" : "text-[13px] leading-relaxed"}`} style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
      <div className={centrado ? "text-center" : ""}>
        <p className={`font-bold ${color} ${comp ? "text-xl" : "text-2xl"}`}>{cv.nombre || "Tu nombre"}</p>
        {cv.titular ? <p className="text-slate-600">{cv.titular}</p> : null}
        <p className="text-slate-600">{[cv.email, cv.telefono, cv.ubicacion, cv.linkedin, cv.web].filter(Boolean).join("  |  ")}</p>
      </div>
      {cv.orden.map((s) =>
        sec(s) ? (
          <section key={s} className="mt-3">
            <h4 className={`border-b pb-0.5 text-[12px] font-bold uppercase tracking-wide ${color} ${cv.plantilla === "moderna" ? "border-blue-800" : "border-slate-800"}`}>{TITULOS[s]}</h4>
            {s === "resumen" ? <p className="mt-1">{cv.resumen}</p> : null}
            {s === "experiencia"
              ? cv.experiencia
                  .filter((e) => e.puesto || e.empresa)
                  .map((e) => (
                    <div key={e.id} className="mt-1.5">
                      <p className="flex justify-between gap-2 font-bold">
                        <span>{[e.puesto, e.empresa].filter(Boolean).join(" – ")}</span>
                        <span className="shrink-0 font-normal text-slate-600">{[e.desde, e.hasta].filter(Boolean).join(" – ")}</span>
                      </p>
                      <ul className="list-disc pl-5">
                        {bulletsDe(e.bullets).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))
              : null}
            {s === "educacion"
              ? cv.educacion
                  .filter((e) => e.titulo || e.institucion)
                  .map((e) => (
                    <p key={e.id} className="mt-1 flex justify-between gap-2 font-bold">
                      <span>{[e.titulo, e.institucion].filter(Boolean).join(" – ")}</span>
                      <span className="shrink-0 font-normal text-slate-600">{[e.desde, e.hasta].filter(Boolean).join(" – ")}</span>
                    </p>
                  ))
              : null}
            {s === "habilidades" ? <p className="mt-1">{lineasDe(cv.habilidades).join("  •  ")}</p> : null}
            {s === "idiomas" ? <p className="mt-1">{cv.idiomas.split(/\r?\n/).filter((l) => l.trim()).join("  •  ")}</p> : null}
            {s === "certificaciones" ? (
              <ul className="mt-1 list-disc pl-5">
                {cv.certificaciones.split(/\r?\n/).filter((l) => l.trim()).map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            ) : null}
            {s === "proyectos"
              ? cv.proyectos
                  .filter((p) => p.nombre || p.descripcion)
                  .map((p) => (
                    <div key={p.id} className="mt-1">
                      <p className="font-bold">{p.nombre}</p>
                      <p>{p.descripcion}</p>
                    </div>
                  ))
              : null}
          </section>
        ) : null
      )}
    </div>
  );
}

export function Tool() {
  const [cv, setCv] = useState<CV>(cvEjemplo);
  const [cargado, setCargado] = useState(false);
  const [error, setError] = useState("");
  const [generando, setGenerando] = useState(false);
  const usado = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const g = localStorage.getItem(CLAVE);
      if (g) setCv(importarCv(g));
    } catch {
      /* ignorar */
    }
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(cv));
    } catch {
      /* ignorar */
    }
  }, [cv, cargado]);

  const ats = useMemo(() => chequearAts(cv), [cv]);
  const set = <K extends keyof CV>(k: K, v: CV[K]) => setCv((p) => ({ ...p, [k]: v }));

  const setExp = (id: string, k: "puesto" | "empresa" | "desde" | "hasta" | "bullets", v: string) => setCv((p) => ({ ...p, experiencia: p.experiencia.map((e) => (e.id === id ? { ...e, [k]: v } : e)) }));
  const setEdu = (id: string, k: "titulo" | "institucion" | "desde" | "hasta", v: string) => setCv((p) => ({ ...p, educacion: p.educacion.map((e) => (e.id === id ? { ...e, [k]: v } : e)) }));
  const setProy = (id: string, k: "nombre" | "descripcion", v: string) => setCv((p) => ({ ...p, proyectos: p.proyectos.map((e) => (e.id === id ? { ...e, [k]: v } : e)) }));

  function mover(s: SeccionId, delta: number) {
    setCv((p) => {
      const i = p.orden.indexOf(s);
      const j = i + delta;
      if (j < 0 || j >= p.orden.length) return p;
      const o = [...p.orden];
      [o[i], o[j]] = [o[j], o[i]];
      return { ...p, orden: o };
    });
  }
  function alternar(s: SeccionId) {
    setCv((p) => ({ ...p, ocultas: p.ocultas.includes(s) ? p.ocultas.filter((x) => x !== s) : [...p.ocultas, s] }));
  }

  async function descargar() {
    setError("");
    setGenerando(true);
    try {
      const { generarPdfCv } = await import("@/lib/cvpdf");
      const doc = await generarPdfCv(cv, true);
      const nombre = (cv.nombre || "cv").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
      doc.save(`cv-${nombre || "mi-cv"}.pdf`);
      if (!usado.current) {
        usado.current = true;
        trackEvent("tool_used");
      }
    } catch {
      setError("No se pudo generar el PDF. Probá de nuevo.");
    } finally {
      setGenerando(false);
    }
  }

  function exportar() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(cv, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "mi-cv.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function importar(f: File | undefined) {
    setError("");
    if (!f) return;
    try {
      setCv(importarCv(await f.text()));
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo importar el archivo.");
    }
  }

  function borrar() {
    if (!confirm("¿Borrar tu CV guardado en este navegador?")) return;
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      /* ignorar */
    }
    setCv(cvVacio());
  }

  const colorPuntaje = ats.puntaje >= 80 ? "text-emerald-700" : ats.puntaje >= 50 ? "text-amber-700" : "text-red-700";

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="card space-y-3">
          <h3 className="font-semibold text-slate-900">Plantilla</h3>
          <select aria-label="Plantilla" className="input" value={cv.plantilla} onChange={(e) => set("plantilla", e.target.value as Plantilla)}>
            <option value="clasica">Clásica (centrada, líneas finas)</option>
            <option value="moderna">Moderna sobria (acento azul)</option>
            <option value="compacta">Compacta (más contenido por página)</option>
          </select>
          <p className="muted">Las tres usan una sola columna, sin tablas ni íconos y con texto real en el PDF.</p>
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-slate-900">Datos de contacto</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo id="nombre" label="Nombre completo" value={cv.nombre} onChange={(v) => set("nombre", v)} />
            <Campo id="titular" label="Título profesional" value={cv.titular} onChange={(v) => set("titular", v)} />
            <Campo id="email" label="Email" type="email" value={cv.email} onChange={(v) => set("email", v)} />
            <Campo id="tel" label="Teléfono" value={cv.telefono} onChange={(v) => set("telefono", v)} />
            <Campo id="ubi" label="Ubicación" value={cv.ubicacion} onChange={(v) => set("ubicacion", v)} />
            <Campo id="li" label="LinkedIn" value={cv.linkedin} onChange={(v) => set("linkedin", v)} />
            <Campo id="web" label="Sitio web o portfolio" value={cv.web} onChange={(v) => set("web", v)} />
          </div>
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-slate-900">Resumen profesional</h3>
          <Area id="resumen" label="2 a 4 líneas sobre vos" value={cv.resumen} onChange={(v) => set("resumen", v)} />
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-slate-900">Experiencia</h3>
          {cv.experiencia.map((e) => (
            <div key={e.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <Campo id={`p-${e.id}`} label="Puesto" value={e.puesto} onChange={(v) => setExp(e.id, "puesto", v)} />
                <Campo id={`em-${e.id}`} label="Empresa" value={e.empresa} onChange={(v) => setExp(e.id, "empresa", v)} />
                <Campo id={`d-${e.id}`} label="Desde (MM/AAAA)" value={e.desde} onChange={(v) => setExp(e.id, "desde", v)} />
                <Campo id={`h-${e.id}`} label="Hasta (MM/AAAA o Actualidad)" value={e.hasta} onChange={(v) => setExp(e.id, "hasta", v)} />
              </div>
              <Area id={`b-${e.id}`} label="Logros (uno por línea)" value={e.bullets} onChange={(v) => setExp(e.id, "bullets", v)} filas={4} placeholder="Reduje el tiempo de entrega un 20%" />
              <button type="button" className="text-sm text-red-600 hover:underline" onClick={() => setCv((p) => ({ ...p, experiencia: p.experiencia.filter((x) => x.id !== e.id) }))}>
                Quitar experiencia
              </button>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={() => setCv((p) => ({ ...p, experiencia: [...p.experiencia, expVacia()] }))}>
            + Agregar experiencia
          </button>
          <details>
            <summary className="cursor-pointer text-sm font-medium text-indigo-700">Ayudas de redacción</summary>
            <div className="mt-2 space-y-3 text-sm text-slate-700">
              <p>
                <strong>Verbos para empezar un logro:</strong> {VERBOS_ACCION.join(", ")}.
              </p>
              {EJEMPLOS_BULLETS.map((g) => (
                <div key={g.rol}>
                  <p className="font-medium text-slate-900">{g.rol}</p>
                  <ul className="list-disc pl-5">
                    {g.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-slate-900">Educación</h3>
          {cv.educacion.map((e) => (
            <div key={e.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
              <div className="grid gap-2 sm:grid-cols-2">
                <Campo id={`t-${e.id}`} label="Título" value={e.titulo} onChange={(v) => setEdu(e.id, "titulo", v)} />
                <Campo id={`i-${e.id}`} label="Institución" value={e.institucion} onChange={(v) => setEdu(e.id, "institucion", v)} />
                <Campo id={`ed-${e.id}`} label="Desde" value={e.desde} onChange={(v) => setEdu(e.id, "desde", v)} />
                <Campo id={`eh-${e.id}`} label="Hasta" value={e.hasta} onChange={(v) => setEdu(e.id, "hasta", v)} />
              </div>
              <button type="button" className="text-sm text-red-600 hover:underline" onClick={() => setCv((p) => ({ ...p, educacion: p.educacion.filter((x) => x.id !== e.id) }))}>
                Quitar
              </button>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={() => setCv((p) => ({ ...p, educacion: [...p.educacion, eduVacia()] }))}>
            + Agregar estudio
          </button>
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-slate-900">Habilidades, idiomas y certificaciones</h3>
          <Area id="hab" label="Habilidades (separadas por coma)" value={cv.habilidades} onChange={(v) => set("habilidades", v)} />
          <Area id="idi" label="Idiomas (uno por línea)" value={cv.idiomas} onChange={(v) => set("idiomas", v)} />
          <Area id="cert" label="Certificaciones (una por línea)" value={cv.certificaciones} onChange={(v) => set("certificaciones", v)} />
        </div>

        <div className="card space-y-3">
          <h3 className="font-semibold text-slate-900">Proyectos</h3>
          {cv.proyectos.map((p) => (
            <div key={p.id} className="space-y-2 rounded-xl border border-slate-200 p-3">
              <Campo id={`pn-${p.id}`} label="Nombre" value={p.nombre} onChange={(v) => setProy(p.id, "nombre", v)} />
              <Area id={`pd-${p.id}`} label="Descripción" value={p.descripcion} onChange={(v) => setProy(p.id, "descripcion", v)} />
              <button type="button" className="text-sm text-red-600 hover:underline" onClick={() => setCv((x) => ({ ...x, proyectos: x.proyectos.filter((q) => q.id !== p.id) }))}>
                Quitar proyecto
              </button>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={() => setCv((p) => ({ ...p, proyectos: [...p.proyectos, proyVacio()], ocultas: p.ocultas.filter((s) => s !== "proyectos") }))}>
            + Agregar proyecto
          </button>
        </div>

        <div className="card">
          <h3 className="mb-2 font-semibold text-slate-900">Orden y secciones</h3>
          <ul className="space-y-1.5 text-sm">
            {cv.orden.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <label className="flex flex-1 items-center gap-2">
                  <input type="checkbox" checked={seccionVisible(cv, s)} onChange={() => alternar(s)} /> {TITULOS[s]}
                </label>
                <button type="button" aria-label={`Subir ${TITULOS[s]}`} className="btn-secondary !px-2 !py-0.5" disabled={i === 0} onClick={() => mover(s, -1)}>
                  ↑
                </button>
                <button type="button" aria-label={`Bajar ${TITULOS[s]}`} className="btn-secondary !px-2 !py-0.5" disabled={i === cv.orden.length - 1} onClick={() => mover(s, 1)}>
                  ↓
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-4">
        <div className="lg:sticky lg:top-4 space-y-4">
          <div className="card">
            <div className="flex items-baseline justify-between">
              <h3 className="font-semibold text-slate-900">Chequeo ATS</h3>
              <p className={`text-3xl font-bold ${colorPuntaje}`} aria-live="polite">
                {ats.puntaje}
                <span className="text-base font-normal text-slate-500"> / 100</span>
              </p>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {ats.chequeos
                .filter((c) => c.peso > 0)
                .map((c) => (
                  <li key={c.id} className="flex gap-2">
                    <span aria-hidden>{c.cumplido >= 1 ? "✅" : c.cumplido > 0 ? "🟡" : "❌"}</span>
                    <span>
                      <span className="font-medium text-slate-900">{c.titulo}.</span> <span className="text-slate-600">{c.detalle}</span>
                      {c.cumplido < 1 ? <span className="block text-indigo-700">Qué hacer: {c.consejo}</span> : null}
                    </span>
                  </li>
                ))}
            </ul>
            <Steps title="Cómo se calcula el puntaje" steps={ats.pasos} />
          </div>

          <div className="card">
            <h3 className="mb-3 font-semibold text-slate-900">Vista previa</h3>
            <Vista cv={cv} />
            {error ? (
              <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn" onClick={descargar} disabled={generando}>
                {generando ? "Generando…" : "Descargar PDF"}
              </button>
              <button type="button" className="btn-secondary" onClick={exportar}>
                Exportar JSON
              </button>
              <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>
                Importar JSON
              </button>
              <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Importar CV desde JSON" onChange={(e) => { importar(e.target.files?.[0]); e.target.value = ""; }} />
              <button type="button" className="btn-secondary" onClick={() => setCv(cvEjemplo())}>
                Cargar ejemplo
              </button>
              <button type="button" className="btn-secondary" onClick={borrar}>
                Borrar mis datos
              </button>
            </div>
            <p className="muted mt-3">Tu CV se guarda solo en este navegador. Sin foto: la mayoría de los ATS y de las empresas hispanohablantes no la requieren.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
