# Base común para todas las herramientas

Aplica a los 10 proyectos. Cada proyecto es un repo/proyecto de Vercel separado, en subdominio `vercel.app` (sin dominio propio por ahora).

## Stack
- Next.js (App Router) + TypeScript + Tailwind.
- Export estático, salvo donde el md del proyecto diga que lleva función serverless.
- Todo se procesa en el navegador. Nada se sube a servidores. Decirlo en la UI (da confianza y ayuda al SEO).

## Estructura de la página (una sola página principal)
1. `<h1>` con la keyword principal.
2. La herramienta arriba de todo, visible sin scrollear.
3. Debajo: "Cómo funciona", contenido explicativo corto (300-500 palabras) y FAQ de 6-8 preguntas.
4. Footer: aviso de uso y política de privacidad simple.

## SEO técnico
- `lang="es-AR"`, title ≤ 60 caracteres, meta description ≤ 155.
- Canonical y URLs absolutas desde `NEXT_PUBLIC_SITE_URL`, así se cambia en un lugar cuando se compre dominio.
- Open Graph + Twitter card, `sitemap.xml`, `robots.txt`.
- JSON-LD: `WebApplication` y `FAQPage`.
- Meta de verificación de Search Console desde `NEXT_PUBLIC_GSC_VERIFICATION`.

## Medición y monetización
- `@vercel/analytics` instalado desde el día uno.
- Componente `<AdSlot />` apagado por defecto (`NEXT_PUBLIC_ADS=false`), listo para AdSense.
- Botón "Versión Pro" que lleva a una lista de espera (`NEXT_PUBLIC_WAITLIST_URL`, un form externo). No construir pagos todavía.
- Registrar eventos: `tool_used`, `pro_click`.

## Reglas de producto
- Español rioplatense, tono cercano, sin jerga.
- Mobile first, accesible, Lighthouse ≥ 90.
- En cualquier cálculo mostrar siempre la resolución paso a paso (cómo se calculó cada valor), no solo el resultado final.
- Sin registro ni login.

## Criterio de éxito (revisar a las 4-6 semanas)
- Impresiones y clics en Search Console.
- Usuarios únicos y % que realmente usa la herramienta.
- Clics en "Versión Pro".
- La que mejor combine tráfico y uso se compra dominio y se explota.
