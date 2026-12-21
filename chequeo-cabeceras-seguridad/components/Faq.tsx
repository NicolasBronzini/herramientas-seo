export type FaqItem = { q: string; a: string };

export function Faq({ items }: { items: readonly FaqItem[] }) {
  return (
    <section aria-labelledby="faq-title" className="mt-12">
      <h2 id="faq-title">Preguntas frecuentes</h2>
      <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {items.map((item) => (
          <details key={item.q} className="group p-4">
            <summary className="cursor-pointer list-none font-medium text-slate-900 marker:hidden">
              <span className="mr-2 text-indigo-600 group-open:hidden">+</span>
              <span className="mr-2 hidden text-indigo-600 group-open:inline">−</span>
              {item.q}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
