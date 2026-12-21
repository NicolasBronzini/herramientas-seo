import type { Metadata } from "next";
import { config } from "@/site.config";

export const metadata: Metadata = {
  title: `Política de privacidad | ${config.siteName}`,
  robots: { index: false, follow: true },
  alternates: { canonical: "/privacidad" },
};

export default function Privacidad() {
  return (
    <>
      <h1>Política de privacidad</h1>
      <div className="mt-4 space-y-3 text-slate-700">
        <p>{config.privacy}</p>
        <p>
          Usamos estadísticas anónimas de visitas (Vercel Analytics) para saber cuántas personas usan la herramienta.
          No usamos esa información para identificarte. Si en el futuro se muestran anuncios, los proveedores
          publicitarios pueden usar cookies según sus propias políticas.
        </p>
      </div>
    </>
  );
}
