import { describe, expect, it } from "vitest";
import { chequearSitio } from "./chequeo";
import { evaluar, evaluarCsp, PESOS, type Entrada } from "./evaluar";
import { obtener, type Pedir, type Respuesta } from "./http";
import { crearLimitador } from "./limite";
import { ErrorChequeo, ipEsPrivada, normalizarUrl, validarDestino } from "./ssrf";

const PUBLICA = "93.184.216.34";
const resolverPublico = async () => [PUBLICA];

describe("ipEsPrivada", () => {
  it.each([
    "127.0.0.1", "127.255.0.9", "10.0.0.1", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254",
    "0.0.0.0", "100.64.0.1", "224.0.0.1", "255.255.255.255", "::1", "::", "fc00::1", "fd12:3456::1", "fe80::1",
    "::ffff:127.0.0.1", "::ffff:10.1.2.3", "::ffff:7f00:1", "64:ff9b::a00:1", "ff02::1", "no-es-ip", "999.1.1.1",
  ])("bloquea %s", (ip) => expect(ipEsPrivada(ip)).toBe(true));

  it.each(["93.184.216.34", "8.8.8.8", "172.32.0.1", "172.15.255.255", "1.1.1.1", "2606:4700:4700::1111", "::ffff:8.8.8.8"])("permite %s", (ip) =>
    expect(ipEsPrivada(ip)).toBe(false)
  );
});

describe("normalizarUrl", () => {
  it("agrega https y acepta http", () => {
    expect(normalizarUrl("ejemplo.com").toString()).toBe("https://ejemplo.com/");
    expect(normalizarUrl("http://ejemplo.com/a").protocol).toBe("http:");
    expect(() => normalizarUrl("localhost:3000")).toThrow(/puertos 80 y 443/);
  });
  it("rechaza protocolos, credenciales, puertos raros y vacíos", () => {
    expect(() => normalizarUrl("")).toThrow(ErrorChequeo);
    expect(() => normalizarUrl("javascript:alert(1)")).toThrow(/http/);
    expect(() => normalizarUrl("file:///etc/passwd")).toThrow(/http/);
    expect(() => normalizarUrl("ftp://ejemplo.com")).toThrow(/http/);
    expect(() => normalizarUrl("https://usuario:clave@ejemplo.com")).toThrow(/usuario/);
    expect(() => normalizarUrl("https://ejemplo.com:8080")).toThrow(/puertos 80 y 443/);
    expect(() => normalizarUrl("https://ejemplo.com:22")).toThrow(/puertos/);
  });
  it("acepta los puertos 80 y 443 explícitos", () => {
    expect(() => normalizarUrl("https://ejemplo.com:443")).not.toThrow();
    expect(() => normalizarUrl("http://ejemplo.com:80")).not.toThrow();
  });
});

describe("validarDestino (SSRF)", () => {
  it("bloquea IP literales privadas, incluso en formatos disfrazados", async () => {
    for (const u of ["http://127.0.0.1", "http://169.254.169.254/latest/meta-data", "http://[::1]", "http://2130706433", "http://0x7f.1", "http://0177.0.0.1", "http://[::ffff:127.0.0.1]"]) {
      await expect(validarDestino(new URL(u), resolverPublico)).rejects.toMatchObject({ codigo: "bloqueada" });
    }
  });
  it("bloquea localhost y nombres internos", async () => {
    await expect(validarDestino(new URL("http://localhost"), resolverPublico)).rejects.toMatchObject({ codigo: "bloqueada" });
    await expect(validarDestino(new URL("http://app.localhost"), resolverPublico)).rejects.toMatchObject({ codigo: "bloqueada" });
    await expect(validarDestino(new URL("http://db.internal"), resolverPublico)).rejects.toMatchObject({ codigo: "bloqueada" });
  });
  it("bloquea dominios que resuelven a IP privadas, o a una mezcla", async () => {
    await expect(validarDestino(new URL("https://malo.com"), async () => ["10.0.0.5"])).rejects.toMatchObject({ codigo: "bloqueada" });
    await expect(validarDestino(new URL("https://malo.com"), async () => [PUBLICA, "192.168.0.1"])).rejects.toMatchObject({ codigo: "bloqueada" });
  });
  it("informa dominios inexistentes", async () => {
    await expect(validarDestino(new URL("https://no-existe.test"), async () => { throw new Error("ENOTFOUND"); })).rejects.toMatchObject({ codigo: "dns" });
    await expect(validarDestino(new URL("https://vacio.test"), async () => [])).rejects.toMatchObject({ codigo: "dns" });
  });
  it("devuelve las IP validadas para conectarse directamente", async () => {
    expect(await validarDestino(new URL("https://ejemplo.com"), resolverPublico)).toEqual([PUBLICA]);
  });
});

