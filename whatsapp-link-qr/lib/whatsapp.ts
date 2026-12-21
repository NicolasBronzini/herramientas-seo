export type Pais = { codigo: string; nombre: string; prefijo: string };

export const PAISES: Pais[] = [
  { codigo: "AR", nombre: "Argentina", prefijo: "54" },
  { codigo: "UY", nombre: "Uruguay", prefijo: "598" },
  { codigo: "CL", nombre: "Chile", prefijo: "56" },
  { codigo: "PY", nombre: "Paraguay", prefijo: "595" },
  { codigo: "BO", nombre: "Bolivia", prefijo: "591" },
  { codigo: "BR", nombre: "Brasil", prefijo: "55" },
  { codigo: "PE", nombre: "Perú", prefijo: "51" },
  { codigo: "CO", nombre: "Colombia", prefijo: "57" },
  { codigo: "EC", nombre: "Ecuador", prefijo: "593" },
  { codigo: "VE", nombre: "Venezuela", prefijo: "58" },
  { codigo: "MX", nombre: "México", prefijo: "52" },
  { codigo: "ES", nombre: "España", prefijo: "34" },
  { codigo: "US", nombre: "Estados Unidos", prefijo: "1" },
];

export type NormalizacionNumero =
  | { ok: true; numero: string; legible: string; pasos: string[] }
  | { ok: false; error: string };

function soloDigitos(s: string): string {
  return s.replace(/\D/g, "");
}

function normalizarArgentina(entrada: string): NormalizacionNumero {
  const pasos: string[] = [];
  let d = soloDigitos(entrada);
  pasos.push(`Quitamos espacios, guiones, paréntesis y símbolos: ${d || "(vacío)"}`);
  if (!d) return { ok: false, error: "Ingresá tu número." };

  if (d.startsWith("549")) {
    d = d.slice(3);
    pasos.push("Quitamos el prefijo 549 que ya habías escrito");
  } else if (d.startsWith("54")) {
    d = d.slice(2);
    pasos.push("Quitamos el prefijo 54 que ya habías escrito");
    if (d.startsWith("9")) {
      d = d.slice(1);
      pasos.push("Quitamos el 9 de celulares que ya habías escrito");
    }
  }
  const sinCeros = d.replace(/^0+/, "");
  if (sinCeros !== d) {
    pasos.push("Quitamos el 0 inicial del código de área");
    d = sinCeros;
  }

  if (d.length === 12) {
    let quitado = false;
    for (const area of [2, 3, 4]) {
      if (d.slice(area, area + 2) === "15") {
        d = d.slice(0, area) + d.slice(area + 2);
        pasos.push(`Quitamos el 15 que va después del código de área (${d.slice(0, area)})`);
        quitado = true;
        break;
      }
    }
    if (!quitado) {
      return { ok: false, error: "No pudimos interpretar el número. Escribilo como código de área + número, por ejemplo 223 6916456." };
    }
  }

  if (d.length !== 10) {
    return {
      ok: false,
      error: `Un celular argentino tiene 10 dígitos (código de área + número) y el tuyo tiene ${d.length}. Revisalo.`,
    };
  }
  const numero = `549${d}`;
  pasos.push("Agregamos el prefijo internacional 54 y el 9 de celulares");
  pasos.push(`Resultado final: ${numero}`);
  return { ok: true, numero, legible: `+${numero}`, pasos };
}

export function normalizarNumero(paisCodigo: string, entrada: string): NormalizacionNumero {
  if (paisCodigo === "AR") return normalizarArgentina(entrada);
  const pais = PAISES.find((p) => p.codigo === paisCodigo);
  if (!pais) return { ok: false, error: "Elegí un país." };
  const pasos: string[] = [];
  let d = soloDigitos(entrada);
  pasos.push(`Quitamos espacios, guiones, paréntesis y símbolos: ${d || "(vacío)"}`);
  if (!d) return { ok: false, error: "Ingresá tu número." };
  const sinCeros = d.replace(/^0+/, "");
  if (sinCeros !== d) {
    pasos.push("Quitamos los ceros iniciales");
    d = sinCeros;
  }
  if (d.startsWith(pais.prefijo) && d.length >= pais.prefijo.length + 7) {
    pasos.push(`Ya incluía el prefijo del país (${pais.prefijo})`);
  } else {
    d = pais.prefijo + d;
    pasos.push(`Agregamos el prefijo internacional ${pais.prefijo}`);
  }
  if (d.length < 8 || d.length > 15) {
    return { ok: false, error: `El número resultante tiene ${d.length} dígitos y debería tener entre 8 y 15. Revisalo.` };
  }
  pasos.push(`Resultado final: ${d}`);
  return { ok: true, numero: d, legible: `+${d}`, pasos };
}

export function armarLink(numero: string, mensaje: string): string {
  const base = `https://wa.me/${numero}`;
  const texto = mensaje.trim();
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function armarBotonHtml(link: string, texto = "Escribinos por WhatsApp"): string {
  return `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#25D366;color:#ffffff;padding:12px 20px;border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-weight:bold;text-decoration:none;">${escapeHtml(texto)}</a>`;
}

export const PLANTILLAS_MENSAJE = [
  "Hola, quiero más información.",
  "Hola, quiero hacer un pedido.",
  "Hola, quisiera reservar un turno.",
  "Hola, quiero pedir un presupuesto.",
];
