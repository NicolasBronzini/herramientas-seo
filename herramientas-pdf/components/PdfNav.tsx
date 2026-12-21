import Link from "next/link";

const ITEMS = [
  { href: "/", nombre: "Unir PDF" },
  { href: "/dividir-pdf", nombre: "Dividir PDF" },
  { href: "/comprimir-pdf", nombre: "Comprimir PDF" },
  { href: "/rotar-pdf", nombre: "Rotar PDF" },
];

export function PdfNav({ actual }: { actual: string }) {
  return (
    <nav aria-label="Herramientas PDF" className="mb-6 flex flex-wrap gap-2">
      {ITEMS.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={i.href === actual ? "page" : undefined}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
            i.href === actual ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          {i.nombre}
        </Link>
      ))}
    </nav>
  );
}
