const CSP = "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

export type Plataforma = { id: string; nombre: string; archivo: string; codigo: string };

export const PLATAFORMAS: Plataforma[] = [
  {
    id: "vercel",
    nombre: "Vercel",
    archivo: "vercel.json",
    codigo: `{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
        { "key": "Content-Security-Policy", "value": "${CSP}" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
      ]
    }
  ]
}`,
  },
  {
    id: "next",
    nombre: "Next.js",
    archivo: "next.config.js",
    codigo: `const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: "${CSP}" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

module.exports = {
  poweredByHeader: false, // saca X-Powered-By
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};`,
  },
  {
    id: "express",
    nombre: "Express (helmet)",
    archivo: "server.js",
    codigo: `// npm install helmet
const helmet = require("helmet");

app.use(
  helmet({
    strictTransportSecurity: { maxAge: 63072000, includeSubDomains: true, preload: true },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  })
);
app.disable("x-powered-by");`,
  },
  {
    id: "netlify",
    nombre: "Netlify",
    archivo: "_headers",
    codigo: `/*
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  Content-Security-Policy: ${CSP}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()`,
  },
  {
    id: "nginx",
    nombre: "nginx",
    archivo: "nginx.conf",
    codigo: `server_tokens off;

add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header Content-Security-Policy "${CSP}" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;`,
  },
  {
    id: "cloudflare",
    nombre: "Cloudflare",
    archivo: "Reglas → Transform Rules → Modify Response Header",
    codigo: `Agregá una regla "Modify Response Header" para todas las solicitudes
y creá estas cabeceras con operación "Set static":

Strict-Transport-Security   = max-age=63072000; includeSubDomains; preload
Content-Security-Policy     = ${CSP}
X-Content-Type-Options      = nosniff
Referrer-Policy             = strict-origin-when-cross-origin
Permissions-Policy          = camera=(), microphone=(), geolocation=()

Además, en SSL/TLS → Edge Certificates activá "Always Use HTTPS".`,
  },
];

export const NOTA_CSP =
  "La CSP de los ejemplos es un punto de partida estricto: si tu sitio usa scripts, estilos o imágenes de otros dominios (analítica, fuentes, pagos), vas a tener que agregarlos. Probala primero con la cabecera Content-Security-Policy-Report-Only.";
