export type Moneda = "ARS" | "USD" | "EUR";
export type IvaModo = "no" | "discrimina";
export type StepItem = { label: string; detail?: string };

export type Item = {
  id: string;
  descripcion: string;
  cantidad: string;
  precio: string;
  descuento: string;
};

export type Datos = {
  emisor: { nombre: string; cuit: string; contacto: string; logo: string };
  cliente: { nombre: string; contacto: string };
  numero: string;
  fecha: string;
  validezDias: string;
  moneda: Moneda;
  ivaModo: IvaModo;
  ivaPct: string;
  items: Item[];
  notas: string;
  condiciones: string;
};

/** Convierte "1.234,56" o "1234.56" en número. */
export function aNumero(s: string): number {
  if (!s) return 0;
  const t = s.trim();
  const limpio = t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : 0;
}

export function redondear(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatoMoneda(n: number, moneda: Moneda, modo: "simbolo" | "codigo" = "simbolo"): string {
  const s = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: moneda,
    currencyDisplay: modo === "codigo" ? "code" : "symbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
  return s.replace(/[\u00a0\u202f]/g, " ");
}

export type LineaCalculada = { id: string; bruto: number; descuento: number; neto: number };

export type Totales = {
  lineas: LineaCalculada[];
  subtotal: number;
  iva: number;
  total: number;
  steps: StepItem[];
};

export function calcularTotales(items: Item[], ivaModo: IvaModo, ivaPctTexto: string, moneda: Moneda = "ARS"): Totales {
  const m = (n: number) => formatoMoneda(n, moneda);
  const steps: StepItem[] = [];
  const lineas: LineaCalculada[] = items.map((it, i) => {
    const cant = aNumero(it.cantidad);
    const precio = aNumero(it.precio);
    const pct = Math.min(Math.max(aNumero(it.descuento), 0), 100);
    const bruto = redondear(cant * precio);
    const descuento = redondear((bruto * pct) / 100);
    const neto = redondear(bruto - descuento);
    const nombre = it.descripcion.trim() || `Ítem ${i + 1}`;
    steps.push({
      label: `${nombre}: cantidad × precio${pct > 0 ? " − descuento" : ""}`,
      detail:
        pct > 0
          ? `${cant} × ${m(precio)} = ${m(bruto)};  descuento ${pct}% = ${m(descuento)};  importe = ${m(neto)}`
          : `${cant} × ${m(precio)} = ${m(neto)}`,
    });
    return { id: it.id, bruto, descuento, neto };
  });
  const subtotal = redondear(lineas.reduce((a, l) => a + l.neto, 0));
  steps.push({
    label: "Subtotal = suma de los importes de los ítems",
    detail: lineas.length ? `${lineas.map((l) => m(l.neto)).join(" + ")} = ${m(subtotal)}` : m(0),
  });
  const ivaPct = Math.max(aNumero(ivaPctTexto), 0);
  const iva = ivaModo === "discrimina" ? redondear((subtotal * ivaPct) / 100) : 0;
  if (ivaModo === "discrimina") {
    steps.push({ label: `IVA (${ivaPct}%) = subtotal × ${ivaPct}%`, detail: `${m(subtotal)} × ${ivaPct}% = ${m(iva)}` });
  } else {
    steps.push({ label: "El presupuesto no discrimina IVA" });
  }
  const total = redondear(subtotal + iva);
  steps.push({ label: "Total = subtotal + IVA", detail: `${m(subtotal)} + ${m(iva)} = ${m(total)}` });
  return { lineas, subtotal, iva, total, steps };
}

export function itemVacio(): Item {
  return { id: Math.random().toString(36).slice(2, 9), descripcion: "", cantidad: "1", precio: "", descuento: "" };
}

export function siguienteNumero(actual: string): string {
  const m = actual.match(/^(\D*)(\d+)(\D*)$/);
  if (!m) return actual;
  const n = String(Number(m[2]) + 1).padStart(m[2].length, "0");
  return `${m[1]}${n}${m[3]}`;
}

export function hoyISO(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

export function fechaLarga(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

export function datosIniciales(): Datos {
  return {
    emisor: { nombre: "", cuit: "", contacto: "", logo: "" },
    cliente: { nombre: "", contacto: "" },
    numero: "0001",
    fecha: hoyISO(),
    validezDias: "15",
    moneda: "ARS",
    ivaModo: "no",
    ivaPct: "21",
    items: [itemVacio()],
    notas: "",
    condiciones: "Forma de pago: 50% al aceptar el presupuesto y 50% a la entrega.",
  };
}
