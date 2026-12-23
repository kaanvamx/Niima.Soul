"use client";
import { useState } from "react";

export const DATOS_PAGO = {
  stripe: "https://buy.stripe.com/dRmbJ13a261390MfE96sw00",
  mercadopago: "https://https://mercadopago.com.mx/nuumexicoyrutahongos",
  paypal: "https://www.paypal.com/ncp/payment/CH8XN7XVFAQDA",
  clabe: "722969017791994196",
  beneficiario: "Silviano Eleuterio Garcia Gonzalez",
  institucion: "Mercado Pago W",
  whatsapp: "529531285659",
  correo: "niimalife.almavida@gmail.com",
};

export const waUrl = (mensaje: string) =>
  "https://wa.me/" + DATOS_PAGO.whatsapp + "?text=" + encodeURIComponent(mensaje);

export async function notificarCorreo(asunto: string, datos: Record<string, string | number>) {
  const folioNota = "NIIMA-" + Date.now().toString().slice(-6);
  const correoCliente = String(datos.correo || "").trim();
  const comprobanteNombre = String(datos.comprobante || "").trim();
  try {
    await fetch("/api/notificar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ asunto, folioNota, correoCliente, datos, comprobanteNombre }),
    });
  } catch {}
  return { folioNota };
}

function descargarNota(info: {
  programa: string; fecha: string; personas: number; metodo: string; monto: string; archivo: string;
}) {
  const folio = "NIIMA-" + Date.now().toString().slice(-6);
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Nota ${folio} — NIIMA.soul</title>
  <style>
    @page { size: letter; margin: 22mm; }
    body { font-family: Georgia, serif; color: #182024; background: #fff; margin: 0; padding: 32px; line-height: 1.55; }
    .top { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #d8cfc4; padding-bottom: 14px; margin-bottom: 24px; }
    .brand { font-size: 24px; letter-spacing: 0.08em; }
    .folio { font-family: monospace; font-size: 11px; color: #6c6258; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin: 18px 0; font-family: sans-serif; font-size: 13px; }
    td { padding: 10px 4px; border-bottom: 1px solid #ece6de; }
    td:first-child { color: #6c6258; width: 42%; }
    .total { font-family: Georgia, serif; font-size: 20px; margin-top: 16px; }
    .foot { margin-top: 28px; font-family: sans-serif; font-size: 11px; color: #6c6258; border-top: 1px solid #ece6de; padding-top: 12px; }
  </style></head><body>
    <div class="top"><div class="brand">NIIMA.soul</div><div class="folio">Nota ${folio}</div></div>
    <table>
      <tr><td>Experiencia o programa</td><td>${info.programa}</td></tr>
      <tr><td>Fecha tentativa</td><td>${info.fecha || "Por definir"}</td></tr>
      <tr><td>Participantes</td><td>${info.personas}</td></tr>
      <tr><td>Método de pago</td><td>${info.metodo}</td></tr>
      <tr><td>Comprobante adjunto</td><td>${info.archivo || "Pendiente"}</td></tr>
    </table>
    <p class="total">Primera reservación (12%): ${info.monto}</p>
    <div class="foot">
      Sil García (NIIMA.soul) · Agua de sol s/n, 2da Manzana, Barrio San Diego, Heroica Ciudad de Tlaxiaco, Oaxaca, C.P. 69800.<br>
      WhatsApp: +52 953 128 5659 · Correo: ${DATOS_PAGO.correo}<br>
      Si requieres factura fiscal (CFDI), comparte tu Constancia de Situación Fiscal por correo o WhatsApp.
    </div>
  </body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Nota-${folio}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function BloquePagos({
  metodo, programa, fecha, personas, anticipo,
}: {
  metodo: string; programa: string; fecha: string; personas: number; anticipo: number;
}) {
  const [pasarela, setPasarela] = useState<"stripe" | "mercadopago" | "paypal">("stripe");
  const [archivo, setArchivo] = useState("");
  const [copiada, setCopiada] = useState(false);
  const monto = "$" + new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(anticipo) + " MXN";
  const msg = `Hola, adjunto mi comprobante (${archivo || "por enviar"}) de primera reservación (12%: ${monto}) para ${programa}. Fecha tentativa: ${fecha || "Por definir"}. Participantes: ${personas}. Método: ${metodo}${metodo === "Enlace de pago" ? " (" + pasarela + ")" : ""}.`;
  const etiquetas = { stripe: "Stripe", mercadopago: "Mercado Pago", paypal: "PayPal" };
  const copiarClabe = async () => {
    try { await navigator.clipboard.writeText(DATOS_PAGO.clabe); } catch {}
    setCopiada(true);
    setTimeout(() => setCopiada(false), 2000);
  };
  return (
    <div className="space-y-4 border-t border-white/15 pt-4 text-xs leading-relaxed">
      <div className="space-y-2.5">
        <p className="f-mono text-[10px] uppercase tracking-[0.12em] text-[#E8D5C4]">Paso 1 · Realiza tu pago ({monto})</p>
        {metodo === "Transferencia" ? (
          <div className="space-y-1.5 text-[#F2ECE4]/85">
            <div className="flex flex-wrap items-center gap-3">
              <p>CLABE: <span className="f-mono text-[#F2ECE4] select-all">{DATOS_PAGO.clabe}</span></p>
              <button type="button" onClick={copiarClabe}
                className="border border-[#E8D5C4]/35 px-2.5 py-1 f-mono text-[9px] uppercase tracking-[0.12em] text-[#E8D5C4] hover:border-[#9C6B73] hover:text-[#F2ECE4] cursor-pointer">
                {copiada ? "Copiada" : "Copiar CLABE"}
              </button>
            </div>
            <p>Beneficiario: {DATOS_PAGO.beneficiario}</p>
            <p>Institución: {DATOS_PAGO.institucion}</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {(["stripe", "mercadopago", "paypal"] as const).map((k) => (
                <button key={k} type="button" onClick={() => setPasarela(k)}
                  className={`f-serif text-lg bg-transparent border-0 p-0 cursor-pointer transition-colors ${pasarela === k ? "text-[#F2ECE4] underline underline-offset-4 decoration-[#9C6B73]" : "text-[#F2ECE4]/45 hover:text-[#E8D5C4]"}`}>
                  {etiquetas[k]}
                </button>
              ))}
            </div>
            <a href={DATOS_PAGO[pasarela]} target="_blank" rel="noopener noreferrer"
              className="inline-block border border-[#E8D5C4]/35 px-4 py-2 f-mono text-[10px] uppercase tracking-[0.12em] text-[#E8D5C4] hover:border-[#9C6B73] hover:text-[#F2ECE4] transition-colors">
              Pagar con {etiquetas[pasarela]}
            </a>
          </div>
        )}
      </div>

      <label className="block space-y-1.5 border-t border-white/10 pt-3">
        <span className="f-mono text-[10px] uppercase tracking-[0.12em] text-[#E8D5C4]">Paso 2 · Adjunta tu comprobante</span>
        <input
          type="file"
          name="comprobante"
          required
          accept="image/*,application/pdf"
          onChange={(e) => setArchivo(e.target.files?.[0]?.name || "")}
          className="block w-full text-[11px] text-[#F2ECE4]/80 file:mr-3 file:border file:border-[#E8D5C4]/30 file:bg-transparent file:px-3 file:py-1.5 file:text-[10px] file:uppercase file:text-[#E8D5C4] file:cursor-pointer"
        />
        {archivo && <span className="block text-[11px] text-[#E8D5C4]">Archivo listo: {archivo}</span>}
      </label>

      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-3">
        <button type="button"
          onClick={() => descargarNota({ programa, fecha, personas, metodo: metodo === "Enlace de pago" ? `Enlace (${etiquetas[pasarela]})` : metodo, monto, archivo })}
          className="bg-transparent border-0 p-0 f-mono text-[10px] uppercase tracking-[0.12em] text-[#E8D5C4] hover:text-[#F2ECE4] cursor-pointer">
          Descargar nota
        </button>
        <a href={waUrl(msg)} target="_blank" rel="noopener noreferrer"
          className="inline-block f-mono text-[10px] uppercase tracking-[0.12em] text-[#E8D5C4] underline underline-offset-4 decoration-[#9C6B73] hover:text-[#F2ECE4]">
          Enviar a WhatsApp
        </a>
      </div>
    </div>
  );
}

export function WhatsAppFlotante() {
  return (
    <a
      href={waUrl("Hola, me gustaría recibir orientación sobre NIIMA.soul.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp a NIIMA.soul"
      className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-full border border-[#E8D5C4]/25 bg-[#0F1315]/75 px-3.5 py-2 backdrop-blur-md text-[#E8D5C4]/85 transition-all duration-300 hover:border-[#9C6B73] hover:bg-[#1A2124]/90 hover:text-[#F2ECE4]"
    >
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
        <path d="M12.04 2a9.9 9.9 0 0 0-8.46 15.05L2.3 21.7l4.78-1.25A9.9 9.9 0 1 0 12.04 2Zm0 18.08a8.16 8.16 0 0 1-4.16-1.14l-.3-.18-2.84.74.76-2.77-.2-.31a8.18 8.18 0 1 1 6.74 3.66Zm4.49-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06a6.7 6.7 0 0 1-1.97-1.22 7.4 7.4 0 0 1-1.36-1.7c-.14-.24-.01-.37.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.52.59.18 1.12.16 1.54.1.47-.07 1.46-.6 1.66-1.17.21-.58.21-1.07.15-1.17-.07-.11-.23-.17-.48-.29Z" />
      </svg>
      <span className="f-mono text-[9px] uppercase tracking-[0.14em]">WhatsApp</span>
    </a>
  );
}
