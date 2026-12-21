# 06 · Generador de firma de email en HTML

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"generador de firma de email" · secundarias: "firma de Gmail con logo", "firma para Outlook", "crear firma profesional".

## Qué hace
El usuario completa sus datos, elige una plantilla y copia la firma para pegarla en Gmail, Outlook u otros clientes.

## Campos
Nombre, cargo, empresa, teléfono, email, web, dirección, redes (LinkedIn, Instagram, X, etc.), foto o logo por URL pública (o subida opcional), color de acento.

## Plantillas
- 4 gratis: clásica, minimalista, con foto circular a la izquierda y vertical.
- Más en el plan Pro.

## Requisitos técnicos clave
- HTML con **tablas e estilos inline** (los clientes de email ignoran CSS externo y flex/grid).
- Ancho máximo ~500px, fuentes seguras (Arial, Helvetica, Georgia).
- **No usar imágenes en base64**: Gmail y Outlook las bloquean. Los íconos sociales deben ser archivos PNG servidos desde `/public` del propio proyecto (URL absoluta con `NEXT_PUBLIC_SITE_URL`). Alternativa de fallback: links de texto.
- Preparar los íconos en 24×24 y 48×48 (retina).

## Acciones
- "Copiar firma" (copiar como HTML enriquecido al portapapeles con `ClipboardItem` y `text/html`).
- "Copiar código HTML".
- Instrucciones paso a paso, con capturas o texto, para pegarla en Gmail, Outlook (web y escritorio), Apple Mail y Thunderbird.

## Vista previa
En vivo, con selector de modo claro y oscuro para ver cómo se ve en ambos.

## Persistencia
`localStorage` con los datos del formulario.

## Pro (lista de espera)
Plantillas premium, banner promocional debajo de la firma, firmas para equipos (varias personas con la misma plantilla) y descarga en bloque.

## FAQ sugeridas
¿Cómo agrego una firma en Gmail? · ¿Y en Outlook? · ¿Por qué no se ven mis imágenes? · ¿Puedo poner un logo? · ¿Funciona en el celular? · ¿Cómo hago una firma para todo mi equipo?

## Tests
Pegar la firma generada en Gmail y Outlook web y verificar que mantiene formato e imágenes.
