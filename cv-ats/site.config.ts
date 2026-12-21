export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Generador de CV compatible con ATS",
  "title": "Hacer currículum online gratis | CV compatible con ATS",
  "description": "Armá tu CV en español con plantillas pensadas para pasar los filtros ATS. Chequeo en vivo, descarga en PDF con texto real y sin registro.",
  "keywords": [
    "hacer currículum online gratis",
    "modelo de CV en español",
    "CV compatible con ATS",
    "plantilla de currículum"
  ],
  "h1": "Armá tu CV para pasar los filtros ATS",
  "lead": "Completá tus datos, mirá la vista previa y revisá el chequeo ATS que te dice qué mejorar. Descargás un PDF con texto real, listo para enviar.",
  "howItWorks": [
    "Completá las secciones de tu CV: datos, experiencia, educación y habilidades.",
    "Revisá el puntaje ATS y las sugerencias para mejorarlo.",
    "Descargá el PDF. Tus datos quedan solo en tu navegador."
  ],
  "article": [
    "Muchas empresas usan sistemas de seguimiento de candidatos (ATS) que leen tu CV antes de que lo vea una persona. Para que lo lean bien conviene una sola columna, encabezados estándar, fuentes legibles y sin tablas, íconos ni imágenes con texto.",
    "Estas plantillas siguen esas reglas y el PDF se genera con texto real, no con una imagen, para que el sistema pueda leerlo.",
    "El chequeo ATS es un conjunto de reglas simples: verifica que tengas datos de contacto, un resumen breve, logros medibles y bullets claros. No es una inteligencia artificial: es una guía para que tu CV sea más fácil de leer."
  ],
  "faqs": [
    {
      "q": "¿Qué es un ATS?",
      "a": "Es un sistema de seguimiento de candidatos: un software que las empresas usan para recibir, ordenar y filtrar CVs antes de que los revise una persona."
    },
    {
      "q": "¿Debo poner foto?",
      "a": "Depende del país y del puesto. En muchos procesos con ATS conviene no incluirla. Por eso la dejamos desactivada por defecto."
    },
    {
      "q": "¿Cuántas páginas debe tener un CV?",
      "a": "Lo habitual es una página, y hasta dos si tenés mucha experiencia relevante. Lo importante es que sea claro y esté enfocado en el puesto."
    },
    {
      "q": "¿Cómo describo la experiencia si no tengo?",
      "a": "Destacá proyectos, estudios, voluntariados y habilidades. Usá verbos de acción y resultados concretos aunque no hayan sido en un empleo formal."
    },
    {
      "q": "¿Mis datos se guardan en algún servidor?",
      "a": "No. Se guardan solo en tu navegador, y podés borrarlos cuando quieras."
    },
    {
      "q": "¿Cómo hago un CV para otro país?",
      "a": "Cada país tiene costumbres distintas sobre datos personales y formato. Podés adaptar las secciones y el idioma, y revisar las prácticas habituales del país al que aplicás."
    }
  ],
  "pro": "Más plantillas, PDF sin marca, carta de presentación y varias versiones de tu CV.",
  "disclaimer": "El chequeo ATS es una guía basada en reglas simples y no garantiza el resultado en ningún proceso de selección.",
  "privacy": "Los datos de tu CV se procesan y guardan únicamente en tu navegador. No se envían a ningún servidor."
};
