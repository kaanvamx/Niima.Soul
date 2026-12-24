"use client";
import { PortadaCine } from "./portada-cine";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ESCENAS } from "./clima";
import { PanelNiima } from "./panel";
import { LogoNiima } from "./logo-niima";

type Tab = string;

export default function HomePage() {
  const [cur, setCur] = useState({ x: 0, y: 0, txt: "" });
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { const q = new URLSearchParams(window.location.search).get("abrir"); if (q) setModal({ tab: q, id: q }); }, []);
  const [navOp, setNavOp] = useState(1);
  const [fin, setFin] = useState(false);
  useEffect(() => { const onS = () => setNavOp(Math.max(0, 1 - window.scrollY / 380)); setFin(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 90); window.addEventListener("scroll", onS, { passive: true }); return () => window.removeEventListener("scroll", onS); }, []);
  const [modal, setModal] = useState<{ tab: Tab; id: string } | null>(null);
  return (<><div aria-hidden="true" className="niima-hojas" /><PortadaCine />
    <main onMouseMove={(e) => { setCur((c) => ({ ...c, x: e.clientX, y: e.clientY })); if (e.clientY > window.innerHeight - 64) setFin(true); else if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 90) setFin(false); }} className="bg-[#2C3325] text-[#F2ECE4] overflow-x-hidden">
      {cur.txt && (
        <div style={{ transform: `translate(${cur.x + 16}px, ${cur.y + 16}px)` }}
          className="hidden md:block fixed top-0 left-0 z-50 pointer-events-none bg-[#F2ECE4] text-[#0F1315] f-mono text-[10px] uppercase px-3 py-1">
          {cur.txt}
        </div>
      )}
      <section className="relative h-screen w-full overflow-hidden bg-[#486B78]">
        <img src={ESCENAS[5].img} alt="NIIMA" className="h-full w-full object-cover object-center opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1315]/55 via-transparent to-[#0F1315]/30" />
                <nav style={{ opacity: navOp, pointerEvents: navOp < 0.08 ? "none" : "auto" }} className="fixed top-0 inset-x-0 z-30 transition-opacity duration-200 grid grid-cols-3 items-center px-6 md:px-10 py-6 f-mono text-[10px] uppercase">
          <div className="relative justify-self-start" onMouseEnter={() => setMenuOpen(true)} onMouseLeave={() => setMenuOpen(false)}>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} className="cursor-pointer py-1 hover:opacity-75">Menú {menuOpen ? "−" : "+"}</button>
            {menuOpen && (
              <div className="glass absolute left-0 top-full w-48 rounded-lg p-2 flex flex-col gap-1 text-left">
                <button type="button" onClick={() => { setModal({ tab: "catalogo", id: "sentidos" }); setMenuOpen(false); }} className="px-3 py-2 text-left hover:bg-white/10 rounded cursor-pointer">Camino interior</button>
                <button type="button" onClick={() => { setModal({ tab: "capacitacion", id: "cap-liderazgo" }); setMenuOpen(false); }} className="px-3 py-2 text-left hover:bg-white/10 rounded cursor-pointer">Formación</button>
                <button type="button" onClick={() => { setModal({ tab: "comunidad", id: "sentidos" }); setMenuOpen(false); }} className="px-3 py-2 text-left hover:bg-white/10 rounded cursor-pointer">Alianzas</button>
              <a href="/contacto" className="normal-case px-3 py-2 hover:bg-white/10 rounded block">Contacto</a>
                <button type="button" onClick={() => { setModal({ tab: "legal", id: "sentidos" }); setMenuOpen(false); }} className="px-3 py-2 text-left hover:bg-white/10 rounded cursor-pointer">Legal</button>
              </div>
            )}
          </div>
          <button type="button" onClick={() => { setModal(null); setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Volver al inicio" className="justify-self-center cursor-pointer"><img src="/images/niima-logo-claro.png" alt="NIIMA" className="w-24 h-auto" /></button>
          <button type="button" onClick={() => setModal({ tab: "reserva", id: "sentidos" })} className="justify-self-end bg-[#9C6B73] px-3.5 py-1.5 cursor-pointer">Reservar</button>
        </nav>
        <div className="absolute bottom-3 inset-x-0 z-10"><LogoNiima onClick={() => setModal({ tab: "catalogo", id: "sentidos" })} onHover={(a) => setCur((c) => ({ ...c, txt: a ? "Conocer la esencia" : "" }))} /></div>
      </section>
      <section className="px-4 md:px-6 pt-16 pb-10">
        <p className="f-mono text-[10px] uppercase text-[#F2ECE4]/60 mb-5">Elige tu pausa · Explora y aparta</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
          {([
            ["retiros", "Retiros", 0],
            ["experiencias", "Experiencias", 1],
            ["talleres", "Cursos y talleres", 3],
            ["residencias", "Estancias", 2],
            ["capacitacion", "Capacitación y consultoría", 4],
            ["comunidad", "Eventos y alianzas", 5],
          ] as const).map(([secKey, label, idx]) => (
            <button key={secKey} type="button" onClick={() => setModal({ tab: secKey, id: secKey })}
              onMouseEnter={() => setCur((c) => ({ ...c, txt: `Explorar ${label}` }))}
              onMouseLeave={() => setCur((c) => ({ ...c, txt: "" }))}
              className="hana-card relative aspect-[16/10] overflow-hidden bg-[#1A2124] block text-left cursor-pointer border-0 p-0">
              <img src={ESCENAS[idx].img} alt={label} className="hana-img" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <span className="absolute bottom-5 left-5 f-serif text-2xl md:text-3xl text-[#F2ECE4]">{label}</span>
            </button>
          ))}
        </div>
      </section>
      <footer onMouseLeave={() => { if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 90) setFin(false); }} style={{ opacity: fin ? 1 : 0, pointerEvents: fin ? "auto" : "none" }} className="fixed bottom-0 inset-x-0 z-20 bg-[#2C3325]/90 backdrop-blur-md transition-opacity duration-500 px-6 md:px-10 py-8 border-t border-white/10 flex flex-wrap justify-between gap-4 f-mono text-[10px] uppercase text-[#F2ECE4]/65">
        <span>Tlaxiaco, Oaxaca · +52 953 128 5659</span>
        <div className="flex gap-5">
          <button onClick={() => setModal({ tab: "comunidad", id: "sentidos" })} className="cursor-pointer hover:text-[#F2ECE4]">Alianzas</button>
          <button onClick={() => setModal({ tab: "legal", id: "sentidos" })} className="cursor-pointer hover:text-[#F2ECE4]">Legal</button>
        </div>
      </footer>
      {modal && <PanelNiima tabInicial={modal.tab} progInicial={modal.id} fechaInicial="" personasInicial={2} onCerrar={() => setModal(null)} />}
    </main>
  );</>);}
