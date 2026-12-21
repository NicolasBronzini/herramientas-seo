# 05 · Generador de presupuestos y comprobantes en PDF

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"hacer presupuesto online gratis" · secundarias: "modelo de presupuesto PDF", "generador de presupuestos", "presupuesto para freelancers".

## Importante: aclaración legal
Esto genera **presupuestos, remitos simples y recibos**, no facturas electrónicas. No usar la palabra "factura" como si tuviera validez fiscal. Incluir un aviso: "Este documento no reemplaza una factura electrónica emitida por ARCA."

## Qué hace
Un formulario con vista previa en vivo del documento y descarga en PDF.

## Campos
- Datos del emisor: nombre o razón social, CUIT opcional, contacto, logo (subida local).
- Datos del cliente.
- Número de presupuesto (autoincremental guardado en localStorage), fecha, validez en días.
- Ítems: descripción, cantidad, precio unitario, descuento opcional por ítem.
- IVA opcional (porcentaje editable) o "no discrimina IVA".
- Moneda: ARS, USD u otra, con formato `es-AR`.
- Notas y condiciones de pago.

## Cálculos (mostrar el paso a paso)
Subtotal por ítem, descuentos, subtotal general, IVA y total. En la vista previa y en un panel "Cómo se calculó el total".

## PDF
- Generación en el navegador con `@react-pdf/renderer` o `jsPDF` (texto real, no imagen).
- 2 plantillas gratis (limpia y con color de acento).
- **Versión gratis**: marca de agua o pie discreto "Hecho con <nombre del sitio>".

## Persistencia
`localStorage`: emisor, logo y último presupuesto, para no volver a cargarlos. Botón "Borrar mis datos".

## Pro (lista de espera)
- Sin marca, más plantillas, múltiples clientes guardados, historial, envío por WhatsApp con link.

## FAQ sugeridas
¿Un presupuesto tiene validez legal? · ¿Qué debe incluir un presupuesto? · ¿Puedo poner mi logo? · ¿Cuál es la diferencia entre presupuesto y factura? · ¿Se guardan mis datos? · ¿Puedo cobrar en dólares?

## Tests
Cálculos con descuentos e IVA, números grandes con formato argentino (`1.234.567,89`) y PDF de varias páginas con muchos ítems.
