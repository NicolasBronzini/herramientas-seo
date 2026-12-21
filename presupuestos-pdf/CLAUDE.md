# Instrucciones para Claude Code

Este proyecto es una herramienta web independiente dentro del monorepo `herramientas-seo`. Leé `SPEC.md` (qué construir) y `BASE.md` (stack, SEO y reglas comunes) antes de escribir código.

- Stack: Next.js (App Router) + TypeScript + Tailwind, deploy en Vercel con esta carpeta como Root Directory.
- Seguí el spec al pie de la letra: algoritmos, estructura de la página, FAQ, SEO y los tests que menciona.
- En cualquier cálculo mostrá siempre el paso a paso.
- Cuando termines: corré tests, `npm run build` y dejá el README con cómo correrlo y las variables de entorno.
