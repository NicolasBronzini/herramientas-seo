export type Severidad = "critica" | "alta" | "media" | "baja" | "info";

export type Hallazgo = {
  id: string;
  tipo: string;
  archivo: string;
  linea: number;
  severidad: Severidad;
  /** Valor con solo el inicio y el final visibles */
  enmascarado: string;
  /** Qué regla lo detectó */
  regla: string;
  /** Cómo se llegó a la conclusión (paso a paso) */
  pasos: string[];
  queHacer: string;
  probablementePublica: boolean;
  entropia?: number;
};

type Detector = {
  id: string;
  tipo: string;
  regex: RegExp;
  severidad: Severidad;
  regla: string;
  queHacer: string;
  /** Si devuelve false, se descarta la coincidencia */
  validar?: (valor: string, linea: string) => boolean;
  /** Si devuelve true, es probable que sea una clave pensada para ser pública */
  publica?: (valor: string, linea: string) => boolean;
  /** Valor a mostrar enmascarado (por defecto, toda la coincidencia) */
  grupo?: number;
};

const ROTAR = "Revocá y rotá la clave ahora mismo: al quedar en el código, puede considerarse comprometida. Después sacala del código y usá variables de entorno.";

export function entropia(s: string): number {
  if (!s) return 0;
  const cuentas = new Map<string, number>();
  for (const c of s) cuentas.set(c, (cuentas.get(c) ?? 0) + 1);
  let h = 0;
  for (const n of cuentas.values()) {
    const p = n / s.length;
    h -= p * Math.log2(p);
  }
  return h;
}

export function enmascarar(valor: string): string {
  const v = valor.trim();
  if (v.length <= 8) return `${v.slice(0, 1)}${"•".repeat(Math.max(3, v.length - 1))}`;
  if (v.length <= 16) return `${v.slice(0, 3)}…${v.slice(-2)}`;
  return `${v.slice(0, 4)}…${v.slice(-4)}`;
}

const MARCADORES_FALSOS = new RegExp(
  [
    "^(?:your|tu|my|mi|test|prueba)[_-]",
    "^(?:example|ejemplo|sample|changeme|change-me|placeholder|dummy|fake|xxx|<|\\$\\{|\\{\\{|%|\\*+$|process\\.env|import\\.meta|os\\.environ|env\\(|getenv)",
    "^(?:null|none|undefined|true|false|secret|password|contrase\u00f1a|token|apikey|api_key|todo|test|prueba)$",
  ].join("|"),
  "i"
);

