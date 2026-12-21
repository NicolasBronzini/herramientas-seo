"use client";

import { useRef, useState } from "react";

export function FileDrop({
  multiple,
  onFiles,
  etiqueta,
}: {
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  etiqueta?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [sobre, setSobre] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setSobre(true);
      }}
      onDragLeave={() => setSobre(false)}
      onDrop={(e) => {
        e.preventDefault();
        setSobre(false);
        const fs = Array.from(e.dataTransfer.files);
        if (fs.length) onFiles(multiple ? fs : fs.slice(0, 1));
      }}
      className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${sobre ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-white"}`}
    >
      <p className="text-slate-700">{etiqueta ?? (multiple ? "Arrastrá tus PDF acá" : "Arrastrá tu PDF acá")}</p>
      <p className="muted my-1">o</p>
      <button type="button" className="btn" onClick={() => ref.current?.click()}>
        Elegir {multiple ? "archivos" : "archivo"}
      </button>
      <input
        ref={ref}
        type="file"
        accept="application/pdf,.pdf"
        multiple={multiple}
        className="sr-only"
        aria-label="Elegir archivos PDF"
        onChange={(e) => {
          const fs = Array.from(e.target.files ?? []);
          if (fs.length) onFiles(fs);
          e.target.value = "";
        }}
      />
      <p className="muted mt-3">Tus archivos no se suben a ningún servidor.</p>
    </div>
  );
}
