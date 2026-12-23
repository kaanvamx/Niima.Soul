"use client";
import { useState, FormEvent } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { DATOS_PAGO, waUrl, notificarCorreo } from "../pagos";

export default function ContactoPage() {
  const [msg, setMsg] = useState("");
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const nombre = String(d.get("nombre") || "").trim();
    const correo = String(d.get("correo") || "").trim();
    const whatsapp = String(d.get("whatsapp") || "").trim();
    const mensaje = String(d.get("mensaje") || "").trim();
    const { error } = await supabase.from("niima_comunidad").insert([{
      tipo_solicitud: "contacto", nombre_contacto: nombre, correo, whatsapp,
      perfil_o_propuesta: mensaje, acepta_privacidad_cookies: true,
    }]);
    await notificarCorreo("Nuevo contacto NIIMA.soul — " + nombre, { nombre, correo, whatsapp, mensaje });
    setMsg(error ? error.message : "Mensaje enviado. Te responderemos pronto por correo o WhatsApp.");
    if (!error) form.reset();
  };
  return (
    <main className="min-h-screen bg-[#0F1315] text-[#F2ECE4] px-6 md:px-12 py-10">
      <div className="max-w-5xl mx-auto space-y-14">
        <header className="flex items-center justify-between">
          <Link href="/" className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]/80 hover:text-[#F2ECE4]">Inicio</Link>
          <Link href="/" aria-label="NIIMA.soul"><img src="/images/niima-logo-claro.png" alt="NIIMA" className="w-24 h-auto" /></Link>
          <span className="w-12" />
        </header>
        <section className="grid md:grid-cols-[0.9fr_1.1fr] gap-12 items-start">
          <div className="space-y-6">
            <p className="f-mono text-[10px] uppercase tracking-[0.14em] text-[#E8D5C4]">Contacto</p>
            <h1 className="f-serif text-4xl md:text-5xl leading-[1.05]">Conversemos con calma</h1>
            <div className="space-y-3 text-xs text-[#F2ECE4]/80 leading-relaxed pt-2">
              <p>Agua de sol s/n, 2da Manzana, Barrio San Diego, Heroica Ciudad de Tlaxiaco, Oaxaca, C.P. 69800.</p>
              <p>Correo: <a href={`mailto:${DATOS_PAGO.correo}`} className="text-[#E8D5C4] hover:text-[#F2ECE4]">{DATOS_PAGO.correo}</a></p>
              <p>WhatsApp: <a href={waUrl("Hola, escribo desde la página de contacto de NIIMA.soul.")} target="_blank" rel="noopener noreferrer" className="text-[#E8D5C4] hover:text-[#F2ECE4]">+52 953 128 5659</a></p>
            </div>
          </div>
          <form onSubmit={enviar} className="space-y-5 text-xs">
            <input name="nombre" required placeholder="Nombre completo" className="w-full bg-transparent border-b border-white/25 py-2.5 outline-none" />
            <input name="correo" type="email" required placeholder="Correo electrónico" className="w-full bg-transparent border-b border-white/25 py-2.5 outline-none" />
            <input name="whatsapp" required placeholder="WhatsApp" className="w-full bg-transparent border-b border-white/25 py-2.5 outline-none" />
            <textarea name="mensaje" required rows={4} placeholder="¿Sobre qué experiencia, estancia o alianza te gustaría conversar?" className="w-full bg-transparent border-b border-white/25 py-2.5 outline-none" />
            <label className="flex gap-2 text-[#F2ECE4]/80"><input type="checkbox" required /> Acepto Privacidad y Cookies.</label>
            <button className="bg-[#9C6B73] px-8 py-3 f-mono text-[10px] uppercase tracking-[0.12em] cursor-pointer">Enviar mensaje</button>
            {msg && <p className="f-mono text-[#E8D5C4]">{msg}</p>}
          </form>
        </section>
      </div>
    </main>
  );
}
