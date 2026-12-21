export type PaginaPdf = {
  slug: "dividir-pdf" | "comprimir-pdf" | "rotar-pdf";
  nombre: string;
  title: string;
  description: string;
  keywords: string[];
  h1: string;
  lead: string;
  howItWorks: string[];
  article: string[];
  faqs: { q: string; a: string }[];
};

const faqPrivacidad = {
  q: "¿Mis archivos se suben a algún servidor?",
  a: "No. Todo el procesamiento ocurre en tu navegador, con tu propio dispositivo. Podés comprobarlo abriendo la pestaña Red de las herramientas del navegador: no se envía el contenido de tus PDF a ningún lado.",
};

export const PAGINAS: Record<PaginaPdf["slug"], PaginaPdf> = {
  "dividir-pdf": {
    slug: "dividir-pdf",
    nombre: "Dividir PDF",
    title: "Dividir PDF online gratis, sin subir archivos",
    description: "Dividí un PDF por rangos de páginas o en un archivo por página. Todo ocurre en tu navegador: tus documentos no se suben a ningún servidor.",
    keywords: ["dividir PDF", "separar páginas de PDF", "extraer páginas PDF", "partir PDF online gratis"],
    h1: "Dividir PDF online gratis",
    lead: "Extraé las páginas que necesitás o separá el PDF en un archivo por página. Tu documento nunca sale de tu dispositivo.",
    howItWorks: [
      "Elegí o arrastrá el PDF que querés dividir.",
      "Escribí los rangos (por ejemplo 1-3, 5, 8-10) o elegí una página por archivo.",
      "Descargá el resultado: un PDF, o un ZIP si son varios archivos.",
    ],
    article: [
      "Dividir un PDF sirve para enviar solo las páginas relevantes de un contrato, separar los recibos de un resumen largo o quedarte con un capítulo de un documento grande.",
      "Como el proceso se hace en tu navegador, es una opción más segura para documentos sensibles: DNI, recibos de sueldo, contratos o resúmenes bancarios.",
    ],
    faqs: [
      faqPrivacidad,
      { q: "¿Cómo indico qué páginas quiero?", a: "Separalas con comas y usá guiones para los rangos. Por ejemplo, 1-3, 5, 8-10 extrae las páginas 1, 2, 3, 5, 8, 9 y 10, en ese orden." },
      { q: "¿Puedo separar cada página en un archivo?", a: "Sí. Elegí la opción «Una página por archivo» y descargás todo junto en un ZIP." },
      { q: "¿Se pierde calidad al dividir?", a: "No. Las páginas se copian tal cual están, sin recomprimir imágenes ni textos." },
      { q: "¿Qué pasa si mi PDF tiene contraseña?", a: "La herramienta te avisa que está protegido. Quitale la contraseña con el programa con el que lo abrís y volvé a intentar." },
      { q: "¿Funciona en el celular?", a: "Sí, en los navegadores actuales de Android y iPhone. Con archivos muy grandes puede tardar más." },
    ],
  },
  "comprimir-pdf": {
    slug: "comprimir-pdf",
    nombre: "Comprimir PDF",
    title: "Comprimir PDF online gratis, sin subir archivos",
    description: "Reducí el tamaño de un PDF pesado para enviarlo por mail o WhatsApp. Se procesa en tu navegador y ves el tamaño antes y después.",
    keywords: ["comprimir PDF", "reducir tamaño PDF", "achicar PDF para mail", "PDF muy pesado"],
    h1: "Comprimir PDF online gratis",
    lead: "Achicá un PDF pesado para mandarlo por mail o WhatsApp. Elegís la calidad y ves cuánto pesa antes y después.",
    howItWorks: [
      "Elegí o arrastrá el PDF pesado.",
      "Seleccioná el nivel de calidad: baja, media o alta.",
      "Descargá el PDF comprimido y compará los tamaños.",
    ],
    article: [
      "Esta herramienta convierte cada página en una imagen JPEG y arma un PDF nuevo. Funciona muy bien con escaneos y PDF llenos de fotos, y logra reducciones grandes.",
      "La contracara: el PDF resultante ya no tiene texto seleccionable ni buscable, porque las páginas pasan a ser imágenes. Si necesitás conservar el texto, no uses esta herramienta con ese archivo: dividir, unir o rotar no tocan el texto.",
    ],
    faqs: [
      faqPrivacidad,
      { q: "¿Por qué el PDF comprimido ya no me deja copiar texto?", a: "Porque para reducir el peso cada página se convierte en una imagen. Es una limitación de este método; guardá siempre el original si necesitás el texto." },
      { q: "¿Cuánto va a bajar de tamaño?", a: "Depende del contenido. Los escaneos y los PDF con muchas fotos suelen bajar mucho; los PDF de texto puro pueden incluso pesar más al convertirse en imágenes. La herramienta te muestra el resultado antes de descargar." },
      { q: "¿Qué calidad conviene elegir?", a: "Para enviar por mail alcanza la media. La baja sirve cuando solo importa que se pueda leer; la alta, si el documento se va a imprimir." },
      { q: "¿Qué pasa si mi PDF tiene contraseña?", a: "Te avisamos con un mensaje claro. Quitale la contraseña y volvé a intentar." },
      { q: "¿Hay límite de tamaño?", a: "Sí, 50 MB por archivo en la versión gratuita, para no trabar tu navegador." },
    ],
  },
  "rotar-pdf": {
    slug: "rotar-pdf",
    nombre: "Rotar PDF",
    title: "Rotar PDF online gratis: giro de páginas sin subir nada",
    description: "Rotá todas las páginas de un PDF o solo algunas, 90°, 180° o 270°. Todo en tu navegador, sin subir archivos ni registrarte.",
    keywords: ["rotar PDF", "girar páginas PDF", "rotar un PDF escaneado", "corregir orientación PDF"],
    h1: "Rotar PDF online gratis",
    lead: "Corregí páginas que quedaron de costado o al revés. Rotá todo el documento o solo las páginas que elijas.",
    howItWorks: [
      "Elegí o arrastrá el PDF.",
      "Indicá cuánto rotar y a qué páginas (todas, o por ejemplo 2, 5-7).",
      "Descargá el PDF con las páginas giradas.",
    ],
    article: [
      "Es habitual que un escaneo salga de costado o que una página apaisada quede mal orientada. Rotar el PDF corrige esto de forma permanente en el archivo.",
      "La rotación no recomprime nada, así que no se pierde calidad.",
    ],
    faqs: [
      faqPrivacidad,
      { q: "¿Puedo rotar solo algunas páginas?", a: "Sí. Escribí los rangos, por ejemplo 2, 5-7, o dejá el campo vacío para rotar todas." },
      { q: "¿La rotación es permanente?", a: "Sí, el PDF descargado queda con las páginas giradas. El original no se modifica." },
      { q: "¿Se pierde calidad?", a: "No. Solo se cambia la orientación de la página." },
      { q: "¿Qué pasa si mi PDF tiene contraseña?", a: "Te avisamos con un mensaje claro. Quitale la contraseña y volvé a intentar." },
    ],
  },
};
