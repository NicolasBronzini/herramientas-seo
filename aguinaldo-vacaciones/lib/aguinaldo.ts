import { addYears, aniosCompletos, diasInclusive, fmtFecha, parseISO, utc } from "./fechas";
import { ars, num, redondear } from "./format";

export type StepItem = { label: string; detail?: string };

export type ResultadoSAC =
  | {
      ok: true;
      bruto: number;
      descuentos: number;
      neto: number;
      proporcional: boolean;
      steps: StepItem[];
    }
  | { ok: false; error: string };

export type EntradaSAC = {
  mejorSueldo: number;
  anio: number;
  semestre: 1 | 2;
  /** Fecha de ingreso en formato ISO (opcional). */
  ingreso?: string;
  /** Porcentaje de descuentos de ley (editable). */
  descuentoPct: number;
};

export function calcularSAC(e: EntradaSAC): ResultadoSAC {
  if (!(e.mejorSueldo > 0)) return { ok: false, error: "Ingresá tu mejor remuneración mensual." };
  if (!(e.anio >= 1990 && e.anio <= 2100)) return { ok: false, error: "Ingresá un año válido." };
  if (e.descuentoPct < 0 || e.descuentoPct > 100) return { ok: false, error: "El descuento debe estar entre 0 y 100%." };

  const inicio = e.semestre === 1 ? utc(e.anio, 1, 1) : utc(e.anio, 7, 1);
  const fin = e.semestre === 1 ? utc(e.anio, 6, 30) : utc(e.anio, 12, 31);
  const diasSemestre = diasInclusive(inicio, fin);
  const steps: StepItem[] = [];

  steps.push({
    label: `Semestre elegido: ${e.semestre === 1 ? "1°" : "2°"} de ${e.anio}`,
    detail: `${fmtFecha(inicio)} al ${fmtFecha(fin)} = ${diasSemestre} días`,
  });

  const mitad = e.mejorSueldo / 2;
  steps.push({
    label: "El aguinaldo completo es el 50% de la mejor remuneración mensual",
    detail: `${ars(e.mejorSueldo)} ÷ 2 = ${ars(redondear(mitad))}`,
  });

  let bruto = mitad;
  let proporcional = false;

  if (e.ingreso) {
    const ing = parseISO(e.ingreso);
    if (!ing) return { ok: false, error: "La fecha de ingreso no es válida." };
    if (ing.getTime() > fin.getTime()) {
      return { ok: false, error: "La fecha de ingreso es posterior al fin del semestre: no corresponde aguinaldo." };
    }
    if (ing.getTime() > inicio.getTime()) {
      proporcional = true;
      const diasTrab = diasInclusive(ing, fin);
      steps.push({
        label: "Ingresaste durante el semestre: se paga en proporción a los días trabajados",
        detail: `${fmtFecha(ing)} al ${fmtFecha(fin)} = ${diasTrab} días`,
      });
      bruto = (mitad * diasTrab) / diasSemestre;
      steps.push({
        label: "Aguinaldo proporcional = mitad × días trabajados ÷ días del semestre",
        detail: `${ars(redondear(mitad))} × ${diasTrab} ÷ ${diasSemestre} = ${ars(redondear(bruto))}`,
      });
    } else {
      steps.push({ label: "Trabajaste el semestre completo: se paga el 50% entero" });
    }
  } else {
    steps.push({ label: "Sin fecha de ingreso: se calcula el semestre completo" });
  }

  bruto = redondear(bruto);
  const descuentos = redondear((bruto * e.descuentoPct) / 100);
  const neto = redondear(bruto - descuentos);
  steps.push({
    label: `Descuentos de ley (${num(e.descuentoPct)}%)`,
    detail: `${ars(bruto)} × ${num(e.descuentoPct)}% = ${ars(descuentos)}`,
  });
  steps.push({ label: "Aguinaldo neto aproximado = bruto − descuentos", detail: `${ars(bruto)} − ${ars(descuentos)} = ${ars(neto)}` });

  return { ok: true, bruto, descuentos, neto, proporcional, steps };
}

