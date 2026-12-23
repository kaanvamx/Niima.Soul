import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { asunto, folioNota, correoCliente, datos, comprobanteNombre } = body;
    const key = process.env.RESEND_API_KEY;
    const destino = "niimalife.almavida@gmail.com";
    const filas = Object.entries(datos || {})
      .map(([k, v]) => `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee"><b>${k}</b></td><td style="padding:6px 10px;border-bottom:1px solid #eee">${v}</td></tr>`)
      .join("");
    const html = `<div style="font-family:Georgia,serif;color:#182024;max-width:560px">
      <h2>NIIMA.soul — ${folioNota || "Nota"}</h2>
      <p>${asunto || "Nuevo registro"}</p>
      <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px">${filas}</table>
      ${comprobanteNombre ? `<p style="font-size:12px;color:#555">Comprobante adjuntado: ${comprobanteNombre}</p>` : ""}
      <p style="font-size:11px;color:#666">Si requieres factura fiscal (CFDI), responde con tu Constancia de Situación Fiscal.</p>
    </div>`;
    if (!key) return NextResponse.json({ ok: false, motivo: "Falta RESEND_API_KEY" }, { status: 200 });
    const to = correoCliente ? [destino, correoCliente] : [destino];
    const r = await fetch("https://https://resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "NIIMA.soul <onboarding@resend.dev>", to, subject: `${asunto} (${folioNota || ""})`, html }),
    });
    return NextResponse.json({ ok: r.ok });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
