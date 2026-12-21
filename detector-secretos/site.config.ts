export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Detector de API Keys Expuestas",
  "title": "Detectar API keys y secretos expuestos en tu código",
  "description": "Pegá tu código o arrastrá archivos y detectá claves, tokens y credenciales expuestas. Todo en tu navegador: nada se envía a ningún servidor.",
  "keywords": [
    "detectar API keys expuestas",
    "escanear secretos en código",
    "revisar si filtré una API key",
    "claves expuestas en GitHub"
  ],
  "h1": "Detectá API keys y secretos expuestos en tu código",
  "lead": "Pegá tu código o arrastrá tus archivos. El análisis ocurre en tu navegador: tu código no se sube a ningún servidor.",
  "howItWorks": [
    "Pegá el código o arrastrá archivos como .env, .js, .ts, .py o .json.",
    "La herramienta busca claves, tokens, claves privadas y credenciales en URLs.",
    "Revisá cada hallazgo, con su valor enmascarado, y seguí los pasos para rotar la clave."
  ],
  "article": [
    "Subir una clave por error a un repositorio es más común de lo que parece, sobre todo en proyectos hechos rápido o con ayuda de IA. Los bots rastrean repositorios públicos en busca de claves y pueden usarlas en minutos.",
    "Esta herramienta busca patrones conocidos como claves de AWS, Google, GitHub, Stripe, Slack, OpenAI y Anthropic, claves privadas, tokens JWT y URLs de bases de datos con contraseña, además de valores sospechosos por entropía.",
    "Si encontrás una clave expuesta, el primer paso es revocarla y generar una nueva: borrarla del código no alcanza, porque queda en el historial de git."
  ],
  "faqs": [
    {
      "q": "¿Se sube mi código a algún servidor?",
      "a": "No. El análisis se hace íntegramente en tu navegador. Podés comprobarlo en la pestaña de red de las herramientas del desarrollador."
    },
    {
      "q": "¿Qué hago si filtré una API key?",
      "a": "Revocala o rotala de inmediato en el panel del proveedor, sacala del código usando variables de entorno y, si ya se subió a git, limpiá el historial. Asumí que la clave anterior está comprometida."
    },
    {
      "q": "¿Es peligroso dejar la clave de Supabase en el frontend?",
      "a": "La clave anon es pública por diseño y está pensada para el navegador, siempre que tengas reglas de seguridad bien configuradas. La clave service_role nunca debe estar en el frontend."
    },
    {
      "q": "¿Qué es una variable NEXT_PUBLIC_?",
      "a": "En Next.js, las variables que empiezan con NEXT_PUBLIC_ se incluyen en el código que recibe el navegador. Nunca pongas secretos ahí. Lo mismo pasa con el prefijo VITE_ en Vite."
    },
    {
      "q": "¿Cómo evito subir secretos a GitHub?",
      "a": "Usá archivos .env fuera del control de versiones, agregalos al .gitignore y activá la protección contra secretos de GitHub o un escáner previo al commit."
    },
    {
      "q": "¿Detecta claves en el historial de git?",
      "a": "No. Esta herramienta analiza solo el texto que pegás o los archivos que arrastrás. Para revisar el historial, usá un escáner de repositorios."
    }
  ],
  "pro": "Escaneo de repositorios completos, reporte en PDF e integración con tu CI.",
  "disclaimer": "La detección se basa en patrones y puede tener falsos positivos y falsos negativos. No reemplaza una auditoría de seguridad.",
  "privacy": "El código y los archivos que analizás se procesan únicamente en tu navegador. No se suben ni se guardan en ningún servidor."
};
