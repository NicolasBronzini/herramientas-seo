export type Persona = "M" | "F" | "S";
export type StepItem = { label: string; detail?: string };

export const FACTORES = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2] as const;
const PREFIJOS_VALIDOS = new Set(["20", "23", "24", "25", "26", "27", "30", "33", "34"]);

export function soloDigitos(s: string): string {
  return s.replace(/\D/g, "");
}

/** Suma ponderada de los primeros 10 dígitos y su resto módulo 11. */
export function sumaYResto(diez: string): { suma: number; resto: number; productos: number[] } {
  const productos = [...diez].map((d, i) => Number(d) * FACTORES[i]);
  const suma = productos.reduce((a, b) => a + b, 0);
  return { suma, resto: suma % 11, productos };
}

function detalleProductos(diez: string, productos: number[]): string {
  return [...diez].map((d, i) => `${d}×${FACTORES[i]}=${productos[i]}`).join("  ");
}

export function formatCuil(once: string): string {
  return `${once.slice(0, 2)}-${once.slice(2, 10)}-${once.slice(10)}`;
}

export type CalculoCuil =
  | { ok: true; cuil: string; formateado: string; steps: StepItem[] }
  | { ok: false; error: string };

export function calcularCuil(dniEntrada: string, persona: Persona, prefijoSociedad = "30"): CalculoCuil {
  const dni = soloDigitos(dniEntrada);
  if (dni.length === 0) return { ok: false, error: "Ingresá un número de documento." };
  if (dni.length > 8) return { ok: false, error: "El documento no puede tener más de 8 dígitos." };
  const dni8 = dni.padStart(8, "0");
  let prefijo = persona === "M" ? "20" : persona === "F" ? "27" : prefijoSociedad;
  if (persona === "S" && !["30", "33", "34"].includes(prefijo)) {
    return { ok: false, error: "El prefijo de una sociedad debe ser 30, 33 o 34." };
  }

  const steps: StepItem[] = [];
  const tipo = persona === "M" ? "masculino (20)" : persona === "F" ? "femenino (27)" : `sociedad (${prefijo})`;
  steps.push({ label: `Prefijo según el tipo: ${tipo}`, detail: `Prefijo = ${prefijo}` });
  steps.push({
    label: "Documento completado a 8 dígitos con ceros a la izquierda",
    detail: dni8 === dni ? dni8 : `${dni} → ${dni8}`,
  });

  let diez = prefijo + dni8;
  let r = sumaYResto(diez);
  steps.push({
    label: "Multiplicamos cada dígito por su factor (5, 4, 3, 2, 7, 6, 5, 4, 3, 2)",
    detail: detalleProductos(diez, r.productos),
  });
  steps.push({ label: "Sumamos todos los productos", detail: `${r.productos.join(" + ")} = ${r.suma}` });
  steps.push({
    label: "Calculamos el resto de dividir la suma por 11",
    detail: `${r.suma} mod 11 = ${r.resto}`,
  });

  let dv: number;
  if (r.resto === 0) {
    dv = 0;
    steps.push({ label: "Resto 0: el dígito verificador es 0", detail: "DV = 0" });
  } else if (r.resto === 1) {
    const nuevo = persona === "S" ? "33" : "23";
    steps.push({
      label: `Resto 1: con el prefijo ${prefijo} no hay dígito válido, se cambia el prefijo a ${nuevo} y se recalcula`,
      detail: `Prefijo ${prefijo} → ${nuevo}`,
    });
    prefijo = nuevo;
    diez = prefijo + dni8;
    r = sumaYResto(diez);
    steps.push({ label: "Nuevo cálculo con el prefijo cambiado", detail: detalleProductos(diez, r.productos) });
    steps.push({ label: "Nueva suma y nuevo resto", detail: `${r.productos.join(" + ")} = ${r.suma};  ${r.suma} mod 11 = ${r.resto}` });
    dv = r.resto === 0 ? 0 : 11 - r.resto;
    steps.push({ label: "Dígito verificador = 11 − resto", detail: `11 − ${r.resto} = ${dv}` });
  } else {
    dv = 11 - r.resto;
    steps.push({ label: "Dígito verificador = 11 − resto", detail: `11 − ${r.resto} = ${dv}` });
  }

  const cuil = `${prefijo}${dni8}${dv}`;
  steps.push({ label: "Resultado", detail: formatCuil(cuil) });
  return { ok: true, cuil, formateado: formatCuil(cuil), steps };
}

export type ValidacionCuil =
  | { ok: true; valido: boolean; formateado: string; esperado: number | null; mensaje: string; steps: StepItem[] }
  | { ok: false; error: string };

export function validarCuil(entrada: string): ValidacionCuil {
  const n = soloDigitos(entrada);
  if (n.length === 0) return { ok: false, error: "Ingresá un CUIL o CUIT." };
  if (n.length !== 11) return { ok: false, error: `Debe tener 11 dígitos y ingresaste ${n.length}.` };
  const prefijo = n.slice(0, 2);
  const diez = n.slice(0, 10);
  const dvIngresado = Number(n[10]);
  const steps: StepItem[] = [];
  steps.push({ label: "Separamos el número", detail: `Prefijo ${prefijo} · Documento ${n.slice(2, 10)} · Dígito ingresado ${dvIngresado}` });

  const r = sumaYResto(diez);
  steps.push({
    label: "Multiplicamos cada uno de los primeros 10 dígitos por su factor",
    detail: detalleProductos(diez, r.productos),
  });
  steps.push({ label: "Sumamos los productos", detail: `${r.productos.join(" + ")} = ${r.suma}` });
  steps.push({ label: "Resto de dividir por 11", detail: `${r.suma} mod 11 = ${r.resto}` });

  if (!PREFIJOS_VALIDOS.has(prefijo)) {
    return {
      ok: true,
      valido: false,
      formateado: formatCuil(n),
      esperado: null,
      mensaje: `El prefijo ${prefijo} no es habitual para un CUIL o CUIT.`,
      steps,
    };
  }

  if (r.resto === 1) {
    steps.push({ label: "Resto 1: con este prefijo no existe un dígito verificador válido", detail: "Un número así no puede ser válido" });
    return {
      ok: true,
      valido: false,
      formateado: formatCuil(n),
      esperado: null,
      mensaje: "Con este prefijo el cálculo da resto 1, que no admite un dígito verificador válido.",
      steps,
    };
  }

  const esperado = r.resto === 0 ? 0 : 11 - r.resto;
  steps.push({
    label: r.resto === 0 ? "Resto 0: el dígito esperado es 0" : "Dígito esperado = 11 − resto",
    detail: r.resto === 0 ? "DV esperado = 0" : `11 − ${r.resto} = ${esperado}`,
  });
  const valido = esperado === dvIngresado;
  steps.push({
    label: "Comparamos con el dígito ingresado",
    detail: `Esperado ${esperado} · Ingresado ${dvIngresado} → ${valido ? "coinciden" : "no coinciden"}`,
  });
  return {
    ok: true,
    valido,
    formateado: formatCuil(n),
    esperado,
    mensaje: valido
      ? "El dígito verificador es correcto."
      : `El dígito verificador no coincide: debería ser ${esperado}.`,
    steps,
  };
}
