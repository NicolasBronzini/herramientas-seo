import { isIP } from "node:net";

export class ErrorChequeo extends Error {
  constructor(
    public codigo: "url_invalida" | "bloqueada" | "dns" | "timeout" | "redirecciones" | "conexion" | "certificado" | "limite",
    message: string
  ) {
    super(message);
    this.name = "ErrorChequeo";
  }
}

function v4aNum(ip: string): number[] | null {
  const p = ip.split(".");
  if (p.length !== 4) return null;
  const n = p.map((x) => (/^\d{1,3}$/.test(x) ? Number(x) : NaN));
  return n.some((x) => !(x >= 0 && x <= 255)) ? null : n;
}

function privadaV4(n: number[]): boolean {
  const [a, b, c] = n;
  return (
    a === 0 || // "esta red"
    a === 10 ||
    (a === 100 && b >= 64 && b <= 127) || // CGNAT
    a === 127 ||
    (a === 169 && b === 254) || // link-local y metadata de nube
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && c === 0) ||
    (a === 192 && b === 0 && c === 2) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    a >= 224 // multicast, reservado y broadcast
  );
}

/** Expande una IPv6 a 8 grupos de 16 bits. Devuelve null si no es válida. */
function expandirV6(ip: string): number[] | null {
  let s = ip.toLowerCase().split("%")[0];
  // Si termina en IPv4 con puntos, convertirla a dos grupos hex
  const m = s.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/);
  if (m) {
    const v4 = v4aNum(m[2]);
    if (!v4) return null;
    s = `${m[1]}${((v4[0] << 8) | v4[1]).toString(16)}:${((v4[2] << 8) | v4[3]).toString(16)}`;
  }
  const mitades = s.split("::");
  if (mitades.length > 2) return null;
  const izq = mitades[0] ? mitades[0].split(":") : [];
  const der = mitades.length === 2 && mitades[1] ? mitades[1].split(":") : [];
  const faltan = 8 - izq.length - der.length;
  if (mitades.length === 1 ? izq.length !== 8 : faltan < 1) return null;
  const todos = mitades.length === 1 ? izq : [...izq, ...Array(faltan).fill("0"), ...der];
  const out = todos.map((x) => (/^[0-9a-f]{1,4}$/.test(x) ? parseInt(x, 16) : NaN));
  return out.some((x) => Number.isNaN(x)) || out.length !== 8 ? null : out;
}

/** true si la IP es privada, loopback, link-local, metadata, multicast o reservada (o no se puede interpretar). */
export function ipEsPrivada(ip: string): boolean {
  const tipo = isIP(ip);
  if (tipo === 4) {
    const n = v4aNum(ip);
    return !n || privadaV4(n);
  }
  if (tipo === 6) {
    const g = expandirV6(ip);
    if (!g) return true;
    const [a, b, c, d, e, f, g6, h] = g;
    if (g.every((x) => x === 0)) return true; // ::
    if (g.slice(0, 7).every((x) => x === 0) && h === 1) return true; // ::1
    // IPv4 mapeada (::ffff:a.b.c.d) o compatible (::a.b.c.d)
    if (a === 0 && b === 0 && c === 0 && d === 0 && e === 0 && (f === 0xffff || f === 0)) {
      return privadaV4([g6 >> 8, g6 & 255, h >> 8, h & 255]);
    }
    // NAT64 64:ff9b::/96
    if (a === 0x64 && b === 0xff9b && c === 0 && d === 0 && e === 0 && f === 0) {
      return privadaV4([g6 >> 8, g6 & 255, h >> 8, h & 255]);
    }
    if ((a & 0xfe00) === 0xfc00) return true; // fc00::/7
    if ((a & 0xffc0) === 0xfe80) return true; // fe80::/10
    if ((a & 0xff00) === 0xff00) return true; // multicast
    if (a === 0x2001 && b === 0x0db8) return true; // documentación
    if (a === 0x2002) {
      // 6to4: contiene una IPv4 en b y c
      return privadaV4([b >> 8, b & 255, c >> 8, c & 255]);
    }
    return false;
  }
  return true;
}

export function normalizarUrl(entrada: string): URL {
  let t = (entrada ?? "").trim();
  if (!t) throw new ErrorChequeo("url_invalida", "Escribí la dirección de un sitio.");
  if (t.length > 2048) throw new ErrorChequeo("url_invalida", "La dirección es demasiado larga.");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^[^/]*:\d+(\/|$)/.test(t)) {
      throw new ErrorChequeo("url_invalida", "Solo se aceptan direcciones http y https.");
    }
    t = `https://${t}`;
  }
  let url: URL;
  try {
    url = new URL(t);
  } catch {
    throw new ErrorChequeo("url_invalida", "La dirección no es válida.");
  }
  verificarUrl(url);
  return url;
}

/** Reglas de protocolo, credenciales y puertos. Se reaplica en cada redirección. */
export function verificarUrl(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ErrorChequeo("url_invalida", "Solo se aceptan direcciones http y https.");
  }
  if (url.username || url.password) {
    throw new ErrorChequeo("url_invalida", "La dirección no puede incluir usuario ni contraseña.");
  }
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new ErrorChequeo("bloqueada", "Solo se pueden analizar sitios en los puertos 80 y 443.");
  }
  if (!url.hostname) throw new ErrorChequeo("url_invalida", "La dirección no tiene dominio.");
}

export type Resolver = (host: string) => Promise<string[]>;

/**
 * Resuelve el dominio y exige que TODAS las IP sean públicas.
 * Devuelve las IP validadas para conectarse directamente a ellas (evita DNS rebinding).
 */
export async function validarDestino(url: URL, resolver: Resolver): Promise<string[]> {
  verificarUrl(url);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (ipEsPrivada(host)) throw new ErrorChequeo("bloqueada", "No se pueden analizar direcciones internas o privadas.");
    return [host];
  }
  if (/^localhost$|\.localhost$|\.local$|\.internal$/i.test(host)) {
    throw new ErrorChequeo("bloqueada", "No se pueden analizar direcciones internas o privadas.");
  }
  let ips: string[];
  try {
    ips = await resolver(host);
  } catch {
    throw new ErrorChequeo("dns", "No encontramos ese dominio. Revisá que esté bien escrito.");
  }
  if (ips.length === 0) throw new ErrorChequeo("dns", "No encontramos ese dominio. Revisá que esté bien escrito.");
  if (ips.some(ipEsPrivada)) throw new ErrorChequeo("bloqueada", "Ese dominio apunta a una dirección interna o privada, y no se puede analizar.");
  return ips;
}
