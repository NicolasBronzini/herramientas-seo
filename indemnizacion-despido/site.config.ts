export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Calculadora de Indemnización por Despido",
  "title": "Calcular indemnización por despido sin causa | Gratis",
  "description": "Estimá tu liquidación por despido sin causa: antigüedad, preaviso, integración del mes, SAC y vacaciones, con el paso a paso de cada rubro.",
  "keywords": [
    "calcular indemnización por despido",
    "liquidación final",
    "indemnización artículo 245",
    "preaviso omitido",
    "despido sin causa"
  ],
  "h1": "Calculá la indemnización por despido sin causa",
  "lead": "Ingresá tu fecha de ingreso, la fecha de despido y tu mejor sueldo para estimar los rubros de una liquidación. Cada cuenta se muestra paso a paso con el artículo que la respalda.",
  "howItWorks": [
    "Completá las fechas de ingreso y de despido y tu mejor remuneración mensual.",
    "Si conocés el tope indemnizatorio de tu convenio, cargalo; si no, se calcula sin tope.",
    "Revisá los rubros y abrí el paso a paso de cada uno."
  ],
  "article": [
    "En un despido sin causa, la Ley de Contrato de Trabajo prevé una indemnización por antigüedad (artículo 245) que equivale, en general, a un mes de sueldo por cada año de servicio o fracción mayor a tres meses, tomando como base la mejor remuneración mensual normal y habitual del último año. Existe un mínimo de un mes de sueldo y un tope que depende del convenio aplicable.",
    "Además suelen corresponder el preaviso (si no fue otorgado), la integración del mes de despido, el SAC proporcional, las vacaciones proporcionales no gozadas y los días trabajados del mes que no se hayan pagado.",
    "Esta herramienta da una estimación para orientarte. La normativa laboral cambia y cada caso tiene particularidades, por lo que conviene verificar la normativa vigente y consultar con un abogado laboral o con tu sindicato."
  ],
  "faqs": [
    {
      "q": "¿Qué es la indemnización por antigüedad?",
      "a": "Es el pago que corresponde ante un despido sin causa. En general equivale a un mes de sueldo por cada año trabajado o fracción mayor a tres meses, con un mínimo de un mes y un tope según el convenio."
    },
    {
      "q": "¿Qué pasa con el preaviso?",
      "a": "Si el empleador no avisa con anticipación, debe pagar el preaviso omitido: 15 días en período de prueba, un mes si la antigüedad es de hasta cinco años y dos meses si es mayor."
    },
    {
      "q": "¿Qué es la integración del mes de despido?",
      "a": "Si el despido no ocurre el último día del mes, se paga lo que faltaba para completar ese mes. Se calcula como el sueldo dividido 30 por los días restantes."
    },
    {
      "q": "¿Se cobra aguinaldo y vacaciones en un despido?",
      "a": "Sí. Corresponden el SAC proporcional del semestre en curso y las vacaciones proporcionales no gozadas, además del SAC sobre preaviso e integración."
    },
    {
      "q": "¿Qué es el tope indemnizatorio?",
      "a": "Es un límite que se aplica al sueldo que se toma como base de la indemnización. Depende del convenio colectivo aplicable, por eso la herramienta te deja cargarlo vos."
    },
    {
      "q": "¿Cuánto tiempo tengo para reclamar?",
      "a": "Los plazos de prescripción dependen de la normativa vigente y del tipo de reclamo. Consultá cuanto antes con un abogado laboral o con tu sindicato para no perder derechos."
    }
  ],
  "pro": "Descargá la liquidación con todo el detalle en PDF y guardá varios escenarios para comparar.",
  "disclaimer": "Estimación orientativa. No reemplaza el asesoramiento legal. Verificá la normativa vigente y tu convenio colectivo. Normativa revisada en diciembre de 2026.",
  "privacy": "Los datos que ingresás se procesan en tu navegador y no se envían ni se guardan en ningún servidor."
};
