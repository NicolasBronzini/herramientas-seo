import { NextResponse } from "next/server";
import { chequearSitio } from "@/lib/chequeo";
import { crearLimitador } from "@/lib/limite";
import { ErrorChequeo } from "@/lib/ssrf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 20;

const permitir = crearLimitador(8, 60_000);

function ipDe(req: Request): string {
  const f = req.headers.get("x-forwarded-for");
  return (f ? f.split(",")[0] : req.headers.get("x-real-ip") ?? "desconocida").trim();
}

async function manejar(req: Request, entrada: string) {
  if (!permitir(ipDe(req))) {
    return NextResponse.json({ ok: false, codigo: "limite", mensaje: "Hiciste muchas consultas seguidas. Esperá un minuto y probá de nuevo." }, { status: 429, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const informe = await chequearSitio(entrada);
    return NextResponse.json(informe, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof ErrorChequeo) {
      const status = e.codigo === "bloqueada" || e.codigo === "url_invalida" ? 400 : 200;
      return NextResponse.json({ ok: false, codigo: e.codigo, mensaje: e.message }, { status, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ ok: false, codigo: "conexion", mensaje: "No pudimos analizar ese sitio." }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url).searchParams.get("url") ?? "";
  return manejar(req, url);
}

export async function POST(req: Request) {
  let url = "";
  try {
    const body = (await req.json()) as { url?: unknown };
    url = typeof body.url === "string" ? body.url : "";
  } catch {
    /* cuerpo inválido: se informa abajo */
  }
  return manejar(req, url);
}
