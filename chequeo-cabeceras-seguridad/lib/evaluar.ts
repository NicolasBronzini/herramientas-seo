export type Estado = "bien" | "mejorable" | "falta" | "na";
export type Riesgo = "alto" | "medio" | "bajo";

export type Item = {
  id: string;
  nombre: string;
  peso: number;
  estado: Estado;
  riesgo: Riesgo;
  detalle: string;
  porQueImporta: string;
  puntos: number;
  /** Aporte máximo posible; 0 si el ítem no aplica (no cuenta para la nota) */
  aplicable: number;
};

export type Entrada = {
  esHttps: boolean;
  headers: Record<string, string | string[] | undefined>;
  /** Líneas Set-Cookie */
  cookies: string[];
  /** true/false si se pudo comprobar; null si no se pudo */
  httpRedirigeAHttps: boolean | null;
  /** Días hasta el vencimiento del certificado; null si no hay dato */
  diasCertificado: number | null;
};

export const PESOS: Record<string, number> = {
  hsts: 20,
  redireccion: 10,
  csp: 20,
  nosniff: 8,
  frames: 10,
  referrer: 7,
  permissions: 5,
  filtracion: 5,
  cookies: 10,
  certificado: 5,
};

const FRACCION: Record<Estado, number> = { bien: 1, mejorable: 0.5, falta: 0, na: 0 };

function h(headers: Entrada["headers"], nombre: string): string {
  const v = headers[nombre.toLowerCase()];
  return Array.isArray(v) ? v.join(", ") : v ?? "";
}

function directiva(csp: string, nombre: string): string | null {
  for (const parte of csp.split(";")) {
    const p = parte.trim();
    const [n, ...resto] = p.split(/\s+/);
    if (n?.toLowerCase() === nombre) return resto.join(" ");
  }
  return null;
}

export function evaluarCsp(csp: string): { estado: Estado; detalle: string } {
  if (!csp.trim()) return { estado: "falta", detalle: "No hay política de contenido (CSP)." };
  const fuenteScripts = directiva(csp, "script-src") ?? directiva(csp, "default-src");
  const problemas: string[] = [];
  if (fuenteScripts === null) problemas.push("no limita de dónde se cargan los scripts (falta script-src o default-src)");
  else {
    if (/'unsafe-inline'/i.test(fuenteScripts) && !/'nonce-|'sha(256|384|512)-/i.test(fuenteScripts)) problemas.push("permite scripts en línea ('unsafe-inline')");
    if (/'unsafe-eval'/i.test(fuenteScripts)) problemas.push("permite eval ('unsafe-eval')");
    if (/(^|\s)\*(\s|$)/.test(fuenteScripts) || /(^|\s)https?:(\s|$)/.test(fuenteScripts)) problemas.push("acepta scripts de cualquier origen (*)");
    if (/(^|\s)data:/.test(fuenteScripts)) problemas.push("acepta scripts data:");
  }
  if (problemas.length) return { estado: "mejorable", detalle: `Hay CSP, pero ${problemas.join("; ")}.` };
  return { estado: "bien", detalle: "Hay una política de contenido sin las señales débiles más comunes." };
}

function evaluarCookies(cookies: string[], esHttps: boolean): { estado: Estado; detalle: string } {
  if (cookies.length === 0) return { estado: "na", detalle: "El sitio no envía cookies en la primera respuesta." };
  let perfectas = 0;
  const faltas = new Set<string>();
  for (const c of cookies) {
    const partes = c.split(";").map((x) => x.trim().toLowerCase());
    const f: string[] = [];
    if (esHttps && !partes.includes("secure")) f.push("Secure");
    if (!partes.includes("httponly")) f.push("HttpOnly");
    if (!partes.some((x) => x.startsWith("samesite="))) f.push("SameSite");
    if (f.length === 0) perfectas++;
    f.forEach((x) => faltas.add(x));
  }
  if (perfectas === cookies.length) return { estado: "bien", detalle: `Las ${cookies.length} cookies tienen Secure, HttpOnly y SameSite.` };
  const lista = Array.from(faltas).join(", ");
  return {
    estado: perfectas > 0 ? "mejorable" : "falta",
    detalle: `${cookies.length - perfectas} de ${cookies.length} cookies no tienen todas las banderas. Faltan: ${lista}.`,
  };
}

