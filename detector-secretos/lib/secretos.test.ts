import { describe, expect, it } from "vitest";
import { debeIgnorarse, decodificarJwt, enmascarar, entropia, escanearTexto, ordenar, pareceTexto, resumen } from "./secretos";

// Los secretos falsos se arman en tiempo de ejecución para que el repo no contenga cadenas con formato de claves reales
// (y no salte la protección de secretos de GitHub al subirlo).
const b64u = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const jwt = (payload: unknown) => `${b64u({ alg: "HS256", typ: "JWT" })}.${b64u(payload)}.${"firma".repeat(6)}`;
const rep = (c: string, n: number) => c.repeat(n);
const alfa = "aB3dE5gH7jK9mN1pQ3sT5vW7yZ2";

const FALSAS = {
  aws: "AK" + "IA" + "ABCDEFGHIJKLMNOP",
  google: "AI" + "za" + "SyA1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q",
  github: "gh" + "p_" + "aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789",
  githubPat: "github_" + "pat_" + "11ABCDEFG0aBcDeFgHiJkL_" + rep("x1", 10),
  stripe: "sk" + "_live_" + "51HxYzAbCdEfGhIjKlMnOpQrSt",
  stripeTest: "sk" + "_test_" + "51HxYzAbCdEfGhIjKlMnOpQrSt",
  slack: "xo" + "xb-" + "123456789012-abcdefABCDEF1234",
  openai: "sk" + "-proj-" + alfa + "Rt9Lw",
  anthropic: "sk" + "-ant-" + "api03-" + alfa + "XyZ",
  clavePrivada: "-----BEGIN " + "RSA PRIVATE KEY-----",
  sendgrid: "S" + "G." + "abcdefghijklmnopqrstuv" + "." + "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG",
  db: "post" + "gres://admin:Zx9Kq2Lm8Pw4@db.ejemplo.com:5432/app",
};

const tipos = (t: string) => escanearTexto(t).map((h) => h.tipo);

describe("detectores por formato", () => {
  it.each([
    ["aws", `AWS_KEY=${FALSAS.aws}`, "Clave de acceso de AWS"],
    ["google", `const apiKey = "${FALSAS.google}"`, "Clave de API de Google"],
    ["github", `token: ${FALSAS.github}`, "Token de GitHub"],
    ["githubPat", `GH=${FALSAS.githubPat}`, "Token de GitHub"],
    ["stripe", `STRIPE=${FALSAS.stripe}`, "Clave secreta de Stripe (producción)"],
    ["stripeTest", `STRIPE=${FALSAS.stripeTest}`, "Clave secreta de Stripe (pruebas)"],
    ["slack", `SLACK_BOT=${FALSAS.slack}`, "Token de Slack"],
    ["openai", `OPENAI=${FALSAS.openai}`, "Clave de API de OpenAI"],
    ["anthropic", `ANTHROPIC=${FALSAS.anthropic}`, "Clave de API de Anthropic"],
    ["clavePrivada", FALSAS.clavePrivada, "Clave privada"],
    ["sendgrid", `SENDGRID=${FALSAS.sendgrid}`, "Clave de API de SendGrid"],
    ["db", `DATABASE_URL=${FALSAS.db}`, "URL de base de datos con usuario y contraseña"],
  ])("detecta %s", (_n, texto, tipo) => {
    expect(tipos(texto)).toContain(tipo);
  });

  it("no confunde una clave de Anthropic con una de OpenAI", () => {
    const t = tipos(`K=${FALSAS.anthropic}`);
    expect(t).toContain("Clave de API de Anthropic");
    expect(t).not.toContain("Clave de API de OpenAI");
  });

  it("enmascara siempre el valor: nunca aparece completo", () => {
    for (const [k, v] of Object.entries(FALSAS)) {
      if (k === "clavePrivada") continue;
      const hs = escanearTexto(`X=${v}`);
      expect(hs.length, k).toBeGreaterThan(0);
      for (const h of hs) {
        expect(h.enmascarado, k).not.toBe(v);
        expect(h.enmascarado.length, k).toBeLessThan(v.length);
      }
    }
  });

  it("enmascara la contraseña de las URL de base de datos", () => {
    const h = escanearTexto(`DATABASE_URL=${FALSAS.db}`)[0];
    expect(h.enmascarado).not.toContain("Zx9Kq2Lm8Pw4");
    expect(h.enmascarado).toContain("db.ejemplo.com");
  });

  it("informa archivo y línea", () => {
    const h = escanearTexto(`uno\ndos\nK=${FALSAS.aws}`, ".env").find((x) => x.tipo.includes("AWS"))!;
    expect(h.archivo).toBe(".env");
    expect(h.linea).toBe(3);
  });
});

