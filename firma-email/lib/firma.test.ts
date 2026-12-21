import { describe, expect, it } from "vitest";
import { colorSeguro, datosIniciales, enlacesSociales, ejemplo, esc, generarHtml, urlSegura } from "./firma";

describe("urlSegura", () => {
  it("agrega https y acepta http(s)", () => {
    expect(urlSegura("www.ejemplo.com")).toBe("https://www.ejemplo.com/");
    expect(urlSegura("http://a.com/x")).toBe("http://a.com/x");
  });
  it("rechaza protocolos peligrosos", () => {
    expect(urlSegura("javascript:alert(1)")).toBe("");
    expect(urlSegura("data:text/html,<b>")).toBe("");
    expect(urlSegura("")).toBe("");
  });
});

describe("escape y color", () => {
  it("escapa HTML", () => {
    expect(esc(`<script>"a" & 'b'</script>`)).not.toContain("<");
  });
  it("valida el color", () => {
    expect(colorSeguro("#ff0000")).toBe("#ff0000");
    expect(colorSeguro("red;background:url(x)")).toBe("#4f46e5");
  });
});

describe("generarHtml", () => {
  it("usa tablas y estilos en línea, sin <style> ni scripts", () => {
    const h = generarHtml({ ...ejemplo(), logoUrl: "https://ejemplo.com/logo.png" });
    expect(h).toContain("<table");
    expect(h).toContain('style="');
    expect(h).not.toMatch(/<style|<script|<div/i);
    expect(h).toContain("Lucía Fernández");
    expect(h).toContain("mailto:lucia@ejemplo.com.ar");
  });

  it("no inyecta HTML desde los campos", () => {
    const h = generarHtml({ ...datosIniciales(), nombre: "<img src=x onerror=alert(1)>", logoUrl: 'https://a.com/"onload="x' });
    expect(h).not.toContain("<img src=x");
    expect(h).not.toContain('"onload="');
  });

  it("omite el logo si la URL es insegura y funciona en las tres plantillas", () => {
    for (const plantilla of ["clasica", "moderna", "minimal"] as const) {
      const sin = generarHtml({ ...ejemplo(), plantilla, logoUrl: "javascript:x" });
      expect(sin).not.toContain("<img");
      const con = generarHtml({ ...ejemplo(), plantilla, logoUrl: "https://a.com/l.png" });
      expect(con.includes("<img")).toBe(plantilla !== "minimal");
    }
  });

  it("aplica fondo oscuro cuando se pide", () => {
    expect(generarHtml({ ...ejemplo(), tema: "oscuro" })).toContain("#111827");
  });
});

describe("enlacesSociales", () => {
  it("arma las URL de los perfiles", () => {
    const l = enlacesSociales({ ...ejemplo(), instagram: "@usuario", twitter: "https://x.com/otro" });
    expect(l.map((x) => x.url)).toEqual([
      "https://www.linkedin.com/in/lucia-fernandez",
      "https://www.instagram.com/usuario",
      "https://x.com/otro",
      "https://wa.me/5491155551234",
    ]);
  });
});
