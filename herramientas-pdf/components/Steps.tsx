export type Step = { label: string; detail?: string };

/** Muestra la resolución paso a paso de un cálculo. */
export function Steps({ title = "Cómo se calculó", steps }: { title?: string; steps: Step[] }) {
  if (steps.length === 0) return null;
  return (
    <details className="card mt-4" open>
      <summary className="cursor-pointer font-semibold text-slate-900">{title}</summary>
      <ol className="mt-3 space-y-2 text-sm text-slate-700">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
              {i + 1}
            </span>
            <span>
              <span className="font-medium text-slate-900">{s.label}</span>
              {s.detail ? <span className="block font-mono text-[13px] text-slate-600">{s.detail}</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}