describe("JWT y Supabase", () => {
  it("service_role es crítico", () => {
    const h = escanearTexto(`const k = "${jwt({ role: "service_role", iss: "supabase" })}"`);
    expect(h[0].tipo).toContain("service_role");
    expect(h[0].severidad).toBe("critica");
    expect(h[0].pasos.join(" ")).toContain("service_role");
  });
  it("anon es info y se marca como probablemente pública", () => {
    const h = escanearTexto(`NEXT_PUBLIC_SUPABASE_ANON_KEY=${jwt({ role: "anon", exp: 4102444800 })}`);
    expect(h[0].tipo).toContain("anon");
    expect(h[0].severidad).toBe("info");
    expect(h[0].probablementePublica).toBe(true);
  });
  it("un JWT sin exp se avisa", () => {
    expect(escanearTexto(`t="${jwt({ sub: "1" })}"`)[0].tipo).toBe("JWT sin vencimiento");
    expect(escanearTexto(`t="${jwt({ sub: "1", exp: 4102444800 })}"`)[0].tipo).toBe("JWT");
  });
  it("decodifica el payload en base64url", () => {
    expect(decodificarJwt(jwt({ role: "anon" })).payload).toEqual({ role: "anon" });
    expect(decodificarJwt("basura").payload).toBeNull();
  });
});

describe("asignaciones por entropía", () => {
  it("detecta contraseñas y secretos de alta entropía y muestra el cálculo", () => {
    const h = escanearTexto(`const password = "Xk9#mP2$vL8qRt5w"`);
    expect(h).toHaveLength(1);
    expect(h[0].entropia).toBeGreaterThan(3);
    expect(h[0].pasos.join(" ")).toContain("Entropía de Shannon");
    expect(h[0].enmascarado).not.toContain("mP2$vL8");
  });
  it("detecta formatos con dos puntos (yaml/json)", () => {
    expect(tipos(`api_key: "q7Hn2Vb9Zc4Xk1Wm8Ls3"`)).toContain("Posible secreto en una asignación");
    expect(tipos(`"client_secret": "q7Hn2Vb9Zc4Xk1Wm8Ls3"`)).toContain("Posible secreto en una asignación");
  });
  it("ignora placeholders, referencias a variables y valores de baja entropía", () => {
    const sinHallazgos = [
      `password = "changeme"`,
      `API_KEY=your_api_key_here`,
      `const token = process.env.TOKEN_SECRETO_X1`,
      `secret: "********"`,
      `password: "aaaaaaaaaaaa"`,
      `api_key = <tu-clave>`,
      `token = import.meta.env.VITE_TOKEN`,
      `const secretKey = getSecret("nombre")`,
      `password = "password"`,
      `SECRET_KEY=${"x".repeat(20)}`,
    ];
    for (const l of sinHallazgos) expect(escanearTexto(l), l).toHaveLength(0);
  });
});

describe("variables públicas con nombre de secreto", () => {
  it("avisa NEXT_PUBLIC_ con SECRET, pero no la anon key", () => {
    expect(tipos("NEXT_PUBLIC_STRIPE_SECRET_KEY=abc")).toContain("Variable pública con nombre de secreto");
    expect(tipos("VITE_SUPABASE_SERVICE_ROLE=abc")).toContain("Variable pública con nombre de secreto");
    expect(tipos("NEXT_PUBLIC_SUPABASE_ANON_KEY=abc")).toHaveLength(0);
    expect(tipos("NEXT_PUBLIC_SITE_URL=https://ejemplo.com")).toHaveLength(0);
  });
});

