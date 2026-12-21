export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Calculadora de CUIL y CUIT",
  "title": "Calcular CUIL con DNI | Calculadora y validador de CUIT",
  "description": "Calculá tu CUIL o CUIT con el DNI en segundos y validá cualquier número con el paso a paso del dígito verificador. Gratis y sin registro.",
  "keywords": [
    "calcular CUIL con DNI",
    "calcular CUIT",
    "validar CUIT",
    "cuál es mi CUIL",
    "dígito verificador CUIL"
  ],
  "h1": "Calculá tu CUIL o CUIT con el DNI",
  "lead": "Ingresá tu DNI y obtené el número completo con su dígito verificador. También podés validar un CUIL o CUIT que ya tengas, viendo cómo se calcula cada paso.",
  "howItWorks": [
    "Elegí si querés calcular un número o validar uno existente.",
    "Ingresá el DNI y el tipo de persona (masculino, femenino o sociedad).",
    "Copiá el resultado y, si querés, abrí el paso a paso para ver cómo se obtuvo el dígito verificador."
  ],
  "article": [
    "El CUIL (Clave Única de Identificación Laboral) y el CUIT (Clave Única de Identificación Tributaria) son números de 11 dígitos. Los dos primeros indican el tipo de persona, los ocho siguientes son el DNI y el último es un dígito verificador que se calcula con una fórmula fija.",
    "Para calcularlo se multiplica cada uno de los primeros diez dígitos por una serie de factores, se suman los resultados y se obtiene el resto de dividir por 11. A partir de ese resto se determina el dígito final. Esta herramienta hace esa cuenta y te muestra cada paso.",
    "El resultado es un cálculo matemático: sirve para completar formularios y verificar que un número esté bien escrito, pero no confirma que la persona exista ni que esté inscripta. Para eso consultá los sistemas oficiales de ARCA o ANSES."
  ],
  "faqs": [
    {
      "q": "¿Qué es el CUIL?",
      "a": "Es la Clave Única de Identificación Laboral, un número de 11 dígitos que identifica a una persona en relación de dependencia o en el sistema de seguridad social. Se forma con un prefijo, el DNI y un dígito verificador."
    },
    {
      "q": "¿Cuál es la diferencia entre CUIL y CUIT?",
      "a": "Tienen el mismo formato. El CUIL lo usan los trabajadores en relación de dependencia y el CUIT identifica a quienes tributan, como autónomos, monotributistas y empresas. Para una misma persona, normalmente ambos números coinciden."
    },
    {
      "q": "¿Cómo se calcula el dígito verificador?",
      "a": "Se multiplican los primeros diez dígitos por 5, 4, 3, 2, 7, 6, 5, 4, 3 y 2, se suman los productos y se calcula el resto de dividir por 11. Si el resto es 0 el dígito es 0; si es 1 se cambia el prefijo a 23 y el dígito pasa a ser 9 (hombres) o 4 (mujeres); en cualquier otro caso el dígito es 11 menos el resto."
    },
    {
      "q": "¿Por qué mi CUIL empieza con 23?",
      "a": "Cuando el resto de la cuenta da 1, la fórmula no permite un dígito válido con el prefijo 20 o 27. En ese caso el prefijo pasa a ser 23 y se recalcula el dígito. Es un caso poco frecuente pero válido."
    },
    {
      "q": "¿Dónde consulto mi CUIL oficial?",
      "a": "En el sitio de ANSES (Mi ANSES) o con tu recibo de sueldo. Para el CUIT, en el sitio de ARCA. Esta herramienta solo calcula el número, no consulta bases oficiales."
    },
    {
      "q": "¿Sirve para sociedades?",
      "a": "Sí. Elegí la opción de sociedad y escribí el número que corresponda a la persona jurídica. Los prefijos habituales son 30, 33 y 34."
    }
  ],
  "pro": "Calculá cientos de CUIL a la vez: pegá una lista de DNI y descargá un CSV con los resultados.",
  "disclaimer": "El cálculo es matemático y no confirma la existencia ni la inscripción de una persona. Para datos oficiales consultá ARCA o ANSES.",
  "privacy": "Los números que ingresás se procesan en tu navegador y no se envían ni se guardan en ningún servidor."
};
