import { addMonths, addYears, aniosCompletos, diasDelMes, diasInclusive, fmtFecha, mesesCompletos, parseISO, utc } from "./fechas";
import { ars, num, redondear } from "./format";

export type StepItem = { label: string; detail?: string };

export type Rubro = {
  id: string;
  titulo: string;
  articulo: string;
  monto: number;
  steps: StepItem[];
};

export type EntradaIndemnizacion = {
  ingreso: string;
  egreso: string;
  /** Mejor remuneración mensual normal y habitual. */
  mejorSueldo: number;
  /** Tope indemnizatorio del convenio (opcional). */
  tope?: number;
  /** true si el empleador otorgó el preaviso trabajado. */
  preavisoOtorgado: boolean;
  /** Días de vacaciones ya gozados en el año del despido. */
  vacacionesGozadas: number;
  /** Incluir los días trabajados del mes del despido. */
  incluirDiasDelMes: boolean;
};

export type ResultadoIndemnizacion =
  | {
      ok: true;
      rubros: Rubro[];
      total: number;
      antiguedad: string;
      anosIndemnizables: number;
      avisos: string[];
    }
  | { ok: false; error: string };

export function semestreDe(egreso: Date): { inicio: Date; fin: Date } {
  const y = egreso.getUTCFullYear();
  return egreso.getUTCMonth() < 6 ? { inicio: utc(y, 1, 1), fin: utc(y, 6, 30) } : { inicio: utc(y, 7, 1), fin: utc(y, 12, 31) };
}

export function diasVacacionesPorAntiguedad(ingreso: Date, anio: number): number {
  const corte = utc(anio, 12, 31);
  const masDe = (n: number) => addYears(ingreso, n).getTime() < corte.getTime();
  if (masDe(20)) return 35;
  if (masDe(10)) return 28;
  if (masDe(5)) return 21;
  return 14;
}

/** Años a indemnizar: un año por cada año cumplido y uno más por fracción mayor a tres meses. */
export function aniosIndemnizables(ingreso: Date, egreso: Date): { anios: number; completos: number; fraccionMayorATresMeses: boolean } {
  const completos = aniosCompletos(ingreso, egreso);
  const inicioFraccion = addYears(ingreso, completos);
  const corte = addMonths(inicioFraccion, 3);
  const fraccion = egreso.getTime() > corte.getTime();
  return { anios: completos + (fraccion ? 1 : 0), completos, fraccionMayorATresMeses: fraccion };
}

