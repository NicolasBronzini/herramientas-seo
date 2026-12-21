# 08 · Generador de CV en español compatible con ATS

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"hacer currículum online gratis" · secundarias: "modelo de CV en español", "CV compatible con ATS", "plantilla de currículum".

## Diferenciación
Foco en que el CV **pase los filtros automáticos (ATS)** y esté escrito para el mercado hispanohablante. Con un chequeador simple que le dice al usuario qué mejorar.

## Qué hace
Formulario por secciones con vista previa en vivo y descarga en PDF.

## Secciones
Datos de contacto, resumen profesional, experiencia (puesto, empresa, fechas, logros en bullets), educación, habilidades, idiomas, certificaciones y proyectos. Secciones reordenables y opcionales.

## Reglas ATS (aplicadas en las plantillas)
- Una sola columna, sin tablas ni íconos ni imágenes de texto.
- Encabezados estándar ("Experiencia", "Educación", "Habilidades").
- Fuentes legibles (Arial, Calibri, Georgia), tamaño 10-12.
- Fechas en formato consistente.
- Foto desactivada por defecto (con opción).
- El PDF debe tener **texto real seleccionable**, no ser una imagen. Usar `@react-pdf/renderer`.

## Chequeador ATS (reglas simples, sin IA)
Lista de verificación en vivo: tiene email y teléfono, resumen entre 2 y 4 líneas, cada experiencia con al menos 2 bullets, bullets que empiezan con verbo, hay números o logros medibles, no hay secciones vacías, largo total razonable. Mostrar un puntaje y qué falta, con el paso a paso de cómo se calcula.

## Ayudas de redacción (sin IA, con listas)
- Sugerencias de verbos de acción en español.
- Ejemplos de bullets por rol común.

## Plantillas
3 gratis (clásica, moderna sobria, compacta) y más en Pro.

## Persistencia
`localStorage` con el CV y botón "Borrar mis datos". Exportar e importar JSON.

## Pro (lista de espera)
Más plantillas, sin marca en el PDF, carta de presentación, varias versiones del CV.

## FAQ sugeridas
¿Qué es un ATS? · ¿Debo poner foto? · ¿Cuántas páginas debe tener un CV? · ¿Cómo describo la experiencia si no tengo? · ¿Mis datos se guardan en algún servidor? · ¿Cómo hago un CV para otro país?

## Nota
Búsqueda con mucha competencia. Apostar a la calidad de las plantillas, la velocidad y el chequeador ATS.