function parecePlaceholder(v: string): boolean {
  const t = v.replace(/^["'`]|["'`]$/g, "");
  return MARCADORES_FALSOS.test(t) || /^(.)\1{5,}$/.test(t) || /^[xX*•.\-_]+$/.test(t);
}

function base64urlADecodificar(s: string): string | null {
  try {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    if (typeof atob === "function") {
      const bin = atob(pad);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    }
    return Buffer.from(pad, "base64").toString("utf8");
  } catch {
    return null;
  }
}

export function decodificarJwt(jwt: string): { payload: Record<string, unknown> | null; header: Record<string, unknown> | null } {
  const [h, p] = jwt.split(".");
  const parse = (x: string | undefined) => {
    if (!x) return null;
    const t = base64urlADecodificar(x);
    if (!t) return null;
    try {
      const o = JSON.parse(t);
      return o && typeof o === "object" ? (o as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  };
  return { header: parse(h), payload: parse(p) };
}

export const DETECTORES: Detector[] = [
  {
    id: "aws-access-key",
    tipo: "Clave de acceso de AWS",
    regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
    severidad: "critica",
    regla: "Empieza con AKIA o ASIA seguido de 16 letras mayúsculas o números (20 caracteres en total).",
    queHacer: `${ROTAR} En AWS: IAM → Usuarios → Credenciales de seguridad → desactivar y eliminar la clave.`,
  },
  {
    id: "anthropic",
    tipo: "Clave de API de Anthropic",
    regex: /\bsk-ant-[A-Za-z0-9_-]{20,}/g,
    severidad: "critica",
    regla: "Empieza con sk-ant- seguido de al menos 20 caracteres.",
    queHacer: `${ROTAR} Se gestiona en la consola de Anthropic → API keys.`,
  },
  {
    id: "openai",
    tipo: "Clave de API de OpenAI",
    regex: /\bsk-(?!ant-)(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,}/g,
    severidad: "critica",
    regla: "Empieza con sk- (o sk-proj-) seguido de al menos 20 caracteres.",
    queHacer: `${ROTAR} Se gestiona en platform.openai.com → API keys.`,
    validar: (v) => !/^sk-[a-z]+(?:-[a-z]+)+$/i.test(v) && entropia(v) > 3.2,
  },
  {
    id: "stripe-live",
    tipo: "Clave secreta de Stripe (producción)",
    regex: /\b(?:sk|rk)_live_[0-9a-zA-Z]{24,}/g,
    severidad: "critica",
    regla: "Empieza con sk_live_ o rk_live_ seguido de al menos 24 caracteres.",
    queHacer: `${ROTAR} En Stripe: Desarrolladores → Claves de API → Rotar clave.`,
  },
  {
    id: "stripe-test",
    tipo: "Clave secreta de Stripe (pruebas)",
    regex: /\b(?:sk|rk)_test_[0-9a-zA-Z]{24,}/g,
    severidad: "baja",
    regla: "Empieza con sk_test_ seguido de al menos 24 caracteres.",
    queHacer: "Es una clave de pruebas: no mueve dinero real, pero igual no debería estar en el código. Pasala a una variable de entorno.",
  },
  {
    id: "github-token",
    tipo: "Token de GitHub",
    regex: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})/g,
    severidad: "critica",
    regla: "Empieza con ghp_, gho_, ghu_, ghs_, ghr_ o github_pat_ y tiene el largo de un token de GitHub.",
    queHacer: `${ROTAR} En GitHub: Settings → Developer settings → Personal access tokens → Revoke.`,
  },
  {
    id: "slack",
    tipo: "Token de Slack",
    regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}/g,
    severidad: "alta",
    regla: "Empieza con xoxb-, xoxa-, xoxp-, xoxr- o xoxs- seguido de al menos 10 caracteres.",
    queHacer: `${ROTAR} En Slack: api.slack.com/apps → tu app → Install App / OAuth.`,
  },
  {
    id: "sendgrid",
    tipo: "Clave de API de SendGrid",
    regex: /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/g,
    severidad: "alta",
    regla: "Formato SG.<22 caracteres>.<43 caracteres>.",
    queHacer: ROTAR,
  },
  {
    id: "google-api",
    tipo: "Clave de API de Google",
    regex: /\bAIza[0-9A-Za-z_-]{35}\b/g,
    severidad: "media",
    regla: "Empieza con AIza seguido de 35 caracteres.",
    queHacer:
      "Si es la clave de la configuración web de Firebase o de Maps, está pensada para ir en el cliente: asegurate de restringirla por dominio y por API en la consola de Google Cloud. Si es una clave de servidor, rotala.",
    publica: (_v, linea) => /firebase|apiKey|authDomain|maps/i.test(linea),
  },
  {
    id: "private-key",
    tipo: "Clave privada",
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/g,
    severidad: "critica",
    regla: "Encabezado de un bloque de clave privada (BEGIN … PRIVATE KEY).",
    queHacer: "Generá un par de claves nuevo y reemplazá la pública donde se use. Guardá la privada en un gestor de secretos, nunca en el repositorio.",
  },
  {
    id: "db-url",
    tipo: "URL de base de datos con usuario y contraseña",
    regex: /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|rediss|amqps?):\/\/[^\s:/@'"`]+:([^\s@/'"`]+)@[^\s/'"`]+/gi,
    severidad: "critica",
    regla: "URL de conexión con el formato protocolo://usuario:contraseña@host.",
    queHacer: `${ROTAR} Cambiá la contraseña del usuario de la base de datos y restringí qué IP pueden conectarse.`,
    grupo: 0,
    validar: (v) => {
      const m = v.match(/:\/\/[^:]+:([^@]+)@/);
      const clave = m ? m[1] : "";
      return !!clave && !parecePlaceholder(clave) && !/^(?:password|pass|clave|pwd|\*+|x+)$/i.test(clave);
    },
  },
];

const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;
const ASIGNACION = /\b([A-Za-z0-9_.-]*(?:password|passwd|pwd|secret|token|api[_-]?key|apikey|auth[_-]?key|private[_-]?key|access[_-]?key|client[_-]?secret)[A-Za-z0-9_.-]*)["']?\s*[:=]\s*["'`]?([^\s"'`,;)}\]]{8,})/gi;
const VAR_PUBLICA = /\b((?:NEXT_PUBLIC|VITE|REACT_APP|EXPO_PUBLIC|PUBLIC|NUXT_PUBLIC)_[A-Z0-9_]*(?:SECRET|PRIVATE|PASSWORD|SERVICE_ROLE)[A-Z0-9_]*)\s*[:=]/g;

const EXT_BINARIAS = /\.(?:png|jpe?g|gif|webp|ico|bmp|svgz?|pdf|zip|gz|tgz|rar|7z|tar|woff2?|ttf|otf|eot|mp[34]|mov|avi|webm|wasm|exe|dll|so|dylib|class|jar|lock|map|psd|ai|sketch)$/i;
const CARPETAS_IGNORADAS = /(?:^|\/)(?:node_modules|\.git|\.next|dist|build|vendor|__pycache__|\.venv|venv|coverage)\//;

export function debeIgnorarse(ruta: string): boolean {
  return EXT_BINARIAS.test(ruta) || CARPETAS_IGNORADAS.test(ruta.replace(/\\/g, "/"));
}

export const MAX_BYTES_ARCHIVO = 5 * 1024 * 1024;
const TROZO = 2000;
const SOLAPE = 200;

function* trozos(linea: string): Generator<string> {
  if (linea.length <= TROZO) {
    yield linea;
    return;
  }
  for (let i = 0; i < linea.length; i += TROZO - SOLAPE) {
    yield linea.slice(i, i + TROZO);
    if (i + TROZO >= linea.length) break;
  }
}

function pasosEntropia(valor: string, h: number, umbral: number): string[] {
  const distintos = new Set(valor).size;
  return [
    `Largo del valor: ${valor.length} caracteres, de los cuales ${distintos} son distintos.`,
    `Entropía de Shannon = −Σ p·log₂(p) sobre la frecuencia de cada carácter = ${h.toFixed(2)} bits por carácter.`,
    `Umbral: ${umbral.toFixed(1)}. ${h >= umbral ? "Lo supera, así que parece una clave aleatoria y no una palabra." : "No lo supera."}`,
  ];
}

/** Escanea un texto y devuelve los hallazgos. Los valores nunca se devuelven completos. */
export function escanearTexto(texto: string, archivo = "texto pegado"): Hallazgo[] {
  const out: Hallazgo[] = [];
  const vistos = new Set<string>();
  const lineas = texto.split(/\r\n|\r|\n/);
  let n = 0;

  const agregar = (h: Omit<Hallazgo, "id" | "archivo" | "linea">, linea: number, valor: string) => {
    const clave = `${linea}|${valor}`;
    if (vistos.has(clave)) return false;
    // Si otro hallazgo de la misma línea ya contiene este valor, no lo repetimos
    for (const k of vistos) {
      if (!k.startsWith(`${linea}|`)) continue;
      const otro = k.slice(String(linea).length + 1);
      if (otro.includes(valor) || valor.includes(otro)) return false;
    }
    vistos.add(clave);
    out.push({ ...h, id: `${archivo}:${linea}:${out.length}`, archivo, linea });
    return true;
  };

  for (const original of lineas) {
    n++;
    for (const l of trozos(original)) {
      if (l.length < 8) continue;

      // 1) Detectores con formato propio
      for (const d of DETECTORES) {
        d.regex.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = d.regex.exec(l))) {
          const valor = m[0];
          if (d.validar && !d.validar(valor, l)) continue;
          const publica = d.publica?.(valor, l) ?? false;
          const mostrado = d.id === "db-url" ? valor.replace(/(:\/\/[^:]+:)([^@]+)(@)/, (_x, a, b, c) => `${a}${enmascarar(b)}${c}`) : enmascarar(valor);
          agregar(
            {
              tipo: d.tipo,
              severidad: publica ? "info" : d.severidad,
              enmascarado: mostrado,
              regla: d.regla,
              pasos: [`Regla aplicada: ${d.regla}`, `Coincidencia en la línea ${n}.`, ...(publica ? ["El contexto (firebase, apiKey, maps) sugiere que es una clave pensada para el cliente."] : [])],
              queHacer: d.queHacer,
              probablementePublica: publica,
            },
            n,
            valor
          );
          if (m[0].length === 0) d.regex.lastIndex++;
        }
      }

      // 2) JWT
      JWT.lastIndex = 0;
      let j: RegExpExecArray | null;
      while ((j = JWT.exec(l))) {
        const jwt = j[0];
        const { payload } = decodificarJwt(jwt);
        const rol = typeof payload?.role === "string" ? payload.role : "";
        const pasos = ["Formato JWT: tres partes en base64 separadas por puntos, y la primera empieza con eyJ.", payload ? "Se decodificó el contenido (payload) en tu navegador." : "No se pudo decodificar el contenido."];
        if (rol) pasos.push(`El payload dice role = "${rol}".`);
        if (rol === "service_role") {
          agregar({ tipo: "JWT de Supabase con rol service_role", severidad: "critica", enmascarado: enmascarar(jwt), regla: "JWT cuyo payload tiene role = service_role.", pasos, queHacer: `Esta clave se salta todas las reglas de seguridad de la base de datos. ${ROTAR} En Supabase: Settings → API → regenerar el JWT secret. Usala solo en el servidor.`, probablementePublica: false }, n, jwt);
        } else if (rol === "anon") {
          agregar({ tipo: "JWT de Supabase con rol anon", severidad: "info", enmascarado: enmascarar(jwt), regla: "JWT cuyo payload tiene role = anon.", pasos, queHacer: "La clave anon está pensada para ir en el navegador. Es segura solo si tenés activadas las políticas RLS (Row Level Security) en todas tus tablas.", probablementePublica: true }, n, jwt);
        } else {
          const sinExp = payload && !("exp" in payload);
          if (sinExp) pasos.push("El token no tiene fecha de vencimiento (exp).");
          agregar({ tipo: sinExp ? "JWT sin vencimiento" : "JWT", severidad: sinExp ? "media" : "baja", enmascarado: enmascarar(jwt), regla: "Cadena con formato JWT.", pasos, queHacer: "Si es un token de sesión real o de servicio, invalidalo y no lo dejes en el código. Si es de ejemplo, ignoralo.", probablementePublica: false }, n, jwt);
        }
      }

      // 3) Variables públicas que parecen secretas
      VAR_PUBLICA.lastIndex = 0;
      let v: RegExpExecArray | null;
      while ((v = VAR_PUBLICA.exec(l))) {
        agregar(
          {
            tipo: "Variable pública con nombre de secreto",
            severidad: "alta",
            enmascarado: v[1],
            regla: "El nombre empieza con NEXT_PUBLIC_, VITE_, REACT_APP_ o similar (se incluye en el navegador) y contiene SECRET, PRIVATE, PASSWORD o SERVICE_ROLE.",
            pasos: ["Las variables con ese prefijo se copian al código que descarga cualquier visitante.", `El nombre ${v[1]} sugiere que guarda un secreto.`],
            queHacer: "Quitá el prefijo público y leé el valor solo en código de servidor. Si ya estuvo publicada, rotá la clave.",
            probablementePublica: false,
          },
          n,
          v[1]
        );
      }

      // 4) Asignaciones sospechosas por entropía
      ASIGNACION.lastIndex = 0;
      let a: RegExpExecArray | null;
      while ((a = ASIGNACION.exec(l))) {
        const nombre = a[1];
        const valor = a[2];
        if (parecePlaceholder(valor) || /^(?:https?:|[./~]|[a-z_]+\()/i.test(valor) || /^[a-z]+$/i.test(valor)) continue;
        if (/^[A-Z][A-Z0-9_]+$/.test(valor) && valor.includes("_")) continue; // nombre de otra variable
        const h = entropia(valor);
        const umbral = valor.length >= 16 ? 3.3 : 3.0;
        if (h < umbral) continue;
        if (/^[0-9a-f]{40,}$/i.test(valor) && /(?:integrity|checksum|hash|sha)/i.test(nombre)) continue;
        const ok = agregar(
          {
            tipo: "Posible secreto en una asignación",
            severidad: "media",
            enmascarado: enmascarar(valor),
            regla: "El nombre de la variable sugiere un secreto (password, secret, token, api_key…) y el valor parece aleatorio.",
            pasos: [`La variable "${nombre}" tiene un nombre típico de secreto.`, ...pasosEntropia(valor, h, umbral)],
            queHacer: "Si es un secreto real, pasalo a una variable de entorno y rotalo. Si es un ejemplo o un valor público, podés ignorarlo.",
            probablementePublica: false,
            entropia: Math.round(h * 100) / 100,
          },
          n,
          valor
        );
        if (!ok) continue;
      }
    }
  }
  return out;
}

const ORDEN: Record<Severidad, number> = { critica: 0, alta: 1, media: 2, baja: 3, info: 4 };

export function ordenar(h: Hallazgo[]): Hallazgo[] {
  return [...h].sort((a, b) => ORDEN[a.severidad] - ORDEN[b.severidad] || a.archivo.localeCompare(b.archivo) || a.linea - b.linea);
}

export function resumen(h: Hallazgo[]): Record<Severidad, number> {
  const r: Record<Severidad, number> = { critica: 0, alta: 0, media: 0, baja: 0, info: 0 };
  for (const x of h) r[x.severidad]++;
  return r;
}

/** Heurística simple para saber si un buffer es texto (sin bytes NUL en los primeros 8 KB). */
export function pareceTexto(bytes: Uint8Array): boolean {
  const n = Math.min(bytes.length, 8192);
  for (let i = 0; i < n; i++) if (bytes[i] === 0) return false;
  return true;
}
