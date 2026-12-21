"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/track";
import { PAISES, PLANTILLAS_MENSAJE, armarBotonHtml, armarLink, normalizarNumero } from "@/lib/whatsapp";

function CopyButton({ text, children }: { text: string; children: React.ReactNode }) {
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
      {copiado ? "¡Copiado!" : children}
    </button>
  );
}

export function Tool() {
  const [pais, setPais] = useState("AR");
  const [telefono, setTelefono] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [qr, setQr] = useState<string>("");
  const usado = useRef(false);

  const norm = useMemo(() => (telefono ? normalizarNumero(pais, telefono) : null), [pais, telefono]);
  const link = norm && norm.ok ? armarLink(norm.numero, mensaje) : "";

  useEffect(() => {
    let cancelado = false;
    if (!link) {
      setQr("");
      return;
    }
    (async () => {
      try {
        const QRCode = (await import("qrcode")).default;
        const url = await QRCode.toDataURL(link, { width: 512, margin: 2, errorCorrectionLevel: "H" });
        if (!cancelado) setQr(url);
      } catch {
        if (!cancelado) setQr("");
      }
    })();
    if (!usado.current) {
      usado.current = true;
      trackEvent("tool_used");
    }
    return () => {
      cancelado = true;
    };
  }, [link]);

  return (
    <div className="card">
      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <div>
          <label className="label" htmlFor="pais">
            País
          </label>
          <select id="pais" className="input" value={pais} onChange={(e) => setPais(e.target.value)}>
            {PAISES.map((p) => (
              <option key={p.codigo} value={p.codigo}>
                {p.nombre} (+{p.prefijo})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="tel">
            Tu número (tal como lo marcás)
          </label>
          <input
            id="tel"
            className="input"
            inputMode="tel"
            placeholder={pais === "AR" ? "Ej: 223 15 6916456" : "Ej: 55 1234 5678"}
            value={telefono}
            onChange={(e) => setTelefono(e.target.value.replace(/[^\d\s()+-]/g, ""))}
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="label" htmlFor="msg">
          Mensaje predefinido (opcional)
        </label>
        <textarea
          id="msg"
          className="input min-h-[80px]"
          maxLength={500}
          placeholder="Ej: Hola, quiero más información."
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {PLANTILLAS_MENSAJE.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMensaje(m)}
              className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs text-slate-700 hover:bg-slate-100"
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {norm && !norm.ok ? <p className="mt-4 text-sm text-red-600">{norm.error}</p> : null}
      {norm && norm.ok ? (
        <div className="mt-6">
          <p className="muted">Tu link de WhatsApp</p>
          <p className="mt-1 break-all rounded-xl bg-slate-50 p-3 font-mono text-sm text-indigo-700" aria-live="polite">
            {link}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={link}>Copiar link</CopyButton>
            <a href={link} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              Probar link
            </a>
            <CopyButton text={armarBotonHtml(link)}>Copiar botón HTML</CopyButton>
          </div>

          {qr ? (
            <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="Código QR del link de WhatsApp" width={180} height={180} className="rounded-xl border border-slate-200" />
              <div>
                <a href={qr} download="whatsapp-qr.png" className="btn">
                  Descargar QR (PNG)
                </a>
                <p className="muted mt-2">El QR no vence: contiene el link.</p>
              </div>
            </div>
          ) : null}

          <details className="card mt-5" open>
            <summary className="cursor-pointer font-semibold text-slate-900">Cómo transformamos tu número</summary>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-700">
              {norm.pasos.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
          </details>
        </div>
      ) : null}
    </div>
  );
}
