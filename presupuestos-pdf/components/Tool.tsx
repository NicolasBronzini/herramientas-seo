"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Steps } from "@/components/Steps";
import { trackEvent } from "@/lib/track";
import {
  aNumero,
  calcularTotales,
  datosIniciales,
  fechaLarga,
  formatoMoneda,
  itemVacio,
  siguienteNumero,
  type Datos,
  type Moneda,
} from "@/lib/presupuesto";

const CLAVE = "presupuestos-pdf:datos:v1";
const MAX_LOGO = 300 * 1024;

function Campo({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: "text" | "decimal" | "numeric";
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        className="input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function Tool() {
  const [d, setD] = useState<Datos>(datosIniciales);
  const [cargado, setCargado] = useState(false);
  const [errorLogo, setErrorLogo] = useState("");
  const [generando, setGenerando] = useState(false);
  const usado = useRef(false);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado) {
        const parsed = JSON.parse(guardado) as Datos;
        setD({ ...datosIniciales(), ...parsed, fecha: datosIniciales().fecha });
      }
    } catch {
      /* datos corruptos: se ignoran */
    }
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(d));
    } catch {
      /* almacenamiento lleno o bloqueado */
    }
  }, [d, cargado]);

  const t = useMemo(() => calcularTotales(d.items, d.ivaModo, d.ivaPct, d.moneda), [d.items, d.ivaModo, d.ivaPct, d.moneda]);
  const m = (n: number) => formatoMoneda(n, d.moneda);

  const setEmisor = (k: keyof Datos["emisor"], v: string) => setD((p) => ({ ...p, emisor: { ...p.emisor, [k]: v } }));
  const setCliente = (k: keyof Datos["cliente"], v: string) => setD((p) => ({ ...p, cliente: { ...p.cliente, [k]: v } }));
  const setItem = (id: string, k: "descripcion" | "cantidad" | "precio" | "descuento", v: string) =>
    setD((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, [k]: v } : it)) }));

  function subirLogo(file: File | undefined) {
    setErrorLogo("");
    if (!file) return;
    if (!/^image\/(png|jpe?g)$/.test(file.type)) {
      setErrorLogo("El logo debe ser una imagen PNG o JPG.");
      return;
    }
    if (file.size > MAX_LOGO) {
      setErrorLogo("El logo pesa demasiado: usá una imagen de hasta 300 KB.");
      return;
    }
    const r = new FileReader();
    r.onload = () => setEmisor("logo", String(r.result));
    r.readAsDataURL(file);
  }

  async function descargar() {
    setGenerando(true);
    try {
      const { descargarPdf } = await import("@/lib/pdf");
      await descargarPdf(d, true);
      if (!usado.current) {
        usado.current = true;
        trackEvent("tool_used");
      }
      setD((p) => ({ ...p, numero: siguienteNumero(p.numero) }));
    } finally {
      setGenerando(false);
    }
  }

  function borrarDatos() {
    if (!confirm("¿Borrar todos tus datos guardados en este navegador?")) return;
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      /* nada */
    }
    setD(datosIniciales());
  }

  return (
    <div className="space-y-5">
      <div className="card">
        <h3 className="mb-3 font-semibold text-slate-900">Tus datos</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="e-nombre" label="Nombre o razón social" value={d.emisor.nombre} onChange={(v) => setEmisor("nombre", v)} />
          <Campo id="e-cuit" label="CUIT (opcional)" value={d.emisor.cuit} onChange={(v) => setEmisor("cuit", v)} />
          <div className="sm:col-span-2">
            <label className="label" htmlFor="e-contacto">
              Contacto (email, teléfono, dirección)
            </label>
            <textarea id="e-contacto" className="input min-h-[64px]" value={d.emisor.contacto} onChange={(e) => setEmisor("contacto", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="logo">
              Logo (opcional, PNG o JPG de hasta 300 KB)
            </label>
            <input id="logo" type="file" accept="image/png,image/jpeg" onChange={(e) => subirLogo(e.target.files?.[0])} className="text-sm" />
            {errorLogo ? <p className="mt-1 text-sm text-red-600">{errorLogo}</p> : null}
            {d.emisor.logo ? (
              <div className="mt-2 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.emisor.logo} alt="Tu logo" className="h-12 rounded border border-slate-200 bg-white p-1" />
                <button type="button" className="btn-secondary" onClick={() => setEmisor("logo", "")}>
                  Quitar logo
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-3 font-semibold text-slate-900">Cliente y presupuesto</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo id="c-nombre" label="Nombre del cliente" value={d.cliente.nombre} onChange={(v) => setCliente("nombre", v)} />
          <Campo id="c-contacto" label="Contacto del cliente (opcional)" value={d.cliente.contacto} onChange={(v) => setCliente("contacto", v)} />
          <Campo id="numero" label="N° de presupuesto" value={d.numero} onChange={(v) => setD((p) => ({ ...p, numero: v }))} />
          <Campo id="fecha" type="date" label="Fecha" value={d.fecha} onChange={(v) => setD((p) => ({ ...p, fecha: v }))} />
          <Campo id="validez" inputMode="numeric" label="Validez (días)" value={d.validezDias} onChange={(v) => setD((p) => ({ ...p, validezDias: v.replace(/\D/g, "") }))} />
          <div>
            <label className="label" htmlFor="moneda">
              Moneda
            </label>
            <select id="moneda" className="input" value={d.moneda} onChange={(e) => setD((p) => ({ ...p, moneda: e.target.value as Moneda }))}>
              <option value="ARS">Pesos argentinos (ARS)</option>
              <option value="USD">Dólares (USD)</option>
              <option value="EUR">Euros (EUR)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-3 font-semibold text-slate-900">Ítems</h3>
        <div className="space-y-3">
          {d.items.map((it, i) => (
            <div key={it.id} className="rounded-xl border border-slate-200 p-3">
              <div className="grid gap-3 sm:grid-cols-[1fr_80px_130px_80px]">
                <div>
                  <label className="label" htmlFor={`desc-${it.id}`}>
                    Descripción
                  </label>
                  <input id={`desc-${it.id}`} className="input" value={it.descripcion} placeholder={`Ítem ${i + 1}`} onChange={(e) => setItem(it.id, "descripcion", e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor={`cant-${it.id}`}>
                    Cant.
                  </label>
                  <input id={`cant-${it.id}`} className="input" inputMode="decimal" value={it.cantidad} onChange={(e) => setItem(it.id, "cantidad", e.target.value.replace(/[^\d.,]/g, ""))} />
                </div>
                <div>
                  <label className="label" htmlFor={`prec-${it.id}`}>
                    Precio unitario
                  </label>
                  <input id={`prec-${it.id}`} className="input" inputMode="decimal" value={it.precio} onChange={(e) => setItem(it.id, "precio", e.target.value.replace(/[^\d.,]/g, ""))} />
                </div>
                <div>
                  <label className="label" htmlFor={`dto-${it.id}`}>
                    Desc. %
                  </label>
                  <input id={`dto-${it.id}`} className="input" inputMode="decimal" value={it.descuento} onChange={(e) => setItem(it.id, "descuento", e.target.value.replace(/[^\d.,]/g, ""))} />
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-slate-600">
                  Importe: <strong className="text-slate-900">{m(t.lineas[i]?.neto ?? 0)}</strong>
                </span>
                {d.items.length > 1 ? (
                  <button type="button" className="text-red-600 hover:underline" onClick={() => setD((p) => ({ ...p, items: p.items.filter((x) => x.id !== it.id) }))}>
                    Quitar ítem
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <button type="button" className="btn-secondary mt-3" onClick={() => setD((p) => ({ ...p, items: [...p.items, itemVacio()] }))}>
          + Agregar ítem
        </button>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="iva-modo">
              IVA
            </label>
            <select id="iva-modo" className="input" value={d.ivaModo} onChange={(e) => setD((p) => ({ ...p, ivaModo: e.target.value as "no" | "discrimina" }))}>
              <option value="no">No discriminar IVA</option>
              <option value="discrimina">Discriminar IVA</option>
            </select>
          </div>
          {d.ivaModo === "discrimina" ? (
            <Campo id="iva-pct" inputMode="decimal" label="Alícuota de IVA (%)" value={d.ivaPct} onChange={(v) => setD((p) => ({ ...p, ivaPct: v.replace(/[^\d.,]/g, "") }))} />
          ) : null}
        </div>
      </div>

      <div className="card">
        <h3 className="mb-3 font-semibold text-slate-900">Notas y condiciones</h3>
        <div className="grid gap-4">
          <div>
            <label className="label" htmlFor="notas">
              Notas (opcional)
            </label>
            <textarea id="notas" className="input min-h-[64px]" value={d.notas} onChange={(e) => setD((p) => ({ ...p, notas: e.target.value }))} />
          </div>
          <div>
            <label className="label" htmlFor="cond">
              Condiciones de pago
            </label>
            <textarea id="cond" className="input min-h-[64px]" value={d.condiciones} onChange={(e) => setD((p) => ({ ...p, condiciones: e.target.value }))} />
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-3 font-semibold text-slate-900">Vista previa</h3>
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm shadow-inner">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {d.emisor.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.emisor.logo} alt="" className="h-12 max-w-[120px] object-contain" />
              ) : null}
              <div>
                <p className="text-base font-bold text-slate-900">{d.emisor.nombre || "Tu nombre o empresa"}</p>
                {d.emisor.cuit ? <p className="text-slate-500">CUIT: {d.emisor.cuit}</p> : null}
                <p className="whitespace-pre-line text-slate-500">{d.emisor.contacto}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-slate-900">PRESUPUESTO</p>
              <p className="text-slate-600">N° {d.numero}</p>
              <p className="text-slate-600">Fecha: {fechaLarga(d.fecha)}</p>
              {aNumero(d.validezDias) > 0 ? <p className="text-slate-600">Válido por {aNumero(d.validezDias)} días</p> : null}
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold uppercase text-slate-400">Para</p>
          <p className="font-semibold text-slate-900">{d.cliente.nombre || "Cliente"}</p>
          <p className="text-slate-500">{d.cliente.contacto}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-indigo-600 text-white">
                  <th className="px-2 py-1.5">Descripción</th>
                  <th className="px-2 py-1.5 text-right">Cant.</th>
                  <th className="px-2 py-1.5 text-right">Precio</th>
                  <th className="px-2 py-1.5 text-right">Importe</th>
                </tr>
              </thead>
              <tbody>
                {d.items.map((it, i) => (
                  <tr key={it.id} className="border-b border-slate-100">
                    <td className="px-2 py-1.5">{it.descripcion || `Ítem ${i + 1}`}</td>
                    <td className="px-2 py-1.5 text-right">{aNumero(it.cantidad)}</td>
                    <td className="px-2 py-1.5 text-right">{m(aNumero(it.precio))}</td>
                    <td className="px-2 py-1.5 text-right">{m(t.lineas[i]?.neto ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 ml-auto max-w-[260px] space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{m(t.subtotal)}</span>
            </div>
            {d.ivaModo === "discrimina" ? (
              <div className="flex justify-between">
                <span>IVA ({aNumero(d.ivaPct)}%)</span>
                <span>{m(t.iva)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-slate-200 pt-1 text-base font-bold text-slate-900">
              <span>TOTAL</span>
              <span aria-live="polite">{m(t.total)}</span>
            </div>
          </div>
          {d.notas ? <p className="mt-4 whitespace-pre-line text-slate-600">{d.notas}</p> : null}
          {d.condiciones ? <p className="mt-2 whitespace-pre-line text-slate-600">{d.condiciones}</p> : null}
        </div>

        <Steps title="Cómo se calculó el total" steps={t.steps} />

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="btn" onClick={descargar} disabled={generando}>
            {generando ? "Generando…" : "Descargar PDF"}
          </button>
          <button type="button" className="btn-secondary" onClick={borrarDatos}>
            Borrar mis datos
          </button>
        </div>
        <p className="muted mt-3">
          Tus datos se guardan solo en este navegador. Este documento es un presupuesto: no reemplaza una factura electrónica emitida por ARCA.
        </p>
      </div>
    </div>
  );
}
