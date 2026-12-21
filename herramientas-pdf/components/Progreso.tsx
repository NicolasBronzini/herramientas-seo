export function Progreso({ hecho, total }: { hecho: number; total: number }) {
  const pct = total > 0 ? Math.round((hecho / total) * 100) : 0;
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="mt-3">
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="muted mt-1">
        Procesando… {hecho} de {total}
      </p>
    </div>
  );
}