export function calcularIndemnizacion(e: EntradaIndemnizacion): ResultadoIndemnizacion {
  const ing = parseISO(e.ingreso);
  const egr = parseISO(e.egreso);
  if (!ing) return { ok: false, error: "Ingresá una fecha de ingreso válida." };
  if (!egr) return { ok: false, error: "Ingresá una fecha de despido válida." };
  if (egr.getTime() < ing.getTime()) return { ok: false, error: "La fecha de despido no puede ser anterior al ingreso." };
  if (!(e.mejorSueldo > 0)) return { ok: false, error: "Ingresá tu mejor remuneración mensual." };
  if (e.tope !== undefined && !(e.tope > 0)) return { ok: false, error: "El tope, si lo cargás, debe ser mayor a cero." };
  if (e.vacacionesGozadas < 0) return { ok: false, error: "Los días de vacaciones gozados no pueden ser negativos." };

  const sueldo = e.mejorSueldo;
  const rubros: Rubro[] = [];
  const avisos: string[] = [];

  const anios = aniosCompletos(ing, egr);
  const meses = mesesCompletos(ing, egr);
  const antiguedad = `${anios} año${anios === 1 ? "" : "s"} y ${meses % 12} mes${meses % 12 === 1 ? "" : "es"}`;
  const enPrueba = mesesCompletos(ing, egr) < 3;

  // 1) Días trabajados del mes
  const diaDespido = egr.getUTCDate();
  const diasMes = diasDelMes(egr.getUTCFullYear(), egr.getUTCMonth() + 1);
  if (e.incluirDiasDelMes) {
    const monto = redondear((sueldo / 30) * diaDespido);
    rubros.push({
      id: "dias-mes",
      titulo: "Días trabajados del mes del despido",
      articulo: "Remuneración adeudada",
      monto,
      steps: [
        { label: "Días trabajados en el mes del despido", detail: `Hasta el día ${diaDespido}` },
        { label: "Valor del día = sueldo ÷ 30", detail: `${ars(sueldo)} ÷ 30 = ${ars(redondear(sueldo / 30))}` },
        { label: "Monto = valor del día × días", detail: `${ars(redondear(sueldo / 30))} × ${diaDespido} = ${ars(monto)}` },
      ],
    });
  }

  // 2) Indemnización por antigüedad (art. 245)
  const ai = aniosIndemnizables(ing, egr);
  const stepsAnt: StepItem[] = [
    { label: "Antigüedad", detail: `${fmtFecha(ing)} → ${fmtFecha(egr)} = ${antiguedad}` },
    {
      label: "Años a indemnizar: un año por cada año cumplido, más uno si la fracción supera los 3 meses",
      detail: `${ai.completos} años cumplidos ${ai.fraccionMayorATresMeses ? "+ 1 por fracción mayor a 3 meses" : "(la fracción no supera 3 meses)"} = ${ai.anios}`,
    },
  ];
  let base = sueldo;
  if (e.tope !== undefined) {
    if (sueldo > e.tope) {
      base = e.tope;
      stepsAnt.push({
        label: "La mejor remuneración supera el tope: se usa el tope cargado como base",
        detail: `${ars(sueldo)} > ${ars(e.tope)} → base ${ars(base)}`,
      });
      avisos.push(
        "Se aplicó el tope que cargaste. En la práctica judicial el efecto del tope puede tener límites, por lo que conviene consultar a un abogado laboral.",
      );
    } else {
      stepsAnt.push({ label: "La mejor remuneración no supera el tope", detail: `${ars(sueldo)} ≤ ${ars(e.tope)} → base ${ars(base)}` });
    }
  } else {
    stepsAnt.push({ label: "Sin tope cargado: la base es la mejor remuneración", detail: `Base = ${ars(base)}` });
  }
  const antiguedadMonto = redondear(base * ai.anios);
  stepsAnt.push({ label: "Indemnización = base × años a indemnizar", detail: `${ars(base)} × ${ai.anios} = ${ars(antiguedadMonto)}` });
  rubros.push({
    id: "antiguedad",
    titulo: "Indemnización por antigüedad",
    articulo: "Art. 245 LCT",
    monto: antiguedadMonto,
    steps: stepsAnt,
  });

  // 3) Preaviso omitido (art. 231 y 232)
  let preaviso = 0;
  let integracion = 0;
  if (!e.preavisoOtorgado) {
    const stepsPre: StepItem[] = [];
    if (enPrueba) {
      preaviso = redondear((sueldo / 30) * 15);
      stepsPre.push({ label: "Menos de 3 meses de antigüedad (período de prueba): 15 días de preaviso" });
      stepsPre.push({ label: "Monto = sueldo ÷ 30 × 15", detail: `${ars(sueldo)} ÷ 30 × 15 = ${ars(preaviso)}` });
    } else if (egr.getTime() <= addYears(ing, 5).getTime()) {
      preaviso = redondear(sueldo);
      stepsPre.push({ label: "Antigüedad de hasta 5 años: 1 mes de preaviso" });
      stepsPre.push({ label: "Monto = 1 sueldo", detail: ars(preaviso) });
    } else {
      preaviso = redondear(sueldo * 2);
      stepsPre.push({ label: "Antigüedad de más de 5 años: 2 meses de preaviso" });
      stepsPre.push({ label: "Monto = 2 sueldos", detail: `${ars(sueldo)} × 2 = ${ars(preaviso)}` });
    }
    rubros.push({ id: "preaviso", titulo: "Preaviso omitido", articulo: "Arts. 231 y 232 LCT", monto: preaviso, steps: stepsPre });

    // 4) Integración del mes de despido (art. 233)
    const restantes = diasMes - diaDespido;
    if (restantes > 0) {
      integracion = redondear((sueldo / 30) * restantes);
      rubros.push({
        id: "integracion",
        titulo: "Integración del mes de despido",
        articulo: "Art. 233 LCT",
        monto: integracion,
        steps: [
          { label: "El despido no fue el último día del mes y no hubo preaviso", detail: `Faltaban ${restantes} días (${diaDespido} de ${diasMes})` },
          { label: "Monto = sueldo ÷ 30 × días restantes", detail: `${ars(sueldo)} ÷ 30 × ${restantes} = ${ars(integracion)}` },
        ],
      });
    }

    // 5) SAC sobre preaviso e integración
    const sobre = preaviso + integracion;
    const sacPre = redondear(sobre / 12);
    rubros.push({
      id: "sac-preaviso",
      titulo: "SAC sobre preaviso e integración",
      articulo: "Doctrina y jurisprudencia",
      monto: sacPre,
      steps: [
        { label: "Base = preaviso + integración", detail: `${ars(preaviso)} + ${ars(integracion)} = ${ars(sobre)}` },
        { label: "SAC = base ÷ 12", detail: `${ars(sobre)} ÷ 12 = ${ars(sacPre)}` },
      ],
    });
  } else {
    avisos.push("Como el preaviso fue otorgado y trabajado, no se calcula preaviso omitido ni integración del mes.");
  }

  // 6) SAC proporcional del semestre
  const sem = semestreDe(egr);
  const inicioSac = ing.getTime() > sem.inicio.getTime() ? ing : sem.inicio;
  const diasSem = diasInclusive(sem.inicio, sem.fin);
  const diasTrabSem = diasInclusive(inicioSac, egr);
  const mitad = sueldo / 2;
  const sacProp = redondear((mitad * diasTrabSem) / diasSem);
  rubros.push({
    id: "sac-proporcional",
    titulo: "SAC proporcional del semestre",
    articulo: "Art. 123 LCT",
    monto: sacProp,
    steps: [
      { label: "Semestre del despido", detail: `${fmtFecha(sem.inicio)} al ${fmtFecha(sem.fin)} = ${diasSem} días` },
      { label: "Días trabajados en el semestre", detail: `${fmtFecha(inicioSac)} al ${fmtFecha(egr)} = ${diasTrabSem} días` },
      { label: "SAC proporcional = (sueldo ÷ 2) × días trabajados ÷ días del semestre", detail: `${ars(redondear(mitad))} × ${diasTrabSem} ÷ ${diasSem} = ${ars(sacProp)}` },
    ],
  });

  // 7) Vacaciones proporcionales no gozadas y su SAC
  const anioEgr = egr.getUTCFullYear();
  const diasPorAntig = diasVacacionesPorAntiguedad(ing, anioEgr);
  const inicioAnio = utc(anioEgr, 1, 1);
  const inicioVac = ing.getTime() > inicioAnio.getTime() ? ing : inicioAnio;
  const diasTrabAnio = diasInclusive(inicioVac, egr);
  const diasAnio = diasInclusive(inicioAnio, utc(anioEgr, 12, 31));
  const proporcionales = redondear((diasPorAntig * diasTrabAnio) / diasAnio);
  const aPagar = Math.max(redondear(proporcionales - e.vacacionesGozadas), 0);
  const montoVac = redondear((sueldo / 25) * aPagar);
  rubros.push({
    id: "vacaciones",
    titulo: "Vacaciones proporcionales no gozadas",
    articulo: "Arts. 150 y 156 LCT",
    monto: montoVac,
    steps: [
      { label: `Días de vacaciones por antigüedad al 31/12/${anioEgr}`, detail: `${diasPorAntig} días corridos` },
      { label: "Días trabajados del año hasta el despido", detail: `${fmtFecha(inicioVac)} al ${fmtFecha(egr)} = ${diasTrabAnio} de ${diasAnio} días` },
      { label: "Vacaciones proporcionales = días × días trabajados ÷ días del año", detail: `${diasPorAntig} × ${diasTrabAnio} ÷ ${diasAnio} = ${num(proporcionales)} días` },
      { label: "Se restan las vacaciones ya gozadas", detail: `${num(proporcionales)} − ${num(e.vacacionesGozadas)} = ${num(aPagar)} días a pagar` },
      { label: "Monto = sueldo ÷ 25 × días", detail: `${ars(sueldo)} ÷ 25 × ${num(aPagar)} = ${ars(montoVac)}` },
    ],
  });
  const sacVac = redondear(montoVac / 12);
  rubros.push({
    id: "sac-vacaciones",
    titulo: "SAC sobre vacaciones no gozadas",
    articulo: "Doctrina y jurisprudencia",
    monto: sacVac,
    steps: [{ label: "SAC = vacaciones ÷ 12", detail: `${ars(montoVac)} ÷ 12 = ${ars(sacVac)}` }],
  });

  const total = redondear(rubros.reduce((a, r) => a + r.monto, 0));
  if (enPrueba) {
    avisos.push("Con menos de 3 meses de antigüedad se considera período de prueba: en general no corresponde indemnización por antigüedad.");
  }
  return { ok: true, rubros, total, antiguedad, anosIndemnizables: ai.anios, avisos };
}
