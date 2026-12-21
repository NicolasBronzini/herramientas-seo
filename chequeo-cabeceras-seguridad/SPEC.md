# 09 · Chequeo de cabeceras de seguridad de un sitio (puerta de entrada al auditor)

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico). **Excepción**: este proyecto lleva una función serverless de Vercel.

## Keyword principal
"verificar seguridad de mi sitio web" · secundarias: "security headers checker", "comprobar cabeceras HTTP", "mi web es segura", "cómo proteger mi web".

## Qué hace
El usuario pega una URL y recibe una nota (A a F) con qué cabeceras de seguridad faltan, por qué importan y cómo arreglarlas. Es el anzuelo gratuito del auditor de seguridad completo para apps hechas con IA.

## Backend (Vercel Function, Node runtime)
`GET/POST /api/check?url=...`
1. Normalizar la URL (agregar `https://` si falta) y aceptar solo `http` y `https`.
2. **Protección SSRF obligatoria**:
   - Resolver el DNS con `dns.promises.lookup` y bloquear IPs privadas, loopback, link-local y metadata de nube (`10/8`, `172.16/12`, `192.168/16`, `127/8`, `169.254/16`, `::1`, `fc00::/7`, `fe80::/10`).
   - Revalidar la IP en **cada redirección** (máximo 3).
   - Bloquear puertos que no sean 80 y 443.
   - Timeout de 8 segundos, límite de tamaño de la respuesta, no reenviar cookies ni credenciales.
3. Hacer `GET` (con `HEAD` de respaldo) y devolver solo las cabeceras y datos necesarios, no el cuerpo.
4. Rate limiting básico por IP (por ejemplo con Vercel KV/Upstash o en memoria con límite bajo).

## Qué se evalúa
- `Strict-Transport-Security` (HSTS) y que http redirija a https.
- `Content-Security-Policy` (presencia y señales débiles como `unsafe-inline` o `*`).
- `X-Content-Type-Options: nosniff`.
- `X-Frame-Options` o `frame-ancestors` en CSP.
- `Referrer-Policy`.
- `Permissions-Policy`.
- Cabeceras que filtran información: `Server`, `X-Powered-By`.
- Cookies: banderas `Secure`, `HttpOnly`, `SameSite`.
- Certificado: validez y vencimiento (si es viable con `tls`).

## Puntaje
Tabla de pesos explícita y visible en la UI (cómo se calcula la nota). Cada ítem con estado (bien, mejorable, falta), explicación en lenguaje simple y nivel de riesgo.

## Cómo arreglarlo
Snippets listos para copiar según plataforma: `vercel.json`, `next.config.js`, Express con `helmet`, Netlify `_headers`, nginx y Cloudflare.

## Conversión al producto principal
Bloque "Esto es solo la superficie": explicar lo que este chequeo **no** cubre (secretos en el código, claves expuestas, reglas de base de datos mal configuradas, autenticación débil) y botón a la lista de espera del auditor completo con captura de email.

## FAQ sugeridas
¿Qué son las cabeceras de seguridad? · ¿Qué es HSTS? · ¿Qué es CSP? · ¿Esto guarda mi URL? · ¿Es seguro analizar un sitio que no es mío? · ¿Mi web hecha con IA puede tener estos problemas?

## Reglas de producto
- Aclarar que solo hace una lectura pasiva de cabeceras públicas (como un navegador) y no ataca ni escanea puertos.
- No guardar las URLs consultadas salvo contadores anónimos.

## Tests
Sitios con buena y mala configuración, redirecciones, URLs hacia IP privadas (deben bloquearse), timeouts y dominios inexistentes.
