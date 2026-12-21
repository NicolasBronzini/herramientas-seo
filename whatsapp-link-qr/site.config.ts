export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Generador de Link y QR de WhatsApp",
  "title": "Crear link de WhatsApp con mensaje y QR | Gratis",
  "description": "Generá un link wa.me con tu número y un mensaje predefinido, más un código QR descargable. Resuelve el formato de números de Argentina.",
  "keywords": [
    "crear link de WhatsApp",
    "link directo a WhatsApp con mensaje",
    "QR de WhatsApp",
    "wa.me generador",
    "link WhatsApp Argentina"
  ],
  "h1": "Creá tu link de WhatsApp con mensaje y QR",
  "lead": "Escribí tu número y, si querés, un mensaje. Te armamos el link listo para pegar en Instagram, tu web o donde quieras, y un QR para descargar.",
  "howItWorks": [
    "Elegí el país y escribí tu código de área y número, tal como lo marcás.",
    "Agregá un mensaje predefinido si querés que el chat se abra con texto.",
    "Copiá el link o descargá el QR."
  ],
  "article": [
    "Un link de WhatsApp tiene el formato wa.me/NÚMERO. Si le sumás el parámetro text, el chat se abre con el mensaje ya escrito. Sirve para tu bio de Instagram, tu sitio web, tu firma de email o un cartel con código QR.",
    "En Argentina el número debe escribirse con el prefijo internacional 54 y un 9 para celulares, sin el 0 del código de área y sin el 15. Por ejemplo, un celular de Mar del Plata queda como 54 9 223 más el número de abonado. Esta herramienta hace esa conversión por vos y te muestra qué quitó y qué agregó.",
    "Todo se genera en tu navegador: el número y el mensaje no se envían a ningún servidor."
  ],
  "faqs": [
    {
      "q": "¿Cómo creo un link de WhatsApp?",
      "a": "Ingresá tu número y un mensaje opcional en esta herramienta. Genera un link con el formato wa.me que podés copiar y compartir."
    },
    {
      "q": "¿Funciona con WhatsApp Business?",
      "a": "Sí. El link abre un chat con ese número, sea una cuenta común o de WhatsApp Business."
    },
    {
      "q": "¿Cómo agrego un mensaje predefinido?",
      "a": "Escribilo en el campo de mensaje. La herramienta lo codifica correctamente para que se abra el chat con ese texto."
    },
    {
      "q": "¿Por qué no debo usar el 15 ni el 0?",
      "a": "WhatsApp necesita el número en formato internacional. En Argentina eso significa quitar el 0 del área y el 15 del abonado, y usar el prefijo 54 y el 9."
    },
    {
      "q": "¿El QR vence?",
      "a": "No. El QR contiene el link, así que sigue funcionando mientras el número exista en WhatsApp."
    },
    {
      "q": "¿Cómo lo pongo en mi web o Instagram?",
      "a": "Pegá el link en un botón o en la bio. También podés copiar el código HTML de un botón listo para usar."
    }
  ],
  "pro": "QR con tu logo y tus colores, descarga en SVG y en alta resolución, y una lista de links guardados.",
  "disclaimer": "Herramienta independiente, no afiliada a WhatsApp ni a Meta.",
  "privacy": "El número y el mensaje que ingresás se procesan en tu navegador y no se envían ni se guardan en ningún servidor."
};