export function evaluar(e: Entrada): { items: Item[]; nota: number; letra: string; bajarDetalle: string[] } {
  const items: Item[] = [];
  const add = (id: string, nombre: string, riesgo: Riesgo, r: { estado: Estado; detalle: string }, porQueImporta: string) => {
    const peso = PESOS[id];
    const aplicable = r.estado === "na" ? 0 : peso;
    items.push({ id, nombre, peso, estado: r.estado, riesgo, detalle: r.detalle, porQueImporta, puntos: Math.round(peso * FRACCION[r.estado] * 10) / 10, aplicable });
  };

  // HSTS
  const hsts = h(e.headers, "strict-transport-security");
  if (!e.esHttps) add("hsts", "Strict-Transport-Security (HSTS)", "alto", { estado: "falta", detalle: "El sitio se sirve por http, sin cifrado." }, "Obliga al navegador a usar siempre HTTPS y evita ataques que degradan la conexión.");
  else if (!hsts) add("hsts", "Strict-Transport-Security (HSTS)", "alto", { estado: "falta", detalle: "No está la cabecera HSTS." }, "Obliga al navegador a usar siempre HTTPS y evita ataques que degradan la conexión.");
  else {
    const m = hsts.match(/max-age\s*=\s*(\d+)/i);
    const edad = m ? Number(m[1]) : 0;
    add(
      "hsts",
      "Strict-Transport-Security (HSTS)",
      "alto",
      edad >= 15552000
        ? { estado: "bien", detalle: `HSTS activo con max-age de ${Math.round(edad / 86400)} días${/includesubdomains/i.test(hsts) ? " e incluye subdominios" : ""}.` }
        : { estado: "mejorable", detalle: `HSTS activo pero con max-age corto (${Math.round(edad / 86400)} días). Lo recomendado es al menos 180 días.` },
      "Obliga al navegador a usar siempre HTTPS y evita ataques que degradan la conexión."
    );
  }

  // Redirección http → https
  add(
    "redireccion",
    "Redirección de http a https",
    "medio",
    e.httpRedirigeAHttps === null
      ? { estado: "na", detalle: "No pudimos comprobar el puerto 80." }
      : e.httpRedirigeAHttps
        ? { estado: "bien", detalle: "La versión http redirige a https." }
        : { estado: "falta", detalle: "La versión http no redirige a https." },
    "Quien escriba la dirección sin https debería terminar en la versión cifrada."
  );

  // CSP
  add("csp", "Content-Security-Policy (CSP)", "alto", evaluarCsp(h(e.headers, "content-security-policy")), "Limita qué scripts y recursos puede cargar la página; es la defensa principal contra XSS.");

  // nosniff
  const xcto = h(e.headers, "x-content-type-options").toLowerCase();
  add("nosniff", "X-Content-Type-Options", "medio", /nosniff/.test(xcto) ? { estado: "bien", detalle: "Está en nosniff." } : { estado: "falta", detalle: "Falta X-Content-Type-Options: nosniff." }, "Evita que el navegador adivine el tipo de un archivo y ejecute como script algo que no lo es.");

  // Frames
  const xfo = h(e.headers, "x-frame-options").toUpperCase();
  const fa = directiva(h(e.headers, "content-security-policy"), "frame-ancestors");
  add(
    "frames",
    "Protección contra clickjacking",
    "medio",
    fa !== null || /^(DENY|SAMEORIGIN)/.test(xfo)
      ? { estado: "bien", detalle: fa !== null ? "frame-ancestors está definido en la CSP." : `X-Frame-Options: ${xfo}.` }
      : xfo
        ? { estado: "mejorable", detalle: `X-Frame-Options tiene un valor poco útil (${xfo}).` }
        : { estado: "falta", detalle: "Ni X-Frame-Options ni frame-ancestors están definidos." },
    "Impide que otro sitio muestre el tuyo dentro de un marco invisible para engañar a tus usuarios."
  );

  // Referrer
  const rp = h(e.headers, "referrer-policy").toLowerCase();
  const rpBuenas = ["no-referrer", "same-origin", "strict-origin", "strict-origin-when-cross-origin", "origin", "origin-when-cross-origin"];
  const valores = rp.split(",").map((x) => x.trim()).filter(Boolean);
  const ultimo = valores[valores.length - 1] ?? "";
  add(
    "referrer",
    "Referrer-Policy",
    "bajo",
    !rp
      ? { estado: "falta", detalle: "No está definida." }
      : rpBuenas.includes(ultimo)
        ? { estado: "bien", detalle: `Valor: ${ultimo}.` }
        : { estado: "mejorable", detalle: `Valor poco restrictivo: ${ultimo}.` },
    "Controla cuánta información de tu dirección se envía a otros sitios cuando alguien hace clic en un enlace."
  );

  // Permissions-Policy
  add(
    "permissions",
    "Permissions-Policy",
    "bajo",
    h(e.headers, "permissions-policy") ? { estado: "bien", detalle: "Está definida." } : h(e.headers, "feature-policy") ? { estado: "mejorable", detalle: "Usa Feature-Policy, que quedó obsoleta." } : { estado: "falta", detalle: "No está definida." },
    "Apaga funciones del navegador que tu sitio no usa (cámara, micrófono, geolocalización)."
  );

  // Filtración de información
  const server = h(e.headers, "server");
  const powered = h(e.headers, "x-powered-by");
  const filtra: string[] = [];
  if (powered) filtra.push(`X-Powered-By: ${powered}`);
  if (/\d+\.\d+/.test(server)) filtra.push(`Server: ${server}`);
  add("filtracion", "Cabeceras que revelan tecnología", "bajo", filtra.length ? { estado: "mejorable", detalle: `Se expone ${filtra.join(" y ")}.` } : { estado: "bien", detalle: "No se exponen versiones del servidor ni del framework." }, "Mostrar versiones exactas le facilita a un atacante buscar vulnerabilidades conocidas.");

  // Cookies
  add("cookies", "Cookies seguras", "medio", evaluarCookies(e.cookies, e.esHttps), "Las banderas Secure, HttpOnly y SameSite protegen las sesiones de robo y de envíos no deseados.");

  // Certificado
  add(
    "certificado",
    "Certificado HTTPS",
    "alto",
    !e.esHttps
      ? { estado: "falta", detalle: "El sitio no usa HTTPS." }
      : e.diasCertificado === null
        ? { estado: "na", detalle: "No pudimos leer el vencimiento." }
        : e.diasCertificado < 15
          ? { estado: "mejorable", detalle: `El certificado vence en ${e.diasCertificado} días.` }
          : { estado: "bien", detalle: `Certificado válido, vence en ${e.diasCertificado} días.` },
    "Un certificado vencido o inválido hace que los navegadores muestren una advertencia a tus visitantes."
  );

  const aplicable = items.reduce((a, i) => a + i.aplicable, 0);
  const puntos = items.reduce((a, i) => a + i.puntos, 0);
  const nota = aplicable > 0 ? Math.round((puntos / aplicable) * 100) : 0;
  const letra = nota >= 90 ? "A" : nota >= 80 ? "B" : nota >= 65 ? "C" : nota >= 50 ? "D" : nota >= 35 ? "E" : "F";
  const bajarDetalle = [
    ...items.filter((i) => i.aplicable > 0).map((i) => `${i.nombre}: ${i.puntos} de ${i.peso} puntos`),
    `Suma: ${Math.round(puntos * 10) / 10} de ${aplicable} puntos posibles = ${nota}%`,
  ];
  return { items, nota, letra, bajarDetalle };
}
