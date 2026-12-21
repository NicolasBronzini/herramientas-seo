import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import type { TLSSocket } from "node:tls";
import { ErrorChequeo, normalizarUrl, validarDestino, type Resolver } from "./ssrf";

export type Respuesta = {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  /** Fecha de vencimiento del certificado (solo https) */
  certVence?: string;
};

export type Pedir = (url: URL, ip: string, msRestantes: number) => Promise<Respuesta>;

export const MAX_REDIRECCIONES = 3;
export const TIMEOUT_MS = 8000;

export const resolverDns: Resolver = async (host) => {
  const r = await dns.promises.lookup(host, { all: true, verbatim: true });
  return r.map((x) => x.address);
};

const CODIGOS_CERT = new Set([
  "CERT_HAS_EXPIRED",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "CERT_NOT_YET_VALID",
]);

/** Pide solo las cabeceras: se conecta a la IP ya validada, sin cookies, y descarta el cuerpo. */
export const pedirReal: Pedir = (url, ip, msRestantes) =>
  new Promise<Respuesta>((resolve, reject) => {
    const esHttps = url.protocol === "https:";
    const modulo = esHttps ? https : http;
    const familia = ip.includes(":") ? 6 : 4;
    const req = modulo.request(
      {
        protocol: url.protocol,
        hostname: url.hostname.replace(/^\[|\]$/g, ""),
        port: url.port || (esHttps ? 443 : 80),
        path: `${url.pathname}${url.search}`,
        method: "GET",
        headers: {
          "user-agent": "VerificadorDeCabeceras/1.0 (lectura pasiva de cabeceras publicas)",
          accept: "text/html,*/*;q=0.8",
          "accept-encoding": "identity",
          connection: "close",
        },
        // Conectar a la IP validada: evita que el DNS cambie entre la validación y la conexión
        lookup: (_h, opts, cb) => {
          const o = opts as { all?: boolean };
          if (o?.all) (cb as unknown as (e: null, a: { address: string; family: number }[]) => void)(null, [{ address: ip, family: familia }]);
          else (cb as unknown as (e: null, a: string, f: number) => void)(null, ip, familia);
        },
        timeout: msRestantes,
        maxHeaderSize: 32 * 1024,
      } as https.RequestOptions,
      (res) => {
        let certVence: string | undefined;
        if (esHttps) {
          const cert = (res.socket as TLSSocket).getPeerCertificate?.();
          if (cert && cert.valid_to) certVence = new Date(cert.valid_to).toISOString();
        }
        resolve({ status: res.statusCode ?? 0, headers: res.headers as Respuesta["headers"], certVence });
        res.destroy(); // no leemos el cuerpo
      }
    );
    const timer = setTimeout(() => req.destroy(new ErrorChequeo("timeout", "El sitio tardó demasiado en responder.")), msRestantes);
    req.on("timeout", () => req.destroy(new ErrorChequeo("timeout", "El sitio tardó demasiado en responder.")));
    req.on("error", (e: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      if (e instanceof ErrorChequeo) return reject(e);
      if (e.code && CODIGOS_CERT.has(e.code)) return reject(new ErrorChequeo("certificado", `El certificado del sitio no es válido (${e.code}).`));
      if (e.code === "ENOTFOUND") return reject(new ErrorChequeo("dns", "No encontramos ese dominio."));
      reject(new ErrorChequeo("conexion", "No pudimos conectarnos al sitio."));
    });
    req.on("close", () => clearTimeout(timer));
    req.end();
  });

export type Resultado = { respuesta: Respuesta; urlFinal: URL; saltos: string[] };

/** Sigue hasta 3 redirecciones; en cada una vuelve a validar protocolo, puerto y la IP de destino. */
export async function obtener(
  inicio: URL,
  deps: { resolver?: Resolver; pedir?: Pedir; ahora?: () => number } = {},
  opciones: { seguir?: boolean } = {}
): Promise<Resultado> {
  const resolver = deps.resolver ?? resolverDns;
  const pedir = deps.pedir ?? pedirReal;
  const ahora = deps.ahora ?? Date.now;
  const limite = ahora() + TIMEOUT_MS;
  let url = inicio;
  const saltos: string[] = [];
  for (let i = 0; i <= MAX_REDIRECCIONES; i++) {
    const ips = await validarDestino(url, resolver);
    const restante = limite - ahora();
    if (restante <= 0) throw new ErrorChequeo("timeout", "El sitio tardó demasiado en responder.");
    const respuesta = await pedir(url, ips[0], restante);
    const loc = respuesta.headers["location"];
    const esRedir = [301, 302, 303, 307, 308].includes(respuesta.status) && typeof loc === "string";
    if (!esRedir || opciones.seguir === false) return { respuesta, urlFinal: url, saltos };
    if (i === MAX_REDIRECCIONES) throw new ErrorChequeo("redirecciones", "El sitio redirige demasiadas veces (más de 3).");
    let siguiente: URL;
    try {
      siguiente = new URL(loc, url);
    } catch {
      throw new ErrorChequeo("url_invalida", "El sitio redirige a una dirección inválida.");
    }
    saltos.push(siguiente.toString());
    url = siguiente;
  }
  throw new ErrorChequeo("redirecciones", "El sitio redirige demasiadas veces (más de 3).");
}

export { normalizarUrl };