const resp = (status: number, headers: Respuesta["headers"] = {}, extra: Partial<Respuesta> = {}): Respuesta => ({ status, headers, ...extra });

describe("obtener (redirecciones)", () => {
  it("revalida la IP en cada redirección y bloquea una que apunta a la metadata de nube", async () => {
    const pedidas: string[] = [];
    const pedir: Pedir = async (u) => {
      pedidas.push(u.toString());
      return resp(302, { location: "http://169.254.169.254/latest/meta-data/" });
    };
    await expect(obtener(new URL("https://ejemplo.com"), { resolver: resolverPublico, pedir })).rejects.toMatchObject({ codigo: "bloqueada" });
    expect(pedidas).toEqual(["https://ejemplo.com/"]); // nunca llegó a pedir la IP interna
  });

  it("bloquea una redirección a un dominio que resuelve a una IP privada", async () => {
    const resolver = async (h: string) => (h === "interno.ejemplo.com" ? ["10.0.0.7"] : [PUBLICA]);
    const pedir: Pedir = async () => resp(301, { location: "https://interno.ejemplo.com/" });
    await expect(obtener(new URL("https://ejemplo.com"), { resolver, pedir })).rejects.toMatchObject({ codigo: "bloqueada" });
  });

  it("sigue redirecciones relativas hasta la respuesta final", async () => {
    let n = 0;
    const pedir: Pedir = async () => (n++ === 0 ? resp(301, { location: "/inicio" }) : resp(200, {}));
    const r = await obtener(new URL("https://ejemplo.com"), { resolver: resolverPublico, pedir });
    expect(r.urlFinal.pathname).toBe("/inicio");
    expect(r.saltos).toHaveLength(1);
  });

  it("corta después de 3 redirecciones", async () => {
    let n = 0;
    const pedir: Pedir = async () => resp(302, { location: `/r${++n}` });
    await expect(obtener(new URL("https://ejemplo.com"), { resolver: resolverPublico, pedir })).rejects.toMatchObject({ codigo: "redirecciones" });
    expect(n).toBe(4); // inicial + 3 redirecciones
  });

  it("rechaza redirecciones a puertos o protocolos no permitidos", async () => {
    const p1: Pedir = async () => resp(302, { location: "https://ejemplo.com:8443/" });
    await expect(obtener(new URL("https://ejemplo.com"), { resolver: resolverPublico, pedir: p1 })).rejects.toMatchObject({ codigo: "bloqueada" });
    const p2: Pedir = async () => resp(302, { location: "file:///etc/passwd" });
    await expect(obtener(new URL("https://ejemplo.com"), { resolver: resolverPublico, pedir: p2 })).rejects.toMatchObject({ codigo: "url_invalida" });
  });

  it("respeta el tiempo máximo total", async () => {
    let t = 0;
    const ahora = () => t;
    const pedir: Pedir = async () => {
      t += 9000; // la primera respuesta ya agotó el tiempo
      return resp(302, { location: "/otra" });
    };
    await expect(obtener(new URL("https://ejemplo.com"), { resolver: resolverPublico, pedir, ahora })).rejects.toMatchObject({ codigo: "timeout" });
  });

  it("propaga el timeout del pedido", async () => {
    const pedir: Pedir = async () => {
      throw new ErrorChequeo("timeout", "tardó");
    };
    await expect(obtener(new URL("https://ejemplo.com"), { resolver: resolverPublico, pedir })).rejects.toMatchObject({ codigo: "timeout" });
  });
});

const buenos: Entrada = {
  esHttps: true,
  headers: {
    "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
    "content-security-policy": "default-src 'self'; script-src 'self'; frame-ancestors 'none'",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=()",
    server: "cloudflare",
  },
  cookies: ["sid=1; Secure; HttpOnly; SameSite=Lax"],
  httpRedirigeAHttps: true,
  diasCertificado: 60,
};

