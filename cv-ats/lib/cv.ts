export type Plantilla = "clasica" | "moderna" | "compacta";
export type SeccionId = "resumen" | "experiencia" | "educacion" | "habilidades" | "idiomas" | "certificaciones" | "proyectos";

export type Experiencia = { id: string; puesto: string; empresa: string; desde: string; hasta: string; bullets: string };
export type Educacion = { id: string; titulo: string; institucion: string; desde: string; hasta: string };
export type Proyecto = { id: string; nombre: string; descripcion: string };

export type CV = {
  nombre: string;
  titular: string;
  email: string;
  telefono: string;
  ubicacion: string;
  linkedin: string;
  web: string;
  resumen: string;
  experiencia: Experiencia[];
  educacion: Educacion[];
  habilidades: string;
  idiomas: string;
  certificaciones: string;
  proyectos: Proyecto[];
  orden: SeccionId[];
  ocultas: SeccionId[];
  plantilla: Plantilla;
};

export const TITULOS: Record<SeccionId, string> = {
  resumen: "Resumen profesional",
  experiencia: "Experiencia",
  educacion: "Educación",
  habilidades: "Habilidades",
  idiomas: "Idiomas",
  certificaciones: "Certificaciones",
  proyectos: "Proyectos",
};

export const ORDEN_INICIAL: SeccionId[] = ["resumen", "experiencia", "educacion", "habilidades", "idiomas", "certificaciones", "proyectos"];

const uid = () => Math.random().toString(36).slice(2, 9);
export const expVacia = (): Experiencia => ({ id: uid(), puesto: "", empresa: "", desde: "", hasta: "", bullets: "" });
export const eduVacia = (): Educacion => ({ id: uid(), titulo: "", institucion: "", desde: "", hasta: "" });
export const proyVacio = (): Proyecto => ({ id: uid(), nombre: "", descripcion: "" });

export function cvVacio(): CV {
  return {
    nombre: "",
    titular: "",
    email: "",
    telefono: "",
    ubicacion: "",
    linkedin: "",
    web: "",
    resumen: "",
    experiencia: [expVacia()],
    educacion: [eduVacia()],
    habilidades: "",
    idiomas: "",
    certificaciones: "",
    proyectos: [],
    orden: [...ORDEN_INICIAL],
    ocultas: ["proyectos"],
    plantilla: "clasica",
  };
}

export function cvEjemplo(): CV {
  return {
    ...cvVacio(),
    nombre: "Martina Rossi",
    titular: "Analista de Marketing Digital",
    email: "martina.rossi@ejemplo.com",
    telefono: "+54 9 11 5555-0000",
    ubicacion: "Córdoba, Argentina",
    linkedin: "linkedin.com/in/martina-rossi",
    resumen:
      "Analista de marketing digital con 4 años de experiencia en campañas pagas y SEO para comercio electrónico. Especializada en reportes de rendimiento y optimización de presupuesto.",
    experiencia: [
      {
        id: "e1",
        puesto: "Analista de Marketing",
        empresa: "Tienda Sur",
        desde: "03/2022",
        hasta: "Actualidad",
        bullets:
          "Gestioné un presupuesto mensual de USD 8.000 en Google y Meta Ads\nReduje el costo por adquisición un 22% en 6 meses\nImplementé reportes semanales en Looker Studio para 5 áreas",
      },
      {
        id: "e2",
        puesto: "Asistente de Marketing",
        empresa: "Agencia Norte",
        desde: "02/2020",
        hasta: "02/2022",
        bullets: "Coordiné la publicación de contenido para 12 clientes\nAumenté un 35% el tráfico orgánico de 3 sitios",
      },
    ],
    educacion: [{ id: "d1", titulo: "Licenciatura en Comunicación", institucion: "Universidad Nacional de Córdoba", desde: "2015", hasta: "2019" }],
    habilidades: "Google Ads, Meta Ads, SEO, Google Analytics 4, Looker Studio, Excel",
    idiomas: "Español (nativo)\nInglés (avanzado, C1)",
  };
}

export function normalizar(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function bulletsDe(texto: string): string[] {
  return texto
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s•\-–*·]+/, "").trim())
    .filter(Boolean);
}

