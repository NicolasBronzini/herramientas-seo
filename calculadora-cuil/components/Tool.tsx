"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Steps } from "@/components/Steps";
import { trackEvent } from "@/lib/track";
import { calcularCuil, validarCuil, type Persona } from "@/lib/cuil";

function CopyButton({ text }: { text: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      className="btn-secondary"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 1500);
        } catch {
          /* sin permisos de portapapeles */
        }
      }}
    >
      {copiado ? "¡Copiado!" : "Copiar"}
    </button>
  );
}

export function Tool() {
  const [modo, setModo] = useState<"calcular" | "validar">("calcular");
  const [dni, setDni] = useState("");
  const [persona, setPersona] = useState<Persona>("M");
  const [prefijoSoc, setPrefijoSoc] = useState("30");
  const [numero, setNumero] = useState("");
  const usado = useRef(false);

  const calculo = useMemo(() => (dni ? calcularCuil(dni, persona, prefijoSoc) : null), [dni, persona, prefijoSoc]);
  const validacion = useMemo(() => (numero ? validarCuil(numero) : null), [numero]);

  useEffect(() => {
    const hayResultado = (calculo && calculo.ok) || (validacion && validacion.ok);
    if (hayResultado && !usado.current) {
      usado.current = true;
      trackEvent("tool_used");
    }
  }, [calculo, validacion]);

  return (
    <div className="card">
      <div role="tablist" className="mb-5 inline-flex rounded-xl bg-slate-100 p-1">
        {(["calcular", "validar"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={modo === m}
            onClick={() => setModo(m)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              modo === m ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {m === "calcular" ? "Calcular" : "Validar"}
          </button>
        ))}
      </div>

      {modo === "calcular" ? (
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="dni">
                Número de documento (DNI)
              </label>
              <input
                id="dni"
                className="input"
                inputMode="numeric"
                maxLength={11}
                placeholder="Ej: 12345678"
                value={dni}
                onChange={(e) => setDni(e.target.value.replace(/\D/g, "").slice(0, 8))}
              />
            </div>
            <div>
              <label className="label" htmlFor="persona">
                Tipo
              </label>
              <select id="persona" className="input" value={persona} onChange={(e) => setPersona(e.target.value as Persona)}>
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
                <option value="S">Sociedad</option>
              </select>
            </div>
            {persona === "S" ? (
              <div>
                <label className="label" htmlFor="prefijo">
                  Prefijo de la sociedad
                </label>
                <select id="prefijo" className="input" value={prefijoSoc} onChange={(e) => setPrefijoSoc(e.target.value)}>
                  <option value="30">30</option>
                  <option value="33">33</option>
                  <option value="34">34</option>
                </select>
              </div>
            ) : null}
          </div>

          {calculo && !calculo.ok ? <p className="mt-4 text-sm text-red-600">{calculo.error}</p> : null}
          {calculo && calculo.ok ? (
            <div className="mt-5">
              <p className="muted">Tu CUIL / CUIT es</p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <p className="font-mono text-3xl font-bold text-indigo-700" aria-live="polite">
                  {calculo.formateado}
                </p>
                <CopyButton text={calculo.formateado} />
              </div>
              <Steps steps={calculo.steps} />
            </div>
          ) : null}
        </div>
      ) : (
        <div>
          <label className="label" htmlFor="numero">
            CUIL o CUIT a validar
          </label>
          <input
            id="numero"
            className="input font-mono"
            inputMode="numeric"
            placeholder="Ej: 20-12345678-6"
            value={numero}
            onChange={(e) => setNumero(e.target.value.replace(/[^\d-]/g, "").slice(0, 13))}
          />
          {validacion && !validacion.ok ? <p className="mt-4 text-sm text-red-600">{validacion.error}</p> : null}
          {validacion && validacion.ok ? (
            <div className="mt-5">
              <p
                className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                  validacion.valido ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                }`}
                aria-live="polite"
              >
                {validacion.valido ? "Válido" : "No válido"}
              </p>
              <p className="mt-2 text-sm text-slate-700">{validacion.mensaje}</p>
              <Steps steps={validacion.steps} />
            </div>
          ) : null}
        </div>
      )}
      <p className="muted mt-5">
        Es un cálculo matemático: no confirma que la persona exista ni que esté inscripta en ARCA o ANSES.
      </p>
    </div>
  );
}
