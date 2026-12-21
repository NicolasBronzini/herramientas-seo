export type SiteConfig = {
  siteName: string; title: string; description: string; keywords: string[];
  h1: string; lead: string; howItWorks: string[]; article: string[];
  faqs: { q: string; a: string }[]; pro: string; disclaimer: string; privacy: string;
};

export const config: SiteConfig = {
  "siteName": "Calculadora de Aguinaldo y Vacaciones",
  "title": "Calcular aguinaldo (SAC) y vacaciones | Calculadora gratis",
  "description": "Calculá tu aguinaldo (SAC) completo o proporcional y el pago de tus vacaciones, con el paso a paso de cada cuenta. Gratis y sin registro.",
  "keywords": [
    "calcular aguinaldo",
    "cuánto cobro de aguinaldo",
    "aguinaldo proporcional",
    "calcular vacaciones",
    "SAC"
  ],
  "h1": "Calculá tu aguinaldo y tus vacaciones",
  "lead": "Ingresá tu mejor sueldo del semestre y tu fecha de ingreso para saber cuánto te corresponde de aguinaldo, o calculá los días y el pago de tus vacaciones. Ves cada cuenta paso a paso.",
  "howItWorks": [
    "Elegí la pestaña de aguinaldo o la de vacaciones.",
    "Completá tu remuneración y las fechas que te pida la herramienta.",
    "Revisá el resultado y abrí el paso a paso para ver cómo se calculó cada valor."
  ],
  "article": [
    "El aguinaldo, o sueldo anual complementario (SAC), equivale al 50% de la mejor remuneración mensual, normal y habitual, que cobraste en cada semestre (de enero a junio y de julio a diciembre). Si trabajaste el semestre completo se paga entero; si ingresaste durante el semestre, se paga en proporción a los días trabajados.",
    "Las vacaciones se calculan según la antigüedad: 14 días corridos hasta 5 años, 21 días de más de 5 a 10 años, 28 días de más de 10 a 20 años y 35 días con más de 20 años. Para el valor de las vacaciones se suele dividir el sueldo mensual por 25 y multiplicar por los días que te corresponden.",
    "Los resultados son orientativos: tu convenio colectivo o tu recibo de sueldo pueden incluir conceptos adicionales. Los porcentajes de descuento son editables para que puedas ajustarlos."
  ],
  "faqs": [
    {
      "q": "¿Cuándo se cobra el aguinaldo?",
      "a": "Se paga en dos cuotas por año, correspondientes al primer y al segundo semestre. El vencimiento legal de cada cuota es a fin de junio y a fin de diciembre, con un plazo de gracia de unos días hábiles. Verificá las fechas vigentes."
    },
    {
      "q": "¿Cómo se calcula si entré a mitad de año?",
      "a": "Se toma la mitad de tu mejor remuneración del semestre y se multiplica por los días trabajados dividido los días del semestre. La herramienta hace esa cuenta con tu fecha de ingreso."
    },
    {
      "q": "¿Qué se incluye en la mejor remuneración?",
      "a": "Se considera la mayor remuneración mensual, normal y habitual del semestre, incluyendo adicionales que cobrás de forma regular. No suelen incluirse conceptos no habituales o extraordinarios."
    },
    {
      "q": "¿Se descuenta algo del aguinaldo?",
      "a": "Sí, el aguinaldo tiene aportes de ley como jubilación, obra social y PAMI. Por eso la herramienta te muestra un neto aproximado con porcentajes que podés editar."
    },
    {
      "q": "¿Cuántos días de vacaciones me corresponden?",
      "a": "Depende de la antigüedad: 14 días corridos hasta 5 años, 21 de más de 5 a 10 años, 28 de más de 10 a 20 años y 35 con más de 20 años. Tu convenio puede mejorar esos valores."
    },
    {
      "q": "¿Cómo se calculan las vacaciones proporcionales?",
      "a": "Si trabajaste menos de seis meses en el año, te corresponde un día de descanso por cada 20 días de trabajo efectivo. La herramienta lo calcula con las fechas que ingreses."
    }
  ],
  "pro": "Guardá tus cálculos, descargalos en PDF y calculá para varios empleados a la vez.",
  "disclaimer": "Cálculo orientativo. Consultá tu recibo de sueldo y tu convenio colectivo. Normativa revisada en diciembre de 2026.",
  "privacy": "Los montos y fechas que ingresás se procesan en tu navegador y no se envían ni se guardan en ningún servidor."
};
