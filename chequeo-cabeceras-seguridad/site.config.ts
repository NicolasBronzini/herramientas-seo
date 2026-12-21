export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Chequeo de Seguridad Web",
  "title": "Verificar seguridad de mi sitio web | Cabeceras HTTP",
  "description": "Pegá la URL de tu sitio y recibí una nota de A a F según sus cabeceras de seguridad, con la explicación y el código para corregir cada punto.",
  "keywords": [
    "verificar seguridad de mi sitio web",
    "security headers checker",
    "comprobar cabeceras HTTP",
    "mi web es segura",
    "HSTS CSP"
  ],
  "h1": "¿Qué tan segura es tu web? Chequeá sus cabeceras",
  "lead": "Pegá la dirección de tu sitio y recibí una nota con lo que falta, por qué importa y cómo arreglarlo en Vercel, Next.js, Express, Netlify o nginx.",
  "howItWorks": [
    "Pegá la URL de tu sitio.",
    "Hacemos una lectura de las cabeceras públicas, igual que un navegador.",
    "Revisá tu nota y copiá el código de ejemplo para corregir lo que falte."
  ],
  "article": [
    "Las cabeceras de seguridad son instrucciones que tu servidor le envía al navegador para protegerlo de ataques comunes como el robo de sesión, la inclusión de contenido malicioso o el clickjacking. Configurarlas bien es una de las mejoras más baratas y efectivas para un sitio.",
    "Este chequeo hace una lectura pasiva de las cabeceras públicas de tu sitio, igual que lo haría un navegador. No ataca ni escanea puertos.",
    "Importante: esta revisión cubre solo la superficie. No detecta claves expuestas en el código, reglas de base de datos mal configuradas ni problemas de autenticación. Para eso se necesita una auditoría más completa."
  ],
  "faqs": [
    {
      "q": "¿Qué son las cabeceras de seguridad?",
      "a": "Son encabezados HTTP que el servidor envía junto con la página y que le indican al navegador cómo comportarse para proteger a los usuarios."
    },
    {
      "q": "¿Qué es HSTS?",
      "a": "Strict-Transport-Security obliga al navegador a usar siempre HTTPS con tu sitio, evitando ataques que degradan la conexión a HTTP."
    },
    {
      "q": "¿Qué es CSP?",
      "a": "Content-Security-Policy define desde qué orígenes se puede cargar contenido, scripts y estilos en tu página. Reduce mucho el riesgo de inyección de scripts."
    },
    {
      "q": "¿Esto guarda mi URL?",
      "a": "No guardamos las URLs consultadas. Solo se hace la lectura de cabeceras en el momento y se devuelve el resultado."
    },
    {
      "q": "¿Es seguro analizar un sitio que no es mío?",
      "a": "La lectura es pasiva y usa solo información pública, igual que una visita normal. Aun así, usala solo en sitios propios o con permiso."
    },
    {
      "q": "¿Mi web hecha con IA puede tener estos problemas?",
      "a": "Sí. Los sitios generados con herramientas de IA suelen venir sin cabeceras de seguridad configuradas y a veces con otros problemas más profundos."
    }
  ],
  "pro": "Una auditoría completa para apps hechas con IA: claves expuestas, base de datos, autenticación y dependencias.",
  "disclaimer": "Este chequeo cubre solo cabeceras HTTP públicas y no reemplaza una auditoría de seguridad completa.",
  "privacy": "No guardamos las URLs que consultás. La lectura de cabeceras se hace en el momento y no se almacena."
};
