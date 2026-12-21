import { config } from "@/site.config";
import { SITE_URL } from "@/lib/site";
import { Faq } from "@/components/Faq";
import { AdSlot } from "@/components/AdSlot";
import { ProBox } from "@/components/ProBox";
import { Tool } from "@/components/Tool";
import { PdfNav } from "@/components/PdfNav";

export default function Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: config.siteName,
      url: SITE_URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      inLanguage: "es-AR",
      description: config.description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "ARS" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: config.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PdfNav actual="/" />
      <h1>{config.h1}</h1>
      <p className="mt-3 text-slate-600">{config.lead}</p>
      <div className="mt-6">
        <Tool />
      </div>
      <AdSlot slot="debajo-herramienta" />
      <section className="mt-12">
        <h2>Cómo funciona</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-700">
          {config.howItWorks.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>
      <section className="mt-10 space-y-3 text-slate-700">
        {config.article.map((p) => (
          <p key={p} className="leading-relaxed">
            {p}
          </p>
        ))}
      </section>
      <Faq items={config.faqs} />
      <ProBox text={config.pro} />
    </>
  );
}