export type ResultadoVacaciones =
  | {
      ok: true;
      diasCorresponden: number;
      diasPorAntiguedad: number;
      proporcional: boolean;
      valor: number;
      steps: StepItem[];
    }
  | { ok: false; error: string };

export type EntradaVacaciones = {
  ingreso: string;
  /** Año calendario para el que se calculan las vacaciones. */
  anio: number;
  sueldo: number;
};

/** Días corridos de vacaciones según la antigüedad al 31 de diciembre (art. 150 LCT). */
export function diasPorAntiguedad(ingreso: Date, anio: number): { dias: number; tramo: string } {
  const corte = utc(anio, 12, 31);
  const masDe = (n: number) => addYears(ingreso, n).getTime() < corte.getTime();
  if (masDe(20)) return { dias: 35, tramo: "más de 20 años" };
  if (masDe(10)) return { dias: 28, tramo: "más de 10 y hasta 20 años" };
  if (masDe(5)) return { dias: 21, tramo: "más de 5 y hasta 10 años" };
  return { dias: 14, tramo: "hasta 5 años" };
}

export function calcularVacaciones(e: EntradaVacaciones): ResultadoVacaciones {
  const ing = parseISO(e.ingreso);
  if (!ing) return { ok: false, error: "Ingresá una fecha de ingreso válida." };
  if (!(e.sueldo > 0)) return { ok: false, error: "Ingresá tu sueldo mensual." };
  if (!(e.anio >= 1990 && e.anio <= 2100)) return { ok: false, error: "Ingresá un año válido." };
  const corte = utc(e.anio, 12, 31);
  if (ing.getTime() > corte.getTime()) {
    return { ok: false, error: "La fecha de ingreso es posterior al año elegido." };
  }

  const steps: StepItem[] = [];
  const años = aniosCompletos(ing, corte);
  const { dias: porAntig, tramo } = diasPorAntiguedad(ing, e.anio);
  steps.push({
    label: `Antigüedad al 31/12/${e.anio}`,
    detail: `${fmtFecha(ing)} → ${fmtFecha(corte)} = ${años} años cumplidos (${tramo})`,
  });
  steps.push({ label: "Días de vacaciones según la antigüedad", detail: `${tramo} → ${porAntig} días corridos` });

  let dias = porAntig;
  let proporcional = false;
  const inicioAnio = utc(e.anio, 1, 1);
  if (ing.getTime() > inicioAnio.getTime()) {
    const diasTrab = diasInclusive(ing, corte);
    const mitadAnio = Math.ceil(diasInclusive(inicioAnio, corte) / 2);
    steps.push({
      label: "Ingresaste durante el año: se verifica si trabajaste la mitad del año",
      detail: `${diasTrab} días trabajados (la mitad del año son ${mitadAnio} días)`,
    });
    if (diasTrab < mitadAnio) {
      proporcional = true;
      dias = Math.floor(diasTrab / 20);
      steps.push({
        label: "Trabajaste menos de la mitad del año: 1 día de descanso cada 20 días trabajados",
        detail: `${diasTrab} ÷ 20 = ${num(diasTrab / 20)} → ${dias} días (se toman los días completos)`,
      });
    } else {
      steps.push({ label: "Trabajaste la mitad del año o más: corresponden los días completos" });
    }
  }

  const valor = redondear((e.sueldo / 25) * dias);
  steps.push({
    label: "Valor de las vacaciones = sueldo mensual ÷ 25 × días",
    detail: `${ars(e.sueldo)} ÷ 25 = ${ars(redondear(e.sueldo / 25))} por día × ${dias} días = ${ars(valor)}`,
  });

  return { ok: true, diasCorresponden: dias, diasPorAntiguedad: porAntig, proporcional, valor, steps };
}
