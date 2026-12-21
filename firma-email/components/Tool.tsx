"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/track";
import { datosIniciales, ejemplo, generarHtml, type DatosFirma, type Plantilla } from "@/lib/firma";

const CLAVE = "firma-email:datos:v1";

function Campo({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Tool() {
  const [d, setD] = useState<DatosFirma>(ejemplo);
  const [cargado, setCargado] = useState(false);
  const [aviso, setAviso] = useState("");
  const usado = useRef(false);

  useEffect(() => {
    try {
      const g = localStorage.getItem(CLAVE);
      if (g) setD({ ...datosIniciales(), ...(JSON.parse(g) as DatosFirma) });
    } catch {
      /* ignorar */
    }
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(d));
    } catch {
      /* ignorar */
    }
  }, [d, cargado]);

  const html = useMemo(() => generarHtml(d), [d]);
  const set = <K extends keyof DatosFirma>(k: K, v: DatosFirma[K]) => setD((p) => ({ ...p, [k]: v }));

  function marcarUso() {
    if (!usado.current) {
      usado.current = true;
      trackEvent("tool_used");
    }
  }

  function mostrarAviso(t: string) {
    setAviso(t);
    window.setTimeout(() => setAviso(""), 3500);
  }

  async function copiarEnriquecido() {
    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        const item = new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([html], { type: "text/plain" }),
        });
        await navigator.clipboard.write([item]);
        mostrarAviso("Firma copiada. Pegala en la configuración de firma de tu correo.");
        marcarUso();
        return;
      }
      throw new Error("sin ClipboardItem");
    } catch {
      // Alternativa: seleccionar la vista previa y copiar
      const nodo = document.getElementById("firma-preview");
      if (nodo) {
        const rango = document.createRange();
        rango.selectNodeContents(nodo);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(rango);
        const ok = document.execCommand("copy");
        sel?.removeAllRanges();
        if (ok) {
          mostrarAviso("Firma copiada. Pegala en la configuración de firma de tu correo.");
          marcarUso();
          return;
        }
      }
      mostrarAviso("No se pudo copiar. Usá «Copiar HTML» o seleccioná la vista previa a mano.");
    }
  }

  async function copiarHtml() {
    try {
      await navigator.clipboard.writeText(html);
      mostrarAviso("Código HTML copiado.");
      marcarUso();
    } catch {
      mostrarAviso("No se pudo copiar el código. Seleccionalo y copialo a mano.");
    }
  }

  const plantillas: { id: Plantilla; nombre: string }[] = [
    { id: "clasica", nombre: "Clásica (logo a la izquierda)" },
    { id: "moderna", nombre: "Moderna (logo arriba)" },
    { id: "minimal", nombre: "Minimalista (solo texto)" },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card space-y-4">
        <h3 className="font-semibold text-slate-900">Tus datos</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="nombre" label="Nombre" value={d.nombre} onChange={(v) => set("nombre", v)} />
          <Campo id="cargo" label="Cargo" value={d.cargo} onChange={(v) => set("cargo", v)} />
          <Campo id="empresa" label="Empresa" value={d.empresa} onChange={(v) => set("empresa", v)} />
          <Campo id="tel" label="Teléfono" value={d.telefono} onChange={(v) => set("telefono", v)} />
          <Campo id="email" label="Email" value={d.email} onChange={(v) => set("email", v)} />
          <Campo id="web" label="Sitio web" value={d.web} onChange={(v) => set("web", v)} />
          <div className="sm:col-span-2">
            <Campo id="dir" label="Dirección (opcional)" value={d.direccion} onChange={(v) => set("direccion", v)} />
          </div>
          <div className="sm:col-span-2">
            <Campo
              id="logo"
              label="URL del logo (imagen pública, PNG o JPG)"
              placeholder="https://tusitio.com/logo.png"
              value={d.logoUrl}
              onChange={(v) => set("logoUrl", v)}
            />
            <p className="muted mt-1">Tiene que estar online: los correos no muestran imágenes incrustadas.</p>
          </div>
          <Campo id="li" label="LinkedIn (usuario o URL)" value={d.linkedin} onChange={(v) => set("linkedin", v)} />
          <Campo id="ig" label="Instagram (usuario o URL)" value={d.instagram} onChange={(v) => set("instagram", v)} />
          <Campo id="tw" label="X / Twitter (usuario o URL)" value={d.twitter} onChange={(v) => set("twitter", v)} />
          <Campo id="wa" label="WhatsApp (con código de país)" value={d.whatsapp} onChange={(v) => set("whatsapp", v)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="plantilla">
              Plantilla
            </label>
            <select id="plantilla" className="input" value={d.plantilla} onChange={(e) => set("plantilla", e.target.value as Plantilla)}>
              {plantillas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="color">
              Color de acento
            </label>
            <input id="color" type="color" className="h-10 w-full rounded-xl border border-slate-300 bg-white p-1" value={d.color} onChange={(e) => set("color", e.target.value)} />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={() => setD(ejemplo())}>
            Cargar ejemplo
          </button>
          <button type="button" className="btn-secondary" onClick={() => setD(datosIniciales())}>
            Vaciar
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Vista previa</h3>
            <div className="flex gap-1 rounded-xl border border-slate-200 p-1 text-sm" role="group" aria-label="Modo de la vista previa">
              {(["claro", "oscuro"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={d.tema === t}
                  onClick={() => set("tema", t)}
                  className={`rounded-lg px-3 py-1 ${d.tema === t ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                >
                  {t === "claro" ? "Claro" : "Oscuro"}
                </button>
              ))}
            </div>
          </div>
          <div className={`overflow-x-auto rounded-xl border border-slate-200 p-4 ${d.tema === "oscuro" ? "bg-gray-900" : "bg-white"}`}>
            <p className={`mb-3 text-sm ${d.tema === "oscuro" ? "text-gray-400" : "text-slate-400"}`}>Saludos,</p>
            <div id="firma-preview" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={copiarEnriquecido}>
              Copiar firma
            </button>
            <button type="button" className="btn-secondary" onClick={copiarHtml}>
              Copiar HTML
            </button>
          </div>
          <p role="status" aria-live="polite" className="mt-2 min-h-[1.25rem] text-sm text-emerald-700">
            {aviso}
          </p>
        </div>

        <div className="card text-sm text-slate-700">
          <h3 className="mb-2 font-semibold text-slate-900">Cómo pegarla</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Gmail:</strong> Configuración → Ver todos los ajustes → Firma → Crear nueva → pegá con Ctrl+V.
            </li>
            <li>
              <strong>Outlook:</strong> Archivo → Opciones → Correo → Firmas → Nueva → pegá con Ctrl+V.
            </li>
            <li>
              <strong>Apple Mail:</strong> Ajustes → Firmas → Nueva → desactivá «Usar siempre la fuente del mensaje» y pegá.
            </li>
          </ul>
          <details className="mt-3">
            <summary className="cursor-pointer font-medium text-slate-900">Ver código HTML</summary>
            <pre className="mt-2 max-h-56 overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100 whitespace-pre-wrap break-all">{html}</pre>
          </details>
        </div>
      </div>
    </div>
  );
}