describe("falsos positivos", () => {
  it("un archivo normal sin secretos no produce hallazgos", () => {
    const codigo = `
import React from "react";
import { useState } from "react";

// Calcula el total del carrito
export function Carrito({ items }) {
  const [descuento, setDescuento] = useState(0);
  const total = items.reduce((a, i) => a + i.precio * i.cantidad, 0) - descuento;
  const url = "https://api.ejemplo.com/v1/productos?pagina=2&orden=precio";
  const id = "3f2504e0-4f89-11d3-9a0c-0305e82c3301";
  const hash = "d41d8cd98f00b204e9800998ecf8427e";
  const color = "#ff00aa";
  const tokenizer = new Tokenizer(); // palabra "token" en un nombre
  return <div className="p-4">{total}</div>;
}

const opciones = { password: undefined, token: null, secret: "" };
const mensaje = "Escribí tu contraseña para continuar";
`;
    expect(escanearTexto(codigo)).toEqual([]);
  });

  it("la clave de Firebase del cliente se marca como probablemente pública", () => {
    const h = escanearTexto(`const firebaseConfig = { apiKey: "${FALSAS.google}", authDomain: "app.firebaseapp.com" };`);
    const g = h.find((x) => x.tipo === "Clave de API de Google")!;
    expect(g.probablementePublica).toBe(true);
    expect(g.severidad).toBe("info");
  });

  it("una URL de base de datos con contraseña de ejemplo se ignora", () => {
    expect(tipos("DATABASE_URL=postgres://usuario:password@localhost:5432/app")).toHaveLength(0);
    expect(tipos("DATABASE_URL=postgres://usuario:${DB_PASS}@host/app")).toHaveLength(0);
    expect(tipos("DATABASE_URL=postgres://usuario:<clave>@host/app")).toHaveLength(0);
  });
});

describe("utilidades", () => {
  it("entropía de Shannon", () => {
    expect(entropia("")).toBe(0);
    expect(entropia("aaaa")).toBe(0);
    expect(entropia("abcd")).toBeCloseTo(2, 5);
    expect(entropia("abcdefgh")).toBeCloseTo(3, 5);
  });
  it("enmascara por tramos de largo", () => {
    expect(enmascarar("abc")).toMatch(/^a•+$/);
    expect(enmascarar("abcdefghijkl")).toBe("abc…kl");
    expect(enmascarar("abcdefghijklmnopqrstuv")).toBe("abcd…stuv");
  });
  it("ignora binarios y carpetas de dependencias", () => {
    expect(debeIgnorarse("logo.png")).toBe(true);
    expect(debeIgnorarse("node_modules/x/index.js")).toBe(true);
    expect(debeIgnorarse("src/.git/config")).toBe(true);
    expect(debeIgnorarse("src/app.ts")).toBe(false);
    expect(debeIgnorarse(".env")).toBe(false);
  });
  it("detecta binarios por bytes nulos", () => {
    expect(pareceTexto(new Uint8Array([104, 111, 108, 97]))).toBe(true);
    expect(pareceTexto(new Uint8Array([104, 0, 108]))).toBe(false);
  });
  it("ordena por severidad y cuenta", () => {
    const hs = escanearTexto([`A=${FALSAS.stripeTest}`, `B=${FALSAS.aws}`, `C=${jwt({ role: "anon" })}`].join("\n"));
    const o = ordenar(hs);
    expect(o[0].severidad).toBe("critica");
    expect(o[o.length - 1].severidad).toBe("info");
    expect(resumen(hs)).toMatchObject({ critica: 1, baja: 1, info: 1 });
  });
});

describe("archivos grandes", () => {
  it("escanea un archivo de ~5 MB con un secreto al final en un tiempo razonable", () => {
    const relleno = Array.from({ length: 80000 }, (_, i) => `const valor${i} = calcular(${i}, "texto de relleno número ${i}");`).join("\n");
    const t0 = Date.now();
    const h = escanearTexto(`${relleno}\nAWS=${FALSAS.aws}`);
    expect(Date.now() - t0).toBeLessThan(8000);
    expect(h.some((x) => x.tipo.includes("AWS"))).toBe(true);
    expect(h[0].linea).toBe(80001);
  });

  it("encuentra secretos dentro de una línea enorme (código minificado)", () => {
    const minificado = "var a=1;".repeat(20000) + `;var k="${FALSAS.stripe}";` + "var b=2;".repeat(20000);
    expect(escanearTexto(minificado).some((x) => x.tipo.includes("Stripe"))).toBe(true);
  });
});
