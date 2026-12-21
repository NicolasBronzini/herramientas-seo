"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Steps } from "@/components/Steps";
import { trackEvent } from "@/lib/track";
import { calcularIndemnizacion } from "@/lib/indemnizacion";
import { ars } from "@/lib/format";

/** Convierte "1.234.567,89" o "1234567.89" en número. */
function aNumero(s: string): number {
  if (!s) return NaN;
  const limpio = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  return Number(limpio);
}

export function Tool() {
  const [ingreso, setIngreso] = useState("");
  const [egreso, setEgreso] = useState("");
  const [sueldo, setSueldo] = useState("");
  const [tope, setTope] = useState("");
  const [preaviso, setPreaviso] = useState<"no" | "si">("no");
  const [gozadas, setGozadas] = useState("0");
  const [incluirMes, setIncluirMes] = useState(true);
  const usado = useRef(false);

  const r = useMemo(() => {
    if (!ingreso || !egreso || !sueldo) return null;
    return calcularIndemnizacion({
      ingreso,
      egreso,
      mejorSueldo: aNumero(sueldo),
      tope: tope ? aNumero(tope) : undefined,
      preavisoOtorgado: preaviso === "si",
      vacacionesGozadas: aNumero(gozadas || "0") || 0,
      incluirDiasDelMes: incluirMes,
    });
  }, [ingreso, egreso, sueldo, tope, preaviso, gozadas, incluirMes]);

  useEffect(() => {
    if (r && r.ok && !usado.current) {
      usado.current = true;
      trackEvent("tool_used");
    }
  }, [r]);

  return (
    <div className="card">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ingreso">
            Fecha de ingreso
          </label>
          <input id="ingreso" type="date" className="input" value={ingreso} onChange={(e) => setIngreso(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="egreso">
            Fecha del despido
          </label>
          <input id="egreso" type="date" className="input" value={egreso} onChange={(e) => setEgreso(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="sueldo">
            Mejor remuneración mensual ($)
          </label>
          <input
            id="sueldo"
            className="input"
            inputMode="decimal"
            placeholder="Ej: 1200000"
            value={sueldo}
            onChange={(e) => setSueldo(e.target.value.replace(/[^\d.,]/g, ""))}
          />
          <p className="muted mt-1">La más alta del último año, normal y habitual.</p>
        </div>
        <div>
          <label className="label" htmlFor="tope">
            Tope indemnizatorio de tu convenio ($, opcional)
          </label>
          <input
            id="tope"
            className="input"
            inputMode="decimal"
            placeholder="Dejalo vacío si no lo conocés"
            value={tope}
            onChange={(e) => setTope(e.target.value.replace(/[^\d.,]/g, ""))}
          />
        </div>
        <div>
          <label className="label" htmlFor="preaviso">
            ¿Te dieron el preaviso trabajado?
          </label>
          <select id="preaviso" className="input" value={preaviso} onChange={(e) => setPreaviso(e.target.value as "no" | "si")}>
            <option value="no">No, fue sin preaviso</option>
            <option value="si">Sí, lo trabajé</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="gozadas">
            Días de vacaciones ya gozados este año
          </label>
          <input
            id="gozadas"
            className="input"
            inputMode="decimal"
            value={gozadas}
            onChange={(e) => setGozadas(e.target.value.replace(/[^\d.,]/g, ""))}
          />
        </div>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={incluirMes} onChange={(e) => setIncluirMes(e.target.checked)} className="h-4 w-4 rounded border-slate-300" />
        Incluir los días trabajados del mes del despido (si todavía no te los pagaron)
      </label>

      {r && !r.ok ? <p className="mt-4 text-sm text-red-600">{r.error}</p> : null}
      {r && r.ok ? (
        <div className="mt-6">
          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="muted">Total estimado (bruto)</p>
            <p className="text-3xl font-bold text-indigo-700" aria-live="polite">
              {ars(r.total)}
            </p>
            <p className="muted mt-1">
              Antigüedad: {r.antiguedad} · Años a indemnizar: {r.anosIndemnizables}
            </p>
          </div>

          {r.avisos.map((a) => (
            <p key={a} className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              {a}
            </p>
          ))}

          <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {r.rubros.map((x) => (
              <div key={x.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{x.titulo}</p>
                  <p className="muted">{x.articulo}</p>
                </div>
                <p className="font-semibold text-slate-900">{ars(x.monto)}</p>
              </div>
            ))}
            <div className="flex items-center justify-between bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900">
              <span>Total</span>
              <span>{ars(r.total)}</span>
            </div>
          </div>

          <h3 className="mt-6 text-base font-semibold text-slate-900">Paso a paso de cada rubro</h3>
          {r.rubros.map((x) => (
            <Steps key={x.id} title={`${x.titulo} · ${ars(x.monto)}`} steps={x.steps} />
          ))}
        </div>
      ) : null}
      <p className="muted mt-5">
        Estimación orientativa. No reemplaza el asesoramiento legal: verificá la normativa vigente y consultá con un abogado
        laboral o con tu sindicato.
      </p>
    </div>
  );
}
