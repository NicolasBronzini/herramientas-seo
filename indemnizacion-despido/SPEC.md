# 03 · Calculadora de indemnización por despido sin causa

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"calcular indemnización por despido" · secundarias: "liquidación final", "indemnización art. 245", "cuánto me corresponde si me echan".

## Qué hace
El usuario ingresa datos de su relación laboral y obtiene un desglose de los rubros de una liquidación por despido sin causa.

## Inputs
- Fecha de ingreso y fecha de despido.
- Mejor remuneración mensual normal y habitual del último año (o del tiempo trabajado si es menos de un año).
- Tope indemnizatorio (editable, empieza vacío con ayuda de dónde conseguirlo según el convenio).
- Si hubo preaviso trabajado o no.
- Días de vacaciones ya gozados en el año, para las proporcionales.

## Rubros a calcular (LCT)
1. **Indemnización por antigüedad (art. 245)**: un mes de sueldo por año trabajado o fracción mayor a 3 meses. Base: mejor remuneración, limitada por el tope si corresponde. Mínimo: un mes de sueldo.
2. **Preaviso omitido (art. 231 y 232)**: 15 días si estaba en período de prueba, 1 mes si tiene hasta 5 años de antigüedad, 2 meses si tiene más de 5.
3. **Integración del mes de despido (art. 233)**: `sueldo / 30 × días que faltaban para fin de mes`, solo si el despido no fue el último día del mes.
4. **SAC sobre preaviso e integración**: `1/12` de esos rubros.
5. **Vacaciones proporcionales no gozadas** y su SAC.
6. **SAC proporcional** del semestre en curso.
7. **Días trabajados del mes** no pagados.

## Paso a paso (obligatorio en la UI)
Cada rubro con su fórmula y los valores reemplazados, y al final el total. Pestaña "Cómo se calculó" por rubro, con el artículo de la LCT que lo respalda.

## Reglas de producto
- Aviso grande: "Estimación orientativa, no reemplaza asesoramiento legal. Verificá la normativa vigente y tu convenio."
- Los montos legales, topes y porcentajes son editables y no se dan por fijos.
- Mostrar la fecha de la última revisión de la normativa.
- Cuidado con el tono: el usuario suele estar en una situación difícil, usar un lenguaje claro y respetuoso.
- No afirmar que algo "te corresponde" de forma definitiva; usar "en general corresponde".

## FAQ sugeridas
¿Qué es la indemnización por antigüedad? · ¿Qué pasa con el preaviso? · ¿Qué es la integración del mes de despido? · ¿Se cobra aguinaldo y vacaciones en un despido? · ¿Qué es el tope indemnizatorio? · ¿Cuánto tiempo tengo para reclamar? (verificar plazos antes de publicar)

## Pro (lista de espera)
Descargar la liquidación en PDF con el detalle, y derivar a un abogado laboral (esto se maneja a futuro, no ahora).

## Tests
Casos con menos de 3 meses, 3 años y 4 meses, 6 años, despido el último día del mes y despido a mitad de mes.
