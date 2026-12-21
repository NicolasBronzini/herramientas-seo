# 07 · Herramientas PDF: unir, dividir y comprimir (todo en el navegador)

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"unir PDF" · secundarias: "juntar PDF online gratis", "dividir PDF", "comprimir PDF", "ordenar páginas PDF".

## Idea de diferenciación
Mucha competencia, pero casi todos suben el archivo a un servidor. Acá **el archivo nunca sale del dispositivo** y eso se comunica fuerte (documentos sensibles: DNI, recibos, contratos).

## Estructura
Una página por herramienta (cada una rankea por su propia keyword), con un menú común:
- `/unir-pdf`
- `/dividir-pdf`
- `/comprimir-pdf`
- `/rotar-pdf` (opcional, rápida de hacer)

Cada una con su H1, descripción, FAQ y JSON-LD propios, y todas incluidas en el sitemap.

## Funcionalidad
- **Unir**: arrastrar varios PDF, reordenarlos con drag & drop y descargar uno solo. Librería: `pdf-lib`.
- **Dividir**: por rangos (`1-3, 5, 8-10`), una página por archivo o extraer páginas seleccionadas con miniaturas. Descargar como ZIP (`fflate` o `jszip`) si son varios.
- **Comprimir**: con `pdfjs-dist` renderizar cada página a canvas, exportar como JPEG con calidad elegible (baja, media, alta) y reconstruir el PDF con `pdf-lib`. Aclarar en la UI que **pierde el texto seleccionable** porque convierte las páginas en imágenes, y mostrar el tamaño antes y después.
- **Rotar**: por página o todas.

## Requisitos técnicos
- Procesar en un Web Worker para no congelar la interfaz.
- Barra de progreso.
- Límite razonable (por ejemplo 50 MB por archivo) con mensaje claro.
- Manejar PDF con contraseña mostrando un error entendible.
- Nada de `fetch` con el contenido de los archivos (verificable en la pestaña de red; mencionarlo en la FAQ).

## Pro (lista de espera)
Sin límite de tamaño, procesamiento por lotes, compresión que conserve el texto, OCR (a futuro).

## FAQ sugeridas
¿Mis archivos se suben a algún servidor? · ¿Cuántos PDF puedo unir? · ¿Se pierde calidad al unir? · ¿Por qué el PDF comprimido ya no me deja copiar texto? · ¿Funciona en el celular? · ¿Cómo uno PDF en un orden específico?

## Tests
PDF con muchas páginas, PDF escaneado pesado, PDF con contraseña y archivo corrupto.
