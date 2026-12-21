export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Generador de Presupuestos PDF",
  "title": "Hacer presupuesto online gratis en PDF | Sin registro",
  "description": "Creá un presupuesto profesional en PDF con tu logo, ítems, descuentos e IVA. Gratis, sin registro y tus datos quedan en tu navegador.",
  "keywords": [
    "hacer presupuesto online gratis",
    "modelo de presupuesto PDF",
    "generador de presupuestos",
    "presupuesto para freelancers"
  ],
  "h1": "Hacé tu presupuesto en PDF, gratis",
  "lead": "Completá tus datos, los del cliente y los ítems. Ves la vista previa al instante y descargás el PDF listo para enviar.",
  "howItWorks": [
    "Cargá tus datos y, si querés, tu logo.",
    "Agregá los ítems con cantidad, precio y descuento opcional.",
    "Descargá el PDF. Tus datos quedan guardados solo en tu navegador."
  ],
  "article": [
    "Un buen presupuesto detalla qué incluye el trabajo, el precio de cada ítem, el total, la validez de la oferta y las condiciones de pago. Con esta herramienta armás ese documento en minutos y lo descargás en PDF.",
    "Podés discriminar el IVA o no, aplicar descuentos por ítem y elegir la moneda. Todos los cálculos se muestran paso a paso para que puedas verificarlos.",
    "Importante: este documento es un presupuesto, no una factura. No reemplaza una factura electrónica emitida por ARCA."
  ],
  "faqs": [
    {
      "q": "¿Un presupuesto tiene validez legal?",
      "a": "Un presupuesto es una oferta comercial. Puede generar obligaciones si el cliente lo acepta, pero no es un comprobante fiscal. Para eso necesitás emitir una factura."
    },
    {
      "q": "¿Qué debe incluir un presupuesto?",
      "a": "Tus datos y los del cliente, la fecha, un número de presupuesto, el detalle de ítems con precios, el total, la validez de la oferta y las condiciones de pago."
    },
    {
      "q": "¿Puedo poner mi logo?",
      "a": "Sí. Subís la imagen desde tu dispositivo y se incluye en el PDF. No se envía a ningún servidor."
    },
    {
      "q": "¿Cuál es la diferencia entre presupuesto y factura?",
      "a": "El presupuesto es una propuesta previa al trabajo. La factura es el comprobante fiscal que se emite al cobrar o entregar y está regulado por ARCA."
    },
    {
      "q": "¿Se guardan mis datos?",
      "a": "Solo en tu navegador, para que no tengas que volver a cargarlos. Podés borrarlos con el botón correspondiente."
    },
    {
      "q": "¿Puedo cobrar en dólares?",
      "a": "Sí. Podés elegir la moneda del presupuesto. El formato de los números sigue el estilo argentino."
    }
  ],
  "pro": "PDF sin marca, más plantillas, clientes guardados e historial de presupuestos.",
  "disclaimer": "Los documentos generados son presupuestos y no reemplazan una factura electrónica emitida por ARCA.",
  "privacy": "Tus datos y tu logo se procesan y se guardan únicamente en tu navegador. No se envían a ningún servidor."
};
