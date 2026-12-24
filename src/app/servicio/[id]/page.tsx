"use client";
import { use, useState, useEffect, useRef, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FICHAS } from "../../acervo";
import { ESCENAS } from "../../clima";
import { BloquePagos, notificarCorreo, waUrl } from "../../pagos";
import { supabase } from "../../../lib/supabase";

const CAT_LABEL: Record<string, string> = {
  retiros: "Retiros", experiencias: "Experiencias", talleres: "Cursos y talleres",
  residencias: "Estancias", capacitacion: "Capacitación y consultoría",
};
type Vista = "recorrido" | "incluye" | "equipaje" | "preguntas" | "reservar";
const VISTAS: [Vista, string][] = [
  ["recorrido", "Recorrido"], ["incluye", "Acompañamiento"],
  ["equipaje", "Equipaje"], ["preguntas", "Preguntas"], ["reservar", "Reservar"],
];

export default function ServicioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const xIni = useRef<number | null>(null);
  const f = FICHAS.find((x) => x.id === id) || FICHAS[0];
  const img = (ESCENAS.find((e) => e.id === f.id) || ESCENAS[0]).img;
  const [vista, setVista] = useState<Vista>("recorrido");
  const [navOp, setNavOp] = useState(0.72);
  const [personas, setPersonas] = useState(1);
  const [fecha, setFecha] = useState("");
  const [pago, setPago] = useState("Transferencia");
  const [anticipada, setAnticipada] = useState(false);
  const [msg, setMsg] = useState("");
  const total = Math.round(f.precio * personas * (anticipada ? 0.9 : 1));
  const anticipo = Math.round(total * 0.12);
  useEffect(() => {
    const onS = () => setNavOp(Math.max(0.28, 0.72 - window.scrollY / 420));
    window.addEventListener("scroll", onS, { passive: true });
    return () => window.removeEventListener("scroll", onS);
  }, []);
  const volver = () => router.push(`/?abrir=${f.grupo}`);
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const { error } = await supabase.from("niima_reservas").insert([{
      folio: f.folio, programa: f.titulo, temporada: f.fechas, modalidad: pago,
      fecha_tentativa: fecha || null, participantes: personas, total_mxn: total,
      reserva_anticipada: anticipada, nombre_contacto: String(d.get("nombre") || "").trim(),
      correo: String(d.get("correo") || "").trim(), whatsapp: String(d.get("whatsapp") || "").trim(),
      acepta_terminos_reservas: true, acepta_privacidad_cookies: true, consiente_aviso_salud: true,
    }]);
    if (!error) { const nota = await notificarCorreo("Nueva reserva NIIMA.soul — " + f.titulo, { nombre: String(d.get("nombre") || ""), correo: String(d.get("correo") || ""), whatsapp: String(d.get("whatsapp") || ""), programa: f.titulo, fecha: String(d.get("fecha") || "Por definir"), participantes: personas, modalidad: pago, anticipo_12_mxn: "$" + anticipo.toLocaleString("es-MX") + " MXN" }, d.get("comprobante") as File | null); window.open(waUrl(`Nueva reserva ${nota.folioNota}: ${f.titulo} (${pago}), ${personas} persona(s). Primera reservación 12%: $${anticipo.toLocaleString("es-MX")} MXN. Nombre: ${String(d.get("nombre") || "")}`), "_blank", "noopener,noreferrer"); }
    setMsg(error ? error.message : `Registro guardado (${pago}). Primera reservación 12%: $${anticipo.toLocaleString("es-MX")} MXN.`);
  };
  return (
    <main className="min-h-screen bg-[#0F1315] text-[#F2ECE4]">
      <nav style={{ opacity: navOp }} onMouseEnter={() => setNavOp(1)} onMouseLeave={() => setNavOp(0.55)}
        className="fixed top-0 inset-x-0 z-30 transition-opacity duration-300 grid grid-cols-3 items-center px-6 md:px-10 py-5 bg-gradient-to-b from-[#0F1315]/85 to-transparent f-mono text-[10px] uppercase">
        <span />
        <Link href="/" aria-label="Volver al inicio" className="justify-self-center">
          <img src="/images/niima-logo-claro.png" alt="NIIMA" className="w-24 h-auto" />
        </Link>
        <button type="button" onClick={() => setVista("reservar")} className="justify-self-end bg-[#9C6B73] px-3.5 py-1.5 cursor-pointer">Reservar</button>
      </nav>
      <div
        onTouchStart={(e) => { xIni.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (xIni.current !== null && e.changedTouches[0].clientX - xIni.current > 50) volver(); xIni.current = null; }}
        onPointerDown={(e) => { xIni.current = e.clientX; }}
        onPointerUp={(e) => { if (xIni.current !== null && e.clientX - xIni.current > 60) volver(); xIni.current = null; }}
        className="relative px-6 pt-20 pb-2 md:p-0 md:fixed md:left-9 md:top-1/2 md:-translate-y-1/2 z-20 select-none"
      >
        <Link href={`/?abrir=${f.grupo}`}
          className="block f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]/75 hover:text-[#F2ECE4] transition-colors">
          Volver a {CAT_LABEL[f.grupo] || "servicios"}
        </Link>
      </div>
      <section className="relative min-h-[46vh] md:min-h-[54vh] pt-8 md:pt-28 w-full overflow-hidden flex items-end">
        <img src={img} alt={f.titulo} className="absolute inset-0 h-full w-full object-cover scale-105 animate-[fZoom_1.4s_ease-out_both]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1315] via-[#0F1315]/35 to-[#0F1315]/45" />
        <div className="relative z-10 max-w-4xl w-full mx-auto px-6 md:pl-44 md:pr-10 pb-10">
          <p className="f-mono text-[10px] uppercase tracking-[0.12em] text-[#E8D5C4]/85 mb-3">{f.fechas} · {f.duracion} · {f.cupo}</p>
          <h1 className="f-serif text-4xl md:text-5xl leading-[1.04]">{f.titulo}</h1>
        </div>
      </section>
            <section className="max-w-6xl mx-auto px-6 md:pl-44 md:pr-12 py-14 space-y-12">
        <div className="flex flex-wrap items-baseline justify-between gap-6 border-b border-white/10 pb-5">
          <div className="flex flex-wrap items-baseline gap-x-7 gap-y-2">
            {VISTAS.map(([k, label]) => (
              <button key={k} type="button" onClick={() => setVista(k)}
                className={`f-serif text-xl md:text-2xl whitespace-nowrap transition-colors cursor-pointer bg-transparent border-0 p-0 ${vista === k ? "text-[#F2ECE4]" : "text-[#F2ECE4]/40 hover:text-[#E8D5C4]"}`}>
                {label}
              </button>
            ))}
          </div>
          <span className="f-mono text-[11px] uppercase tracking-[0.12em] text-[#E8D5C4]">
            ${f.precio.toLocaleString("es-MX")} MXN · {f.usd}
          </span>
        </div>
        <div key={vista} className="grid lg:grid-cols-[1.25fr_0.75fr] gap-12 lg:gap-16 items-start animate-[fUp_0.45s_ease-out_both]">
          <div className="space-y-8">
            {vista === "recorrido" && (
              <>
                <div className="space-y-3">
                  <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]/80">{f.sub}</p>
                  <p className="f-serif text-2xl md:text-3xl text-[#F2ECE4] leading-[1.3]">{f.descripcion}</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-x-10 gap-y-5 border-t border-white/10 pt-7">
                  {f.actividades.map((a) => (
                    <p key={a} className="text-sm text-[#F2ECE4]/85 leading-relaxed border-b border-white/10 pb-3">{a}</p>
                  ))}
                </div>
              </>
            )}
            {vista === "incluye" && (
              <div className="grid sm:grid-cols-2 gap-12 text-sm leading-relaxed">
                <div className="space-y-3">
                  <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]">Qué incluye</p>
                  {f.incluye.map((x) => <p key={x} className="text-[#F2ECE4]/90 border-b border-white/10 pb-2.5">{x}</p>)}
                </div>
                <div className="space-y-3">
                  <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#F2ECE4]/55">No incluye</p>
                  {f.noIncluye.map((x) => <p key={x} className="text-[#F2ECE4]/65 border-b border-white/10 pb-2.5">{x}</p>)}
                </div>
              </div>
            )}
            {vista === "equipaje" && (
              <div className="space-y-5">
                <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]">Qué llevar para tu estancia o sesión</p>
                <div className="grid sm:grid-cols-2 gap-x-10 gap-y-3 text-sm leading-relaxed">
                  {f.llevar.map((item) => <p key={item} className="text-[#F2ECE4]/90 border-b border-white/10 pb-2.5">{item}</p>)}
                </div>
              </div>
            )}
            {vista === "preguntas" && (
              <div className="space-y-8">
                {f.faqs.map(([q, r]) => (
                  <div key={q} className="space-y-2 border-b border-white/10 pb-6">
                    <p className="f-serif text-2xl text-[#E8D5C4]">{q}</p>
                    <p className="text-sm text-[#F2ECE4]/85 leading-relaxed">{r}</p>
                  </div>
                ))}
                <p className="text-xs text-[#F2ECE4]/60 leading-relaxed">{f.clausula}</p>
              </div>
            )}
            {vista === "reservar" && (
              <form onSubmit={enviar} className="space-y-5 max-w-lg text-xs">
                <div className="grid grid-cols-2 gap-6">
                  <label className="space-y-1 block"><span className="f-mono text-[10px] uppercase text-[#F2ECE4]/60">Fecha tentativa</span><input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full bg-transparent border-b border-white/25 py-2 outline-none" /></label>
                  <label className="space-y-1 block"><span className="f-mono text-[10px] uppercase text-[#F2ECE4]/60">Participantes</span><input type="number" min={1} max={25} value={personas} onChange={(e) => setPersonas(Math.max(1, Number(e.target.value) || 1))} className="w-full bg-transparent border-b border-white/25 py-2 outline-none" /></label>
                </div>
                <select value={pago} onChange={(e) => setPago(e.target.value)} className="w-full bg-[#1C2A30] py-2.5 px-2 outline-none">
                  <option value="Transferencia">Transferencia</option><option value="Enlace de pago">Enlace de pago</option>
                </select>
                <label className="flex gap-2 text-[#F2ECE4]/85"><input type="checkbox" checked={anticipada} onChange={(e) => setAnticipada(e.target.checked)} /> Reserva anticipada (-10%)</label>
                <p className="f-mono text-[#E8D5C4]">Total: ${total.toLocaleString("es-MX")} MXN · Primera reservación 12%: ${anticipo.toLocaleString("es-MX")} MXN</p>
                <input name="nombre" required placeholder="Nombre completo" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
                <input name="correo" type="email" required placeholder="Correo electrónico" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
                <input name="whatsapp" required placeholder="WhatsApp" className="w-full bg-transparent border-b border-white/25 py-2 outline-none" />
                <label className="flex gap-2 text-[#F2ECE4]/80"><input type="checkbox" required /> Acepto Términos y condiciones (12% primera reservación / cambio único con 72 h o más), Privacidad y alcance no clínico.</label>
                <label className="flex gap-2 text-[#F2ECE4]/80"><input type="checkbox" required /> Acepto la autorización de derechos de propia imagen y voz (art. 87 LFDA), revocable y sin uso ni clonación con IA.</label>
                <BloquePagos metodo={pago} programa={f.titulo} fecha={fecha} personas={personas} anticipo={anticipo} />
                <button className="bg-[#9C6B73] px-8 py-3 f-mono text-[10px] uppercase tracking-[0.12em] cursor-pointer">Confirmar reserva</button>
                {msg && <p className="f-mono text-[#E8D5C4]">{msg}</p>}
              </form>
            )}
          </div>
          <aside className="lg:border-l lg:border-white/10 lg:pl-10 space-y-6 text-xs leading-relaxed">
            <div className="space-y-1 border-b border-white/10 pb-4">
              <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]">Temporada</p>
              <p className="text-sm text-[#F2ECE4]/90">{f.fechas}</p>
            </div>
            <div className="space-y-1 border-b border-white/10 pb-4">
              <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]">Duración y cupo</p>
              <p className="text-sm text-[#F2ECE4]/90">{f.duracion} · {f.cupo}</p>
            </div>
            <div className="space-y-1 border-b border-white/10 pb-4">
              <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]">Inversión</p>
              <p className="f-serif text-2xl text-[#F2ECE4]">${f.precio.toLocaleString("es-MX")} MXN</p>
              <p className="text-[#F2ECE4]/65">{f.usd} · Primera reservación 12%: ${anticipo.toLocaleString("es-MX")} MXN</p>
            </div>
            <p className="text-[#F2ECE4]/65">{f.clausula}</p>
            {vista !== "reservar" && (
              <button type="button" onClick={() => setVista("reservar")} className="w-full bg-[#9C6B73] py-3 f-mono text-[10px] uppercase tracking-[0.12em] cursor-pointer">Apartar con 12%</button>
            )}
          </aside>
        </div>
      </section>
      <style>{`@keyframes fZoom{from{transform:scale(1.12)}to{transform:scale(1.05)}}@keyframes fUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
    </main>
  );
}
