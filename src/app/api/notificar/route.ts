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
    const esc = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7E]/g, " ").replace(/[()\\]/g, " ");
    const rows = [
      ["F2", 20, 720, 54, "NIIMA.soul"],
      ["F1", 10, 720, 445, "Nota " + folioNota],
      ...Object.entries(datos).slice(0, 12).map(([k, v], i) => ["F1", 11, 668 - i * 24, 54, `${k}: ${String(v ?? "")}`]),
      ["F1", 9, 340, 54, "Mixteca alta Oaxaca, Mexico"],
      ["F1", 9, 324, 54, "WhatsApp: +52 953 128 5659 | Correo: niimalife.almavida@gmail.com"],
    ] as Array<[string, number, number, number, string]>;
    const ops = [
      "0.84 0.81 0.77 RG 0.8 w 54 704 m 558 704 l S",
      "0.92 0.90 0.87 RG 0.6 w 54 366 m 558 366 l S",
      ...rows.map(([f, sz, y, x, tx]) => `BT /${f} ${sz} Tf 0.09 0.12 0.14 rg 1 0 0 1 ${x} ${y} Tm (${esc(tx)}) Tj ET`),
    ].join("\n");
    const raw = `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 4 0 R/F2 5 0 R>>>>/Contents 6 0 R>>endobj\n4 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Times-Roman>>endobj\n6 0 obj<</Length ${ops.length}>>stream\n${ops}\nendstream\nendobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
    attachments.unshift({ filename: `Nota-${folioNota}.pdf`, content: Buffer.from(raw, "utf8") });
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
