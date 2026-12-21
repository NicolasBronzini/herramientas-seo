"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Steps } from "@/components/Steps";
import { trackEvent } from "@/lib/track";
import { calcularSAC, calcularVacaciones } from "@/lib/aguinaldo";
import { ars } from "@/lib/format";

function Num({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="input"
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))}
      />
      {hint ? <p className="muted mt-1">{hint}</p> : null}
    </div>
  );
}

/** Convierte "1.234.567,89" o "1234567.89" en número. */
function aNumero(s: string): number {
  if (!s) return NaN;
  const limpio = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  return Number(limpio);
}

export function Tool() {
  const anioActual = new Date().getFullYear();
  const [pestana, setPestana] = useState<"sac" | "vac">("sac");
  const usado = useRef(false);

  // Aguinaldo
  const [sueldo, setSueldo] = useState("");
  const [anio, setAnio] = useState(String(anioActual));
  const [semestre, setSemestre] = useState<"1" | "2">(new Date().getMonth() < 6 ? "1" : "2");
  const [ingreso, setIngreso] = useState("");
  const [desc, setDesc] = useState("17");

  // Vacaciones
  const [vIngreso, setVIngreso] = useState("");
  const [vAnio, setVAnio] = useState(String(anioActual));
  const [vSueldo, setVSueldo] = useState("");

  const sac = useMemo(
    () =>
      sueldo
        ? calcularSAC({
            mejorSueldo: aNumero(sueldo),
            anio: Number(anio),
            semestre: Number(semestre) as 1 | 2,
            ingreso: ingreso || undefined,
            descuentoPct: aNumero(desc || "0"),
          })
        : null,
    [sueldo, anio, semestre, ingreso, desc],
  );

  const vac = useMemo(
    () =>
      vIngreso && vSueldo
        ? calcularVacaciones({ ingreso: vIngreso, anio: Number(vAnio), sueldo: aNumero(vSueldo) })
        : null,
    [vIngreso, vAnio, vSueldo],
  );

  useEffect(() => {
    if (((sac && sac.ok) || (vac && vac.ok)) && !usado.current) {
      usado.current = true;
      trackEvent("tool_used");
    }
  }, [sac, vac]);

  return (
    <div className="card">
      <div role="tablist" className="mb-5 inline-flex rounded-xl bg-slate-100 p-1">
        {(["sac", "vac"] as const).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={pestana === p}
            onClick={() => setPestana(p)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              pestana === p ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {p === "sac" ? "Aguinaldo (SAC)" : "Vacaciones"}
          </button>
        ))}
      </div>

      {pestana === "sac" ? (
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Num
              id="sueldo"
              label="Mejor remuneración mensual del semestre ($)"
              value={sueldo}
              onChange={setSueldo}
              placeholder="Ej: 850000"
              hint="La más alta del semestre, normal y habitual."
            />
            <div>
              <label className="label" htmlFor="semestre">
                Semestre
              </label>
              <div className="flex gap-2">
                <select id="semestre" className="input" value={semestre} onChange={(e) => setSemestre(e.target.value as "1" | "2")}>
                  <option value="1">1° (enero a junio)</option>
                  <option value="2">2° (julio a diciembre)</option>
                </select>
                <input
                  aria-label="Año"
                  className="input max-w-[110px]"
                  inputMode="numeric"
                  value={anio}
                  onChange={(e) => setAnio(e.target.value.replace(/\D/g, "").slice(0, 4))}
                />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="ingreso">
                Fecha de ingreso (opcional)
              </label>
              <input id="ingreso" type="date" className="input" value={ingreso} onChange={(e) => setIngreso(e.target.value)} />
              <p className="muted mt-1">Si ingresaste durante el semestre, se calcula el proporcional.</p>
            </div>
            <Num
              id="desc"
              label="Descuentos de ley (%) — editable"
              value={desc}
              onChange={setDesc}
              hint="Referencia: 11% jubilación + 3% obra social + 3% PAMI = 17%."
            />
          </div>

          {sac && !sac.ok ? <p className="mt-4 text-sm text-red-600">{sac.error}</p> : null}
          {sac && sac.ok ? (
            <div className="mt-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="muted">Aguinaldo bruto</p>
                  <p className="text-2xl font-bold text-indigo-700" aria-live="polite">
                    {ars(sac.bruto)}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="muted">Descuentos</p>
                  <p className="text-xl font-semibold text-slate-800">{ars(sac.descuentos)}</p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="muted">Neto aproximado</p>
                  <p className="text-xl font-semibold text-emerald-700">{ars(sac.neto)}</p>
                </div>
              </div>
              <Steps steps={sac.steps} />
            </div>
          ) : null}
        </div>
      ) : (
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="v-ingreso">
                Fecha de ingreso
              </label>
              <input id="v-ingreso" type="date" className="input" value={vIngreso} onChange={(e) => setVIngreso(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="v-anio">
                Año de las vacaciones
              </label>
              <input
                id="v-anio"
                className="input"
                inputMode="numeric"
                value={vAnio}
                onChange={(e) => setVAnio(e.target.value.replace(/\D/g, "").slice(0, 4))}
              />
            </div>
            <Num id="v-sueldo" label="Sueldo mensual ($)" value={vSueldo} onChange={setVSueldo} placeholder="Ej: 850000" />
          </div>

          {vac && !vac.ok ? <p className="mt-4 text-sm text-red-600">{vac.error}</p> : null}
          {vac && vac.ok ? (
            <div className="mt-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="muted">Días que te corresponden</p>
                  <p className="text-2xl font-bold text-indigo-700" aria-live="polite">
                    {vac.diasCorresponden} días corridos
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="muted">Valor de las vacaciones</p>
                  <p className="text-2xl font-bold text-emerald-700">{ars(vac.valor)}</p>
                </div>
              </div>
              <Steps steps={vac.steps} />
            </div>
          ) : null}
        </div>
      )}
      <p className="muted mt-5">
        Cálculo orientativo. Tu convenio colectivo o tu recibo de sueldo pueden incluir conceptos adicionales.
      </p>
    </div>
  );
}
