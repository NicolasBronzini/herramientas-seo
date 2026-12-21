export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Herramientas PDF",
  "title": "Unir, dividir y comprimir PDF online | Sin subir archivos",
  "description": "Unir, dividir, rotar y comprimir PDF gratis. Tus archivos no se suben a ningún servidor: todo se procesa en tu dispositivo.",
  "keywords": [
    "unir PDF",
    "juntar PDF online gratis",
    "dividir PDF",
    "comprimir PDF",
    "rotar PDF"
  ],
  "h1": "Unir, dividir y comprimir PDF sin subir tus archivos",
  "lead": "Todo se procesa en tu propio dispositivo: tus documentos no salen de tu navegador. Elegí la herramienta que necesitás.",
  "howItWorks": [
    "Elegí si querés unir, dividir, rotar o comprimir.",
    "Arrastrá tus archivos PDF a la herramienta.",
    "Descargá el resultado: el procesamiento ocurre en tu navegador."
  ],
  "article": [
    "La mayoría de los sitios para editar PDF te piden subir el archivo a sus servidores. Acá no: el procesamiento ocurre en tu navegador, así que documentos sensibles como DNI, recibos o contratos no salen de tu dispositivo.",
    "Podés unir varios PDF en uno solo reordenándolos, dividir un PDF por rangos de páginas, rotar páginas y comprimir un PDF reduciendo su peso.",
    "La compresión convierte cada página en una imagen de menor calidad, por lo que el texto del PDF comprimido deja de ser seleccionable. Usala cuando necesites un archivo liviano para enviar."
  ],
  "faqs": [
    {
      "q": "¿Mis archivos se suben a algún servidor?",
      "a": "No. Todo el procesamiento se hace en tu navegador. Podés comprobarlo en la pestaña de red de las herramientas del desarrollador: no hay envío de archivos."
    },
    {
      "q": "¿Cuántos PDF puedo unir?",
      "a": "No hay un límite fijo, pero el tamaño total depende de la memoria de tu dispositivo. Recomendamos archivos de hasta unos 50 MB cada uno."
    },
    {
      "q": "¿Se pierde calidad al unir?",
      "a": "No. Al unir o dividir, las páginas se copian tal cual, sin recomprimir."
    },
    {
      "q": "¿Por qué el PDF comprimido ya no me deja copiar texto?",
      "a": "Porque la compresión convierte cada página en una imagen con menor calidad. Es el costo de reducir tanto el peso."
    },
    {
      "q": "¿Funciona en el celular?",
      "a": "Sí, en navegadores modernos. Con archivos muy pesados puede ir más lento."
    },
    {
      "q": "¿Cómo uno PDF en un orden específico?",
      "a": "Agregá los archivos y arrastralos para reordenarlos antes de unir, o usá los botones de subir y bajar."
    }
  ],
  "pro": "Sin límite de tamaño, procesamiento por lotes y compresión que conserva el texto.",
  "disclaimer": "Tus archivos se procesan en tu dispositivo y no se envían a ningún servidor.",
  "privacy": "Los archivos PDF se procesan únicamente en tu navegador. No se suben, no se envían y no se guardan en ningún servidor."
};
