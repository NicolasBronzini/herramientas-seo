# 10 · Detector de secretos en código (API keys, tokens y claves expuestas)

Seguí `00-base-comun.md` (si no lo tenés: Next.js + Tailwind + TS, español AR, SEO básico, todo en el navegador).

## Keyword principal
"detectar API keys expuestas en código" · secundarias: "escanear secretos", "revisar si filtré una API key", "claves expuestas en GitHub".

## Qué hace
El usuario pega código o arrastra archivos y la herramienta detecta claves y credenciales expuestas. **Todo ocurre en el navegador** y nada se envía a ningún servidor (decirlo bien visible y que sea verificable).

## Entrada
- Caja de texto para pegar código.
- Arrastrar uno o varios archivos (`.env`, `.js`, `.ts`, `.py`, `.json`, `.yml`, etc.).
- Opcional: arrastrar una carpeta o un ZIP y escanear todo en un Web Worker.

## Detectores (regex + validación)
- AWS Access Key: `AKIA[0-9A-Z]{16}`.
- Google API key: `AIza[0-9A-Za-z\-_]{35}`.
- GitHub tokens: `ghp_[A-Za-z0-9]{36}`, `github_pat_[A-Za-z0-9_]{22,}`.
- Stripe: `sk_live_[0-9a-zA-Z]{24,}` y `rk_live_...`.
- Slack: `xox[baprs]-[A-Za-z0-9-]{10,}`.
- OpenAI y Anthropic: `sk-[A-Za-z0-9]{20,}` y `sk-ant-[A-Za-z0-9\-_]{20,}`.
- Claves privadas: bloques `-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----`.
- JWT: `eyJ...` con tres partes; decodificar el payload para detectar `role: service_role` (Supabase) y tokens sin vencimiento.
- URLs de base de datos con credenciales: `postgres://usuario:clave@host`, `mongodb(+srv)://usuario:clave@host`.
- Asignaciones sospechosas: variables como `password`, `secret`, `token`, `api_key` con valores de alta entropía (calcular entropía de Shannon y mostrar el valor).

Cada hallazgo con: tipo, archivo y línea, severidad, valor **enmascarado** (mostrar solo primeros y últimos caracteres) y qué hacer.

## Qué hacer ante un hallazgo (en la UI)
1. Revocar y rotar la clave ya (porque quedó expuesta).
2. Sacarla del código y usar variables de entorno.
3. Limpiar el historial de git si ya se subió.
4. Explicar el error común con variables `NEXT_PUBLIC_` y `VITE_`, que terminan en el navegador del usuario final.
5. Falsos positivos: aclarar claves públicas legítimas (por ejemplo la anon key de Supabase o la config de Firebase del cliente) y marcarlas como "probablemente pública".

## Paso a paso / transparencia
Para cada hallazgo mostrar qué regla lo detectó y, cuando se usa entropía, cómo se calculó el valor.

## Conversión al producto principal
Bloque "Esto es solo una parte de una auditoría" con lista de espera del auditor completo (reglas de base de datos, autenticación, dependencias, cabeceras).

## Pro (lista de espera)
Escaneo de repositorios completos, reporte en PDF, integración con CI.

## FAQ sugeridas
¿Se sube mi código a algún servidor? · ¿Qué hago si filtré una API key? · ¿Es peligroso dejar la clave de Supabase en el frontend? · ¿Qué es una variable `NEXT_PUBLIC_`? · ¿Cómo evito subir secretos a GitHub? · ¿Detecta claves en el historial de git?

## Tests
Un archivo con claves falsas de cada tipo, un archivo sin secretos (sin falsos positivos), JWT de Supabase `anon` vs `service_role` y archivos grandes.