describe("evaluar", () => {
  it("los pesos suman 100", () => {
    expect(Object.values(PESOS).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it("un sitio bien configurado saca A", () => {
    const r = evaluar(buenos);
    expect(r.nota).toBe(100);
    expect(r.letra).toBe("A");
  });

  it("un sitio sin nada saca F y explica cada punto", () => {
    const r = evaluar({ esHttps: false, headers: { server: "Apache/2.4.41", "x-powered-by": "PHP/7.4" }, cookies: ["a=1"], httpRedirigeAHttps: false, diasCertificado: null });
    expect(r.letra).toBe("F");
    expect(r.nota).toBeLessThan(20);
    expect(r.bajarDetalle[r.bajarDetalle.length - 1]).toContain(`${r.nota}%`);
    expect(r.items.find((i) => i.id === "filtracion")?.estado).toBe("mejorable");
  });

  it("los ítems que no aplican no restan nota", () => {
    const r = evaluar({ ...buenos, cookies: [], httpRedirigeAHttps: null });
    expect(r.nota).toBe(100);
    expect(r.items.find((i) => i.id === "cookies")?.estado).toBe("na");
  });

  it("detecta HSTS corto y cookies a medias", () => {
    const r = evaluar({ ...buenos, headers: { ...buenos.headers, "strict-transport-security": "max-age=3600" }, cookies: ["a=1; Secure; HttpOnly; SameSite=Lax", "b=2"] });
    expect(r.items.find((i) => i.id === "hsts")?.estado).toBe("mejorable");
    expect(r.items.find((i) => i.id === "cookies")?.estado).toBe("mejorable");
  });

  it("acepta frame-ancestors como alternativa a X-Frame-Options", () => {
    const sinCsp = { ...buenos.headers };
    delete sinCsp["content-security-policy"];
    expect(evaluar({ ...buenos, headers: sinCsp }).items.find((i) => i.id === "frames")?.estado).toBe("falta");
    expect(evaluar({ ...buenos, headers: { ...sinCsp, "x-frame-options": "DENY" } }).items.find((i) => i.id === "frames")?.estado).toBe("bien");
  });
});

describe("evaluarCsp", () => {
  it("marca señales débiles", () => {
    expect(evaluarCsp("").estado).toBe("falta");
    expect(evaluarCsp("default-src 'self'").estado).toBe("bien");
    expect(evaluarCsp("script-src 'self' 'unsafe-inline'").estado).toBe("mejorable");
    expect(evaluarCsp("script-src 'self' 'unsafe-eval'").estado).toBe("mejorable");
    expect(evaluarCsp("script-src *").estado).toBe("mejorable");
    expect(evaluarCsp("img-src 'self'").estado).toBe("mejorable");
    expect(evaluarCsp("script-src 'self' 'unsafe-inline' 'nonce-abc'").estado).toBe("bien");
  });
});

describe("chequearSitio (integrado, sin red)", () => {
  it("arma el informe completo", async () => {
    const pedir: Pedir = async (u) => (u.protocol === "http:" ? resp(301, { location: "https://ejemplo.com/" }) : resp(200, buenos.headers, { certVence: new Date(Date.now() + 90 * 86400000).toISOString() }));
    const r = await chequearSitio("ejemplo.com", { resolver: resolverPublico, pedir });
    expect(r.letra).toBe("A");
    expect(r.cabecerasVistas["strict-transport-security"]).toContain("max-age");
    expect(r.items.find((i) => i.id === "certificado")?.estado).toBe("bien");
    expect(r.items.find((i) => i.id === "redireccion")?.estado).toBe("bien");
  });

  it("bloquea URLs hacia IP privadas antes de hacer cualquier pedido", async () => {
    let pedidos = 0;
    const pedir: Pedir = async () => { pedidos++; return resp(200); };
    await expect(chequearSitio("http://192.168.0.10/admin", { resolver: resolverPublico, pedir })).rejects.toMatchObject({ codigo: "bloqueada" });
    expect(pedidos).toBe(0);
  });
});

describe("limitador", () => {
  it("permite hasta el máximo por ventana y luego libera", () => {
    let t = 0;
    const permitir = crearLimitador(3, 1000, () => t);
    expect([permitir("a"), permitir("a"), permitir("a"), permitir("a")]).toEqual([true, true, true, false]);
    expect(permitir("b")).toBe(true);
    t = 1500;
    expect(permitir("a")).toBe(true);
  });
});
