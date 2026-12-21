# 04 · Generador de link y QR de WhatsApp

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"crear link de WhatsApp" · secundarias: "link directo a WhatsApp con mensaje", "QR de WhatsApp", "wa.me generador".

## Qué hace
El usuario ingresa un número y un mensaje opcional y obtiene un link `https://wa.me/...` y un código QR descargable.

## Inputs
- País (por defecto Argentina), código de área y número.
- Mensaje predefinido opcional.

## Normalización de números (Argentina)
- Quitar espacios, guiones y paréntesis.
- Quitar el `0` inicial del código de área y el `15` del número móvil.
- Formato final: `549` + código de área + número, sin `+`. Ejemplo: `5492236916456`.
- Para otros países: código de país + número sin ceros iniciales ni `+`. Incluir un selector con los países principales de LatAm.
- Validar largo y mostrar un error claro si no cuadra.

## Link
`https://wa.me/<numero>?text=<mensaje con encodeURIComponent>`

## QR
- Librería `qrcode` o `qr-code-styling`, generado en el navegador.
- Descarga PNG (gratis) y vista previa en vivo.
- Corrección de errores alta (nivel H) para soportar un logo.

## Paso a paso / transparencia
Mostrar cómo se transformó el número ingresado hasta llegar al formato de wa.me (qué se quitó y qué se agregó).

## Extras gratis
- Botón "Probar link", "Copiar link" y "Copiar HTML del botón" (un `<a>` listo para pegar en una web).
- Plantillas de mensaje comunes ("Hola, quiero más info sobre...", "Quiero hacer un pedido...").

## Pro (lista de espera)
- QR con logo y colores de marca, descarga en SVG y PNG de alta resolución.
- Varios links guardados en una lista.
- Botón flotante de WhatsApp para pegar en una web (snippet).

## FAQ sugeridas
¿Cómo creo un link de WhatsApp? · ¿Funciona con WhatsApp Business? · ¿Cómo agrego un mensaje predefinido? · ¿Por qué no debo usar el 15 ni el 0? · ¿El QR vence? · ¿Cómo lo pongo en mi web o Instagram?

## Nota
Es probable que tenga competencia alta; diferenciarse con la normalización de números argentinos bien resuelta y la explicación en español.
