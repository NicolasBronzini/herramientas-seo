import { PAGINAS, type PaginaPdf } from "@/lib/paginas";
import { config } from "@/site.config";
import { SITE_URL } from "@/lib/site";
import { Faq } from "@/components/Faq";
import { AdSlot } from "@/components/AdSlot";
import { ProBox } from "@/components/ProBox";
import { PdfNav } from "@/components/PdfNav";

export function SubPagina({ slug, children }: { slug: PaginaPdf["slug"]; children: React.ReactNode }) {
  const p = PAGINAS[slug];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: p.nombre,
      url: `${SITE_URL}/${p.slug}`,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      inLanguage: "es-AR",
      description: p.description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "ARS" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PdfNav actual={`/${p.slug}`} />
      <h1>{p.h1}</h1>
      <p className="mt-3 text-slate-600">{p.lead}</p>
      <div className="mt-6">{children}</div>
      <AdSlot slot="debajo-herramienta" />
      <section className="mt-12">
        <h2>Cómo funciona</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-700">
          {p.howItWorks.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>
      <section className="mt-10 space-y-3 text-slate-700">
        {p.article.map((t) => (
          <p key={t} className="leading-relaxed">
            {t}
          </p>
        ))}
      </section>
      <Faq items={p.faqs} />
      <ProBox text={config.pro} />
    </>
  );
}

export function metadataDe(slug: PaginaPdf["slug"]) {
  const p = PAGINAS[slug];
  return {
    title: p.title,
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: `/${p.slug}` },
    openGraph: { title: p.title, description: p.description, url: `${SITE_URL}/${p.slug}`, locale: "es_AR", type: "website" as const },
  };
}
