export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Generador de Firma de Email",
  "title": "Generador de firma de email para Gmail y Outlook | Gratis",
  "description": "Creá una firma de email profesional en HTML con logo y redes. Copiala y pegala en Gmail, Outlook u otros clientes. Gratis y sin registro.",
  "keywords": [
    "generador de firma de email",
    "firma de Gmail con logo",
    "firma para Outlook",
    "crear firma profesional"
  ],
  "h1": "Creá tu firma de email profesional",
  "lead": "Completá tus datos, elegí una plantilla y copiá la firma lista para pegar en Gmail, Outlook o Apple Mail.",
  "howItWorks": [
    "Escribí tus datos y elegí una plantilla y un color.",
    "Mirá la vista previa en modo claro y oscuro.",
    "Copiá la firma y pegala en la configuración de tu cliente de correo."
  ],
  "article": [
    "Las firmas de email se construyen con HTML basado en tablas y estilos en línea, porque los clientes de correo ignoran gran parte del CSS moderno. Esta herramienta genera ese código por vos para que se vea bien en Gmail, Outlook y Apple Mail.",
    "Para que el logo o la foto se vean, tienen que estar en una dirección pública de internet; las imágenes incrustadas suelen ser bloqueadas por los clientes de correo. Si no tenés una, usá la firma solo con texto.",
    "Podés copiar la firma como contenido enriquecido (para pegarla directamente) o copiar el código HTML."
  ],
  "faqs": [
    {
      "q": "¿Cómo agrego una firma en Gmail?",
      "a": "Copiá la firma con el botón de esta herramienta. En Gmail abrí Configuración, Ver toda la configuración, buscá la sección Firma, creá una nueva y pegá el contenido. Guardá los cambios."
    },
    {
      "q": "¿Y en Outlook?",
      "a": "En Outlook abrí Configuración, Correo, Redactar y responder, y pegá la firma en el editor de firmas. En la versión de escritorio es Archivo, Opciones, Correo, Firmas."
    },
    {
      "q": "¿Por qué no se ven mis imágenes?",
      "a": "Los clientes de correo bloquean las imágenes incrustadas. Usá una imagen que esté en una URL pública (https) y probá de nuevo."
    },
    {
      "q": "¿Puedo poner un logo?",
      "a": "Sí, pegando la URL pública de tu logo. También podés dejar la firma solo con texto."
    },
    {
      "q": "¿Funciona en el celular?",
      "a": "La firma se configura desde el cliente de correo. Una vez creada en la versión web o de escritorio, suele sincronizarse con la app del celular."
    },
    {
      "q": "¿Cómo hago una firma para todo mi equipo?",
      "a": "Usá la misma plantilla y cambiá los datos de cada persona. Próximamente vamos a sumar una opción para generar varias firmas a la vez."
    }
  ],
  "pro": "Plantillas premium, banners promocionales debajo de la firma y firmas para todo tu equipo.",
  "disclaimer": "Herramienta independiente, no afiliada a Google ni a Microsoft.",
  "privacy": "Los datos de tu firma se procesan y guardan únicamente en tu navegador. No se envían a ningún servidor."
};
