export type Plantilla = "clasica" | "moderna" | "minimal";

export type DatosFirma = {
  nombre: string;
  cargo: string;
  empresa: string;
  telefono: string;
  email: string;
  web: string;
  direccion: string;
  logoUrl: string;
  linkedin: string;
  instagram: string;
  twitter: string;
  whatsapp: string;
  color: string;
  plantilla: Plantilla;
  tema: "claro" | "oscuro";
};

export function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Solo permite http(s). Devuelve "" si la URL no es segura (evita javascript:, data:, etc.). */
export function urlSegura(u: string): string {
  const t = u.trim();
  if (!t) return "";
  const conProtocolo = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`;
  try {
    const url = new URL(conProtocolo);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

export function colorSeguro(c: string): string {
  return /^#[0-9a-f]{6}$/i.test(c.trim()) ? c.trim() : "#4f46e5";
}

export function soloDigitos(s: string): string {
  return s.replace(/\D/g, "");
}

function perfil(base: string, valor: string): string {
  const t = valor.trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t) || t.includes(".com") || t.includes(".ar")) return urlSegura(t);
  return urlSegura(`${base}${t.replace(/^@/, "")}`);
}

export type Enlace = { etiqueta: string; url: string };

export function enlacesSociales(d: DatosFirma): Enlace[] {
  const out: Enlace[] = [];
  const li = perfil("https://www.linkedin.com/in/", d.linkedin);
  if (li) out.push({ etiqueta: "LinkedIn", url: li });
  const ig = perfil("https://www.instagram.com/", d.instagram);
  if (ig) out.push({ etiqueta: "Instagram", url: ig });
  const tw = perfil("https://x.com/", d.twitter);
  if (tw) out.push({ etiqueta: "X", url: tw });
  const wa = soloDigitos(d.whatsapp);
  if (wa) out.push({ etiqueta: "WhatsApp", url: `https://wa.me/${wa}` });
  return out;
}

const FUENTE = "font-family:Arial,Helvetica,sans-serif;";

/** Genera HTML con tablas y estilos en línea, apto para Gmail, Outlook y Apple Mail. */
export function generarHtml(d: DatosFirma): string {
  const color = colorSeguro(d.color);
  const oscuro = d.tema === "oscuro";
  const texto = oscuro ? "#e5e7eb" : "#374151";
  const titulo = oscuro ? "#ffffff" : "#111827";
  const logo = urlSegura(d.logoUrl);
  const web = urlSegura(d.web);
  const tel = d.telefono.trim();
  const telHref = soloDigitos(tel) ? `tel:+${soloDigitos(tel)}` : "";
  const mail = d.email.trim();
  const redes = enlacesSociales(d);

  const linea = (html: string) => `<tr><td style="${FUENTE}font-size:13px;line-height:19px;color:${texto};padding:0;">${html}</td></tr>`;
  const enlace = (href: string, t: string, c = color) =>
    `<a href="${esc(href)}" style="color:${c};text-decoration:none;">${esc(t)}</a>`;

  const contacto: string[] = [];
  if (tel) contacto.push(telHref ? enlace(telHref, tel, texto) : esc(tel));
  if (mail) contacto.push(enlace(`mailto:${mail}`, mail));
  if (web) contacto.push(enlace(web, web.replace(/^https?:\/\//, "").replace(/\/$/, "")));

  const filas: string[] = [];
  if (d.nombre.trim()) {
    filas.push(
      `<tr><td style="${FUENTE}font-size:${d.plantilla === "minimal" ? 15 : 17}px;line-height:22px;font-weight:bold;color:${titulo};padding:0;">${esc(d.nombre.trim())}</td></tr>`
    );
  }
  const cargoEmpresa = [d.cargo.trim(), d.empresa.trim()].filter(Boolean).map(esc).join(" · ");
  if (cargoEmpresa) filas.push(linea(`<span style="color:${color};font-weight:bold;">${cargoEmpresa}</span>`));
  if (contacto.length) filas.push(linea(contacto.join(d.plantilla === "minimal" ? " &nbsp;|&nbsp; " : "<br>")));
  if (d.direccion.trim()) filas.push(linea(esc(d.direccion.trim())));
  if (redes.length) {
    filas.push(
      linea(
        redes
          .map((r) => enlace(r.url, r.etiqueta))
          .join(`<span style="color:${texto};"> &nbsp;·&nbsp; </span>`)
      )
    );
  }

  const bloqueTexto = `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;">${filas.join("")}</table>`;

  const imgLogo = logo
    ? `<img src="${esc(logo)}" alt="${esc(d.empresa.trim() || d.nombre.trim() || "Logo")}" width="80" style="display:block;border:0;width:80px;height:auto;" />`
    : "";

  const fondo = oscuro ? "background-color:#111827;" : "";
  let cuerpo: string;
  if (d.plantilla === "minimal" || !imgLogo) {
    cuerpo = `<tr><td style="padding:${oscuro ? "12px" : "0"};${fondo}">${bloqueTexto}</td></tr>`;
  } else if (d.plantilla === "moderna") {
    cuerpo = `<tr><td style="padding:${oscuro ? "12px" : "0"};${fondo}"><table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;"><tr><td style="padding:0 0 10px 0;">${imgLogo}</td></tr><tr><td style="border-top:3px solid ${color};padding:10px 0 0 0;">${bloqueTexto}</td></tr></table></td></tr>`;
  } else {
    cuerpo = `<tr><td style="padding:${oscuro ? "12px" : "0"};${fondo}"><table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;"><tr><td valign="top" style="padding:0 16px 0 0;border-right:3px solid ${color};">${imgLogo}</td><td valign="top" style="padding:0 0 0 16px;">${bloqueTexto}</td></tr></table></td></tr>`;
  }

  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;">${cuerpo}</table>`;
}

export function datosIniciales(): DatosFirma {
  return {
    nombre: "",
    cargo: "",
    empresa: "",
    telefono: "",
    email: "",
    web: "",
    direccion: "",
    logoUrl: "",
    linkedin: "",
    instagram: "",
    twitter: "",
    whatsapp: "",
    color: "#4f46e5",
    plantilla: "clasica",
    tema: "claro",
  };
}

export function ejemplo(): DatosFirma {
  return {
    ...datosIniciales(),
    nombre: "Lucía Fernández",
    cargo: "Directora Comercial",
    empresa: "Estudio Fernández",
    telefono: "+54 9 11 5555-1234",
    email: "lucia@ejemplo.com.ar",
    web: "www.ejemplo.com.ar",
    direccion: "Av. Corrientes 1234, CABA",
    linkedin: "lucia-fernandez",
    whatsapp: "5491155551234",
  };
}