export function lineasDe(texto: string): string[] {
  return texto
    .split(/\r?\n|,/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export const VERBOS_ACCION = [
  "Lideré", "Coordiné", "Gestioné", "Desarrollé", "Implementé", "Diseñé", "Optimicé", "Reduje", "Aumenté", "Logré",
  "Creé", "Mejoré", "Automaticé", "Administré", "Analicé", "Capacité", "Negocié", "Planifiqué", "Organicé", "Supervisé",
  "Lancé", "Construí", "Migré", "Integré", "Redacté", "Atendí", "Vendí", "Entrené", "Presenté", "Resolví",
];

export const EJEMPLOS_BULLETS: { rol: string; bullets: string[] }[] = [
  {
    rol: "Ventas / atención comercial",
    bullets: ["Superé la meta mensual de ventas en un 15% durante 6 meses seguidos", "Atendí a más de 40 clientes por día con un 95% de satisfacción", "Cerré 12 cuentas nuevas en el primer trimestre"],
  },
  {
    rol: "Desarrollo de software",
    bullets: ["Desarrollé una API en Node.js que redujo el tiempo de respuesta un 40%", "Implementé pruebas automáticas que bajaron los errores en producción un 30%", "Migré 3 servicios a la nube sin interrupciones"],
  },
  {
    rol: "Administración",
    bullets: ["Administré la facturación de más de 200 clientes con cero errores en el año", "Reduje un 20% los tiempos de cierre mensual automatizando planillas", "Coordiné la agenda de 4 directivos"],
  },
  {
    rol: "Atención al cliente",
    bullets: ["Resolví el 92% de los reclamos en el primer contacto", "Capacité a 8 nuevos ingresos en el uso del sistema de tickets", "Reduje el tiempo medio de respuesta de 24 a 6 horas"],
  },
];

export function empiezaConVerbo(bullet: string): boolean {
  const palabra = bullet.trim().split(/\s+/)[0] ?? "";
  if (!palabra) return false;
  const n = normalizar(palabra.replace(/[^\p{L}]/gu, ""));
  if (VERBOS_ACCION.some((v) => normalizar(v) === n)) return true;
  // Primera persona o tercera del pretérito: terminada en é, í, ó (con tilde en el original)
  return /[éíó]$/i.test(palabra.replace(/[^\p{L}]/gu, "")) && n.length >= 4;
}

export function tieneNumero(texto: string): boolean {
  return /\d/.test(texto);
}

export function palabras(texto: string): number {
  return texto.trim() ? texto.trim().split(/\s+/).length : 0;
}

export function seccionVisible(cv: CV, s: SeccionId): boolean {
  return !cv.ocultas.includes(s);
}

export function seccionVacia(cv: CV, s: SeccionId): boolean {
  switch (s) {
    case "resumen":
      return !cv.resumen.trim();
    case "experiencia":
      return !cv.experiencia.some((e) => e.puesto.trim() || e.empresa.trim());
    case "educacion":
      return !cv.educacion.some((e) => e.titulo.trim() || e.institucion.trim());
    case "habilidades":
      return !cv.habilidades.trim();
    case "idiomas":
      return !cv.idiomas.trim();
    case "certificaciones":
      return !cv.certificaciones.trim();
    case "proyectos":
      return !cv.proyectos.some((p) => p.nombre.trim() || p.descripcion.trim());
  }
}

export function totalPalabras(cv: CV): number {
  let t = palabras(cv.nombre) + palabras(cv.titular) + palabras(cv.resumen) + palabras(cv.habilidades) + palabras(cv.idiomas) + palabras(cv.certificaciones);
  for (const e of cv.experiencia) t += palabras(`${e.puesto} ${e.empresa} ${e.bullets}`);
  for (const e of cv.educacion) t += palabras(`${e.titulo} ${e.institucion}`);
  for (const p of cv.proyectos) t += palabras(`${p.nombre} ${p.descripcion}`);
  return t;
}

// ---------- Chequeador ATS ----------

export type Chequeo = {
  id: string;
  titulo: string;
  peso: number;
  /** fracción cumplida entre 0 y 1 */
  cumplido: number;
  puntos: number;
  detalle: string;
  consejo: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function chequearAts(cv: CV): { puntaje: number; chequeos: Chequeo[]; pasos: { label: string; detail: string }[] } {
  const chequeos: Chequeo[] = [];
  const add = (c: Omit<Chequeo, "puntos">) => chequeos.push({ ...c, puntos: Math.round(c.peso * c.cumplido * 10) / 10 });

  const emailOk = EMAIL.test(cv.email.trim());
  add({
    id: "email",
    titulo: "Email válido",
    peso: 10,
    cumplido: emailOk ? 1 : 0,
    detalle: emailOk ? "Tenés un email de contacto." : "Falta el email o no parece válido.",
    consejo: "Usá un email profesional, sin apodos.",
  });

  const telOk = cv.telefono.replace(/\D/g, "").length >= 8;
  add({
    id: "telefono",
    titulo: "Teléfono",
    peso: 10,
    cumplido: telOk ? 1 : 0,
    detalle: telOk ? "Tenés un teléfono de contacto." : "Falta el teléfono (mínimo 8 dígitos).",
    consejo: "Incluí el código de área o de país.",
  });

  const nRes = palabras(cv.resumen);
  const resOk = nRes >= 25 && nRes <= 80;
  add({
    id: "resumen",
    titulo: "Resumen de 2 a 4 líneas",
    peso: 10,
    cumplido: resOk ? 1 : nRes === 0 ? 0 : 0.5,
    detalle: `Tu resumen tiene ${nRes} palabras (lo ideal es entre 25 y 80).`,
    consejo: "Contá en pocas líneas tu rol, años de experiencia y especialidad.",
  });

  const exps = cv.experiencia.filter((e) => e.puesto.trim() || e.empresa.trim());
  const conDos = exps.filter((e) => bulletsDe(e.bullets).length >= 2).length;
  add({
    id: "bullets",
    titulo: "Al menos 2 logros por experiencia",
    peso: 20,
    cumplido: exps.length ? conDos / exps.length : 0,
    detalle: exps.length ? `${conDos} de ${exps.length} experiencias tienen 2 o más logros.` : "No cargaste experiencias.",
    consejo: "Escribí un logro por línea. Si no tenés experiencia, sumá proyectos o prácticas.",
  });

  const todos = exps.flatMap((e) => bulletsDe(e.bullets));
  const conVerbo = todos.filter(empiezaConVerbo).length;
  add({
    id: "verbos",
    titulo: "Los logros empiezan con verbo de acción",
    peso: 15,
    cumplido: todos.length ? Math.min(1, conVerbo / todos.length / 0.7) : 0,
    detalle: todos.length ? `${conVerbo} de ${todos.length} logros empiezan con verbo (meta: 70%).` : "No hay logros para evaluar.",
    consejo: "Empezá con verbos en pasado: Lideré, Implementé, Reduje…",
  });

  const conNum = todos.filter(tieneNumero).length;
  add({
    id: "numeros",
    titulo: "Logros medibles (con números)",
    peso: 15,
    cumplido: todos.length ? Math.min(1, conNum / todos.length / (1 / 3)) : 0,
    detalle: todos.length ? `${conNum} de ${todos.length} logros incluyen números (meta: 1 de cada 3).` : "No hay logros para evaluar.",
    consejo: "Sumá porcentajes, cantidades, plazos o montos.",
  });

  const visibles = ORDEN_INICIAL.filter((s) => seccionVisible(cv, s));
  const vacias = visibles.filter((s) => seccionVacia(cv, s));
  add({
    id: "vacias",
    titulo: "Sin secciones vacías",
    peso: 10,
    cumplido: visibles.length ? (visibles.length - vacias.length) / visibles.length : 0,
    detalle: vacias.length ? `Secciones vacías: ${vacias.map((s) => TITULOS[s]).join(", ")}.` : "Todas las secciones visibles tienen contenido.",
    consejo: "Completá o desactivá las secciones que no uses.",
  });

  const total = totalPalabras(cv);
  const largoOk = total >= 200 && total <= 800;
  add({
    id: "largo",
    titulo: "Largo razonable",
    peso: 10,
    cumplido: largoOk ? 1 : total === 0 ? 0 : total < 200 ? total / 200 : Math.max(0, 1 - (total - 800) / 400),
    detalle: `Tu CV tiene unas ${total} palabras (lo ideal: entre 200 y 800, cabe en 1 o 2 páginas).`,
    consejo: total < 200 ? "Agregá más detalle a tus logros." : "Recortá lo que no aporte al puesto.",
  });

  const nombreOk = cv.nombre.trim().length > 2;
  add({
    id: "nombre",
    titulo: "Nombre completo",
    peso: 0,
    cumplido: nombreOk ? 1 : 0,
    detalle: nombreOk ? "Tenés nombre." : "Falta tu nombre.",
    consejo: "Es el primer dato que busca el ATS.",
  });

  const puntaje = Math.round(chequeos.reduce((a, c) => a + c.puntos, 0));
  const pasos = chequeos
    .filter((c) => c.peso > 0)
    .map((c) => ({
      label: `${c.titulo}: ${Math.round(c.cumplido * 100)}% cumplido × peso ${c.peso}`,
      detail: `${Math.round(c.cumplido * 100)}% de ${c.peso} = ${c.puntos} puntos`,
    }));
  pasos.push({ label: "Puntaje total = suma de los puntos", detail: `${chequeos.map((c) => c.puntos).filter((_, i) => chequeos[i].peso > 0).join(" + ")} = ${puntaje} / 100` });
  return { puntaje, chequeos, pasos };
}

export function importarCv(texto: string): CV {
  let data: unknown;
  try {
    data = JSON.parse(texto);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  if (!data || typeof data !== "object") throw new Error("El archivo no tiene el formato de un CV.");
  const base = cvVacio();
  const d = data as Partial<CV>;
  const arr = <T,>(v: unknown, def: T[]): T[] => (Array.isArray(v) ? (v as T[]) : def);
  const orden = arr<SeccionId>(d.orden, base.orden).filter((s) => ORDEN_INICIAL.includes(s));
  for (const s of ORDEN_INICIAL) if (!orden.includes(s)) orden.push(s);
  return {
    ...base,
    ...d,
    experiencia: arr(d.experiencia, base.experiencia),
    educacion: arr(d.educacion, base.educacion),
    proyectos: arr(d.proyectos, base.proyectos),
    orden,
    ocultas: arr<SeccionId>(d.ocultas, base.ocultas).filter((s) => ORDEN_INICIAL.includes(s)),
    plantilla: d.plantilla === "moderna" || d.plantilla === "compacta" ? d.plantilla : "clasica",
  };
}
