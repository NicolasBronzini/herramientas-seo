# 02 · Calculadora de aguinaldo (SAC) y vacaciones

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"calcular aguinaldo" · secundarias: "cuánto cobro de aguinaldo", "calcular vacaciones", "aguinaldo proporcional".

## Qué hace
Dos pestañas:
1. **Aguinaldo (SAC)**
2. **Vacaciones**

## Aguinaldo
Inputs:
- Semestre: 1° (ene-jun) o 2° (jul-dic) y año.
- Mejor remuneración mensual normal y habitual del semestre.
- Fecha de ingreso (para saber si trabajó el semestre completo).
- Opcional: descuentos de ley como porcentaje editable (jubilación, obra social, PAMI), para mostrar bruto y neto aproximado.

Cálculo:
- Semestre completo: `SAC = mejor remuneración / 2`.
- Semestre incompleto (ingresó durante el semestre): `SAC = (mejor remuneración / 2) × días trabajados / días del semestre`.
  - Días del semestre: contar los días reales del calendario (1° semestre 181 o 182, 2° semestre 184).
- Neto aproximado = SAC − (SAC × % descuentos).

## Vacaciones (LCT)
Inputs: fecha de ingreso, fecha de cálculo, sueldo mensual.
- Días corridos según antigüedad: hasta 5 años 14 · más de 5 y hasta 10 años 21 · más de 10 y hasta 20 años 28 · más de 20 años 35.
- Si trabajó menos de 6 meses en el año calendario: 1 día de descanso cada 20 días trabajados.
- Valor de las vacaciones: `sueldo mensual / 25 × días de vacaciones`.

## Paso a paso (obligatorio en la UI)
Para cada resultado, mostrar la cuenta completa con los valores reemplazados. Ejemplo: `(450.000 / 2) × 120 / 184 = ...`. Sección desplegable "Cómo se calculó".

## Reglas de producto
- Ningún valor legal queda hardcodeado sin poder editarse: porcentajes de descuento y escalas de días son configuración editable.
- Aviso visible: "Cálculo orientativo. Consultá tu recibo y tu convenio colectivo."
- Fecha de revisión de la normativa visible en el pie.
- Contenido SEO: explicar qué es el SAC, fechas de pago (30 de junio y 18 de diciembre, con la fecha de pago legal y plazo de gracia a verificar), si el aguinaldo tributa, etc. Verificar los datos antes de publicar.

## FAQ sugeridas
¿Cuándo se cobra el aguinaldo? · ¿Cómo se calcula si entré a mitad de año? · ¿Qué incluye la mejor remuneración? · ¿Se descuenta algo del aguinaldo? · ¿Cuántos días de vacaciones me corresponden? · ¿Cómo se calculan las vacaciones proporcionales?

## Pro (lista de espera)
Guardar historial de cálculos, exportar a PDF y calcular para varios empleados (para pymes).

## Nota de estacionalidad
El tráfico se concentra en junio y diciembre. Publicar con anticipación para que indexe.
