"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { ESENCIA, FICHAS, CONSULTORIA, Ficha } from "./acervo";
import { BloquePagos, notificarCorreo, waUrl } from "./pagos";

type Seccion = "esencia" | "retiros" | "experiencias" | "talleres" | "residencias" | "capacitacion" | "comunidad" | "reserva" | "legal";
const mxn = (n: number) => "$" + new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(n) + " MXN";
const MENU: [Seccion, string][] = [
  ["esencia", "Esencia y perfiles"],
  ["retiros", "Retiros"],
  ["experiencias", "Experiencias"],
  ["talleres", "Cursos y talleres"],
  ["residencias", "Estancias"],
  ["capacitacion", "Capacitación y consultoría"],
  ["comunidad", "Eventos y alianzas"],
  ["reserva", "Reservar · 12%"],
  ["legal", "Acuerdos y legal"],
];

export function PanelNiima({
  tabInicial, progInicial, fechaInicial, personasInicial, onCerrar,
}: {
  tabInicial: string; progInicial: string; fechaInicial: string; personasInicial: number; onCerrar: () => void;
}) {
  const validas: Seccion[] = ["esencia", "retiros", "experiencias", "talleres", "residencias", "capacitacion", "comunidad", "reserva", "legal"];
  const initSec: Seccion = validas.includes(tabInicial as Seccion) ? (tabInicial as Seccion) : "esencia";
  const [sec, setSec] = useState<Seccion>(initSec);
  const [fichaId, setFichaId] = useState<string>(FICHAS.find((f) => f.id === progInicial)?.id || FICHAS[0].id);
  const [sub, setSub] = useState<string>("manifiesto");
  const [personas, setPersonas] = useState<number>(personasInicial || 1);
  const [fecha, setFecha] = useState<string>(fechaInicial || "");
  const [anticipada, setAnticipada] = useState(false);
  const [pago, setPago] = useState("Transferencia");
  const [msg, setMsg] = useState("");
  const ficha: Ficha = FICHAS.find((f) => f.id === fichaId) || FICHAS[0];
  const total = Math.round(ficha.precio * personas * (anticipada ? 0.9 : 1));
  const anticipo = Math.round(total * 0.12);
  const irAReserva = (id: string) => { setFichaId(id); setSec("reserva"); setMsg(""); };
  const enviarReserva = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const { error } = await supabase.from("niima_reservas").insert([{
      folio: ficha.folio, programa: ficha.titulo, temporada: ficha.fechas, modalidad: pago,
      fecha_tentativa: fecha || null, participantes: personas, total_mxn: total,
      reserva_anticipada: anticipada, nombre_contacto: String(d.get("nombre") || "").trim(),
      correo: String(d.get("correo") || "").trim(), whatsapp: String(d.get("whatsapp") || "").trim(),
      codigo_embajador: String(d.get("embajador") || "").trim() || null,
      acepta_terminos_reservas: true, acepta_privacidad_cookies: true, consiente_aviso_salud: true,
    }]);
    if (!error) { const nota = await notificarCorreo("Nueva reserva NIIMA.soul — " + ficha.titulo, { nombre: String(d.get("nombre") || ""), correo: String(d.get("correo") || ""), whatsapp: String(d.get("whatsapp") || ""), programa: ficha.titulo, fecha: String(d.get("fecha") || "Por definir"), participantes: personas, modalidad: pago, anticipo_12_mxn: mxn(anticipo) }, d.get("comprobante") as File | null); window.open(waUrl(`Nueva reserva ${nota.folioNota}: ${ficha.titulo} (${pago}), ${personas} persona(s). Primera reservación 12%: ${mxn(anticipo)}. Nombre: ${String(d.get("nombre") || "")}`), "_blank", "noopener,noreferrer"); }
    setMsg(error ? error.message : `Registro guardado (${pago}). Primera reservación 12%: ${mxn(anticipo)}.`);
  };
  const enviarCom = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const { error } = await supabase.from("niima_comunidad").insert([{
      tipo_solicitud: d.get("tipo"), nombre_contacto: String(d.get("nombre") || "").trim(),
      correo: String(d.get("correo") || "").trim(), whatsapp: String(d.get("whatsapp") || "").trim(),
      perfil_o_propuesta: String(d.get("propuesta") || "").trim(),
      fecha_tentativa: d.get("fecha") || null, acepta_privacidad_cookies: true,
    }]);
    if (!error) await notificarCorreo("Nueva propuesta NIIMA.soul", { tipo: String(d.get("tipo") || ""), nombre: String(d.get("nombre") || ""), correo: String(d.get("correo") || ""), whatsapp: String(d.get("whatsapp") || ""), propuesta: String(d.get("propuesta") || "") });
    setMsg(error ? error.message : "Propuesta registrada.");
  };
  const delGrupo = FICHAS.filter((f) => f.grupo === sec);
  const activa = delGrupo.find((f) => f.id === fichaId) || delGrupo[0];
  return (
    <div onClick={onCerrar} className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 md:p-8">
      <div onClick={(e) => e.stopPropagation()} className="glass rounded-2xl w-full max-w-5xl h-[84vh] grid md:grid-cols-[250px_1fr] overflow-hidden text-left">
        <aside className="md:border-r border-white/10 p-6 flex flex-col justify-between gap-4 overflow-y-auto">
          <div className="flex flex-col items-start gap-2.5">
            {MENU.map(([k, label]) => (
              <button key={k} type="button" onClick={() => { setSec(k); setMsg(""); }}
                className={`f-serif text-left text-xl leading-tight bg-transparent border-0 p-0 cursor-pointer transition-all duration-300 ${sec === k ? "text-[#F2ECE4] translate-x-1" : "text-transparent [-webkit-text-stroke:0.7px_rgba(242,236,228,0.5)] hover:text-[#E8D5C4] hover:translate-x-1"}`}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={onCerrar} className="f-serif text-left text-base text-[#F2ECE4]/60 hover:text-[#E8D5C4] bg-transparent border-0 p-0 cursor-pointer">Cerrar</button>
        </aside>
        <div className="overflow-y-auto p-6 md:p-10 space-y-8 text-sm leading-relaxed">
          {sec === "esencia" && (
            <div className="space-y-7 max-w-[60ch]">
              <div className="flex flex-wrap gap-6">
                {[["manifiesto", "Esencia"], ["itahi", "Itahi Bautista"], ["sil", "Sil García"]].map(([k, lb]) => (
                  <button key={k} type="button" onClick={() => setSub(k)}
                    className={`f-serif text-2xl md:text-3xl bg-transparent border-0 p-0 cursor-pointer transition-all ${sub === k ? "text-[#F2ECE4]" : "text-transparent [-webkit-text-stroke:0.8px_rgba(242,236,228,0.45)] hover:text-[#E8D5C4]"}`}>
                    {lb}
                  </button>
                ))}
              </div>
              {sub === "manifiesto" && <div className="space-y-4"><h2 className="f-serif text-3xl text-[#E8D5C4]">{ESENCIA.titulo}</h2><p className="text-[#F2ECE4]/85">{ESENCIA.intro}</p><p className="f-serif italic text-[#E8D5C4]">{ESENCIA.cierre}</p></div>}
              {sub === "itahi" && <p className="f-serif text-2xl text-[#F2ECE4]/90 leading-snug">{ESENCIA.itahi}</p>}
              {sub === "sil" && <p className="f-serif text-2xl text-[#F2ECE4]/90 leading-snug">{ESENCIA.sil}</p>}
            </div>
          )}
          {activa && (
            <div className="space-y-9 max-w-3xl">
              <div className="flex flex-wrap gap-x-7 gap-y-2.5 border-b border-white/10 pb-5">
                {delGrupo.map((g) => (
                  <button key={g.id} type="button" onClick={() => setFichaId(g.id)}
                    className={`f-serif text-left text-2xl bg-transparent border-0 p-0 cursor-pointer transition-colors ${activa.id === g.id ? "text-[#F2ECE4]" : "text-[#F2ECE4]/40 hover:text-[#E8D5C4]"}`}>
                    {g.titulo}
                  </button>
                ))}
              </div>
              <div className="space-y-4">
                <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]/80">{activa.fechas} · {activa.duracion}</p>
                <p className="f-serif text-2xl md:text-3xl text-[#F2ECE4] leading-snug">{activa.sub}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-6">
                <div>
                  <p className="f-serif text-2xl text-[#F2ECE4]">{mxn(activa.precio)}</p>
                  <p className="text-xs text-[#F2ECE4]/60">Primera reservación 12%: {mxn(Math.round(activa.precio * 0.12))}</p>
                </div>
                <div className="flex flex-wrap items-center gap-5">
                  <Link href={`/servicio/${activa.id}`} className="f-serif text-xl text-[#E8D5C4] hover:text-[#F2ECE4] transition-colors">Ver ficha completa</Link>
                  <button type="button" onClick={() => irAReserva(activa.id)} className="bg-[#9C6B73] px-6 py-2.5 f-mono text-[10px] uppercase tracking-[0.12em] cursor-pointer">Reservar · 12%</button>
                </div>
              </div>
            </div>
          )}
                              {sec === "comunidad" && (
            <form onSubmit={enviarCom} className="space-y-4 max-w-lg text-xs">
              <p className="f-serif text-3xl text-[#F2ECE4]">Eventos y alianzas</p>
              <select name="tipo" className="w-full bg-[#1C2A30] border-b border-white/25 py-2 px-2 outline-none">
                <option value="evento-privado">Evento privado</option><option value="retiro-co-creado">Retiro co-creado</option>
                <option value="prestador-aliado">Prestador aliado</option><option value="embajador">Embajador NIIMA</option>
              </select>
              <input name="fecha" type="date" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
              <input name="nombre" required placeholder="Nombre completo" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
              <input name="correo" type="email" required placeholder="Correo" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
              <input name="whatsapp" required placeholder="WhatsApp" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
              <textarea name="propuesta" required rows={2} placeholder="Intención o propuesta" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
              <label className="flex gap-2"><input type="checkbox" required /> Acepto Privacidad y Cookies.</label>
              <button className="bg-[#9C6B73] px-7 py-2.5 f-mono text-[10px] uppercase cursor-pointer">Enviar propuesta</button>
            </form>
          )}
          {sec === "legal" && (
            <div className="space-y-6 max-w-[60ch] text-xs text-[#F2ECE4]/85">
              <div className="flex flex-wrap gap-5">
                {[["titular", "Titular"], ["contrato", "Contrato"], ["salud", "Salud"], ["imagen", "Imagen y voz"]].map(([k, lb]) => (
                  <button key={k} type="button" onClick={() => setSub(k)}
                    className={`f-serif text-2xl bg-transparent border-0 p-0 cursor-pointer transition-all ${sub === k ? "text-[#F2ECE4]" : "text-transparent [-webkit-text-stroke:0.7px_rgba(242,236,228,0.45)] hover:text-[#E8D5C4]"}`}>
                    {lb}
                  </button>
                ))}
              </div>
              {sub === "contrato" && <p>Primera reservación 12% no reembolsable; cambio único avisando con 72 h o más; tribunales de Tlaxiaco, Oaxaca.</p>}
              {sub === "salud" && <p>Alcance no clínico; consentimiento expreso para alergias y datos de salud; prohibido consumir hongos o plantas sin validación guía.</p>}
              {sub === "imagen" && <p>Autorización revocable de propia imagen y voz (art. 87 LFDA); prohibido entrenar IA, avatares o clonar voz.</p>}
              {!["contrato", "salud", "imagen"].includes(sub) && <p>Sil García (NIIMA.SOUL), Agua de sol s/n, 2da Manzana, Barrio San Diego, Heroica Ciudad de Tlaxiaco, Oaxaca, C.P. 69800. +52 953 128 5659 · niimalife.almavida@gmail.com.</p>}
            </div>
          )}
          {sec === "reserva" && (
            <form onSubmit={enviarReserva} className="grid md:grid-cols-[1.15fr_0.85fr] gap-8 max-w-4xl text-xs items-start">
              <div className="space-y-5">
                <select value={fichaId} onChange={(e) => setFichaId(e.target.value)} className="w-full bg-[#1C2A30] border-b border-white/25 py-2 px-2 outline-none text-[#F2ECE4]">
                  {FICHAS.map((f) => <option key={f.id} value={f.id}>{f.titulo} · {mxn(f.precio)}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-5">
                  <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="bg-transparent border-b border-white/25 py-2 outline-none" />
                  <input type="number" min={1} max={25} value={personas} onChange={(e) => setPersonas(Math.max(1, Number(e.target.value) || 1))} className="bg-transparent border-b border-white/25 py-2 outline-none" />
                </div>
                <div className="flex flex-wrap gap-5">
                  {["Transferencia", "Enlace de pago"].map((m) => (
                    <button key={m} type="button" onClick={() => setPago(m)} className={`f-serif text-xl bg-transparent border-0 p-0 cursor-pointer ${pago === m ? "text-[#F2ECE4]" : "text-transparent [-webkit-text-stroke:0.7px_rgba(242,236,228,0.45)] hover:text-[#E8D5C4]"}`}>{m}</button>
                  ))}
                </div>
                <input name="nombre" required placeholder="Nombre completo" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
                <input name="whatsapp" required placeholder="WhatsApp" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
                <input name="correo" type="email" required placeholder="Correo electrónico" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
                <input name="embajador" placeholder="Código embajador (opcional)" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
              </div>
              <div className="space-y-4 md:border-l md:border-white/15 md:pl-8">
                <p className="f-serif text-2xl text-[#F2ECE4]">{ficha.titulo}</p>
                <label className="flex gap-2 cursor-pointer"><input type="checkbox" checked={anticipada} onChange={(e) => setAnticipada(e.target.checked)} /> Reserva anticipada (-10%)</label>
                <p className="text-[#F2ECE4]/70">Total estimado · {mxn(total)}</p>
                <p className="f-serif text-3xl text-[#E8D5C4]">Aparta hoy {mxn(anticipo)}</p>
                <label className="flex gap-2"><input type="checkbox" required /> Acepto Términos y condiciones (12% primera reservación / cambio único con 72 h o más), Privacidad y alcance no clínico.</label>
                <label className="flex gap-2"><input type="checkbox" required /> Acepto la autorización de derechos de propia imagen y voz (art. 87 LFDA), revocable y sin uso ni clonación con IA.</label>
                <BloquePagos metodo={pago} programa={ficha.titulo} fecha={fecha} personas={personas} anticipo={anticipo} />
                <button className="w-full bg-[#9C6B73] py-3 f-mono text-[10px] uppercase cursor-pointer">Confirmar reserva</button>
              </div>
            </form>
          )}
          {msg && <p className="f-mono text-xs text-[#E8D5C4]">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
