import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { asunto, folioNota, correoCliente, datos, comprobanteNombre } = await req.json();
    const key = process.env.RESEND_API_KEY;
    const destino = "niimalife.almavida@gmail.com";
    if (!key) return NextResponse.json({ ok: false, error: "Falta RESEND_API_KEY" }, { status: 500 });
    const filas = Object.entries(datos || {})
      .map(([k, v]) => '<tr><td style="padding:6px 10px;border-bottom:1px solid #eee"><b>' + k + '</b></td><td style="padding:6px 10px;border-bottom:1px solid #eee">' + v + '</td></tr>')
      .join("");
    const html = '<div style="font-family:Georgia,serif;color:#182024;max-width:560px"><h2>NIIMA.soul — ' + (folioNota || "Nota") + '</h2><p>' + (asunto || "Nuevo registro") + '</p><table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px">' + filas + '</table>' + (comprobanteNombre ? '<p style="font-size:12px;color:#555">Comprobante: ' + comprobanteNombre + '</p>' : '') + '</div>';
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "NIIMA.soul <onboarding@resend.dev>",
        to: [destino],
        ...(correoCliente ? { reply_to: correoCliente } : {}),
        subject: (asunto || "Reserva") + " (" + (folioNota || "") + ")",
        html,
      }),
    });
    const detail = await r.text();
    return NextResponse.json({ ok: r.ok, detail }, { status: r.ok ? 200 : 502 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
