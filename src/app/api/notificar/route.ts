import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const asunto = String(form.get("asunto") || "Nueva reserva NIIMA.soul");
    const folioNota = String(form.get("folioNota") || "NIIMA");
    const datos = JSON.parse(String(form.get("datos") || "{}"));
    const pass = process.env.GMAIL_APP_PASSWORD;
    const cuenta = "niimalife.almavida@gmail.com";
    if (!pass) return NextResponse.json({ ok: false, error: "Falta GMAIL_APP_PASSWORD" }, { status: 500 });
    const attachments: Array<{ filename: string; content: Buffer }> = [];
    for (const campo of ["notaPdf", "comprobante"]) {
      const f = form.get(campo);
      if (f instanceof File && f.size > 0) {
        attachments.push({ filename: f.name || campo, content: Buffer.from(await f.arrayBuffer()) });
      }
    }
    const txt = ("NIIMA.soul Nota " + folioNota + " | " + JSON.stringify(datos)).replace(/[^\x20-\x7E]/g, " ");
    attachments.unshift({ filename: `Nota-${folioNota}.pdf`, content: Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>endobj\n4 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n5 0 obj<</Length ${txt.length + 34}>>stream\nBT /F1 10 Tf 40 740 Td (${txt.replace(/[()\\]/g, " ")}) Tj ET\nendstream\nendobj\ntrailer<</Root 1 0 R>>\n%%EOF`, "utf8") });
    const filas = Object.entries(datos).map(([k, v]) => `<tr><td><b>${k}</b></td><td>${v}</td></tr>`).join("");
    const tx = nodemailer.createTransport({ service: "gmail", auth: { user: cuenta, pass } });
    await tx.sendMail({
      from: `NIIMA.soul <${cuenta}>`,
      to: cuenta,
      replyTo: String(datos.correo || "") || undefined,
      subject: `${asunto} (${folioNota})`,
      html: `<table border="1" cellpadding="6" cellspacing="0">${filas}</table>`,
      attachments,
    });
    return NextResponse.json({ ok: true, folioNota });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
