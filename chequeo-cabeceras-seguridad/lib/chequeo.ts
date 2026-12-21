import { evaluar, type Entrada } from "./evaluar";
import { obtener, type Pedir, type Respuesta } from "./http";
import { ErrorChequeo, normalizarUrl, type Resolver } from "./ssrf";

export type Informe = {
  ok: true;
  urlConsultada: string;
  urlFinal: string;
  redirecciones: string[];
  status: number;
  nota: number;
  letra: string;
  items: ReturnType<typeof evaluar>["items"];
  calculo: string[];
  cabecerasVistas: Record<string, string>;
};

const VISTAS = ["strict-transport-security", "content-security-policy", "x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy", "server", "x-powered-by"];

function cookiesDe(r: Respuesta): string[] {
  const v = r.headers["set-cookie"];
  return Array.isArray(v) ? v : v ? [v] : [];
}

export async function chequearSitio(
  entrada: string,
  deps: { resolver?: Resolver; pedir?: Pedir; ahora?: () => number } = {}
): Promise<Informe> {
  const inicio = normalizarUrl(entrada);
  const { respuesta, urlFinal, saltos } = await obtener(inicio, deps);
  const esHttps = urlFinal.protocol === "https:";

  // ¿La versión http redirige a https?
  let redirige: boolean | null = null;
  try {
    const http = new URL(urlFinal.toString());
    http.protocol = "http:";
    http.port = "";
    const r = await obtener(http, deps, { seguir: false });
    const loc = r.respuesta.headers["location"];
    if ([301, 302, 303, 307, 308].includes(r.respuesta.status) && typeof loc === "string") {
      redirige = new URL(loc, http).protocol === "https:";
    } else {
      redirige = false;
    }
  } catch (e) {
    redirige = e instanceof ErrorChequeo && e.codigo === "bloqueada" ? null : null;
  }

  let dias: number | null = null;
  if (respuesta.certVence) dias = Math.floor((new Date(respuesta.certVence).getTime() - (deps.ahora?.() ?? Date.now())) / 86400000);

  const entradaEval: Entrada = { esHttps, headers: respuesta.headers, cookies: cookiesDe(respuesta), httpRedirigeAHttps: redirige, diasCertificado: dias };
  const r = evaluar(entradaEval);

  const cabecerasVistas: Record<string, string> = {};
  for (const k of VISTAS) {
    const v = respuesta.headers[k];
    if (v) cabecerasVistas[k] = (Array.isArray(v) ? v.join(", ") : v).slice(0, 500);
  }
  return {
    ok: true,
    urlConsultada: inicio.toString(),
    urlFinal: urlFinal.toString(),
    redirecciones: saltos,
    status: respuesta.status,
    nota: r.nota,
    letra: r.letra,
    items: r.items,
    calculo: r.bajarDetalle,
    cabecerasVistas,
  };
}
