import { describe, expect, it } from "vitest";
import { armarBotonHtml, armarLink, normalizarNumero } from "./whatsapp";

function numero(pais: string, entrada: string) {
  const r = normalizarNumero(pais, entrada);
  return r.ok ? r.numero : r.error;
}

describe("normalizarNumero (Argentina)", () => {
  it("quita el 15 después del código de área", () => {
    expect(numero("AR", "223 15 6916456")).toBe("5492236916456");
    expect(numero("AR", "223 15-691-6456")).toBe("5492236916456");
  });

  it("quita el 0 inicial y el 15", () => {
    expect(numero("AR", "0223 15-6916456")).toBe("5492236916456");
  });

  it("acepta el número sin 15 ni 0", () => {
    expect(numero("AR", "2236916456")).toBe("5492236916456");
  });

  it("no duplica el prefijo si ya viene en formato internacional", () => {
    expect(numero("AR", "+54 9 223 691-6456")).toBe("5492236916456");
    expect(numero("AR", "54 223 6916456")).toBe("5492236916456");
  });

  it("maneja Buenos Aires (código de área de 2 dígitos)", () => {
    expect(numero("AR", "11 1234 5678")).toBe("5491112345678");
    expect(numero("AR", "11 15 1234 5678")).toBe("5491112345678");
  });

  it("rechaza números con largo incorrecto", () => {
    expect(numero("AR", "12345")).toContain("10 dígitos");
    expect(numero("AR", "")).toBe("Ingresá tu número.");
  });
});

describe("normalizarNumero (otros países)", () => {
  it("agrega el prefijo del país", () => {
    expect(numero("MX", "55 1234 5678")).toBe("525512345678");
    expect(numero("UY", "099 123 456")).toBe("59899123456");
  });

  it("no duplica el prefijo si ya está", () => {
    expect(numero("CL", "+56 9 1234 5678")).toBe("56912345678");
  });

  it("rechaza números demasiado cortos", () => {
    expect(numero("ES", "123")).toContain("debería tener entre 8 y 15");
  });
});

describe("armarLink", () => {
  it("sin mensaje devuelve el link base", () => {
    expect(armarLink("5492236916456", "")).toBe("https://wa.me/5492236916456");
  });

  it("codifica el mensaje", () => {
    expect(armarLink("5492236916456", "Hola, ¿cómo estás?")).toBe(
      "https://wa.me/5492236916456?text=Hola%2C%20%C2%BFc%C3%B3mo%20est%C3%A1s%3F",
    );
  });
});

describe("armarBotonHtml", () => {
  it("escapa el HTML del texto y del link", () => {
    const html = armarBotonHtml('https://wa.me/1?text=a"b', "<b>Hola</b>");
    expect(html).toContain("&quot;");
    expect(html).toContain("&lt;b&gt;Hola&lt;/b&gt;");
    expect(html).not.toContain("<b>Hola</b>");
  });
});
