"use client";
import { useEffect, useRef } from "react";

export type Clima = "sol" | "lluvia" | "noche";
export const ESCENAS = [
  { id: "sentidos", tag: "RETIRO · NOV–DIC", titulo: "Sentidos", sub: "Cinco sentidos, silencio y mesa lenta en la Mixteca de Oaxaca.", img: "/images/lam-01a-bosque-niebla.webp", dur: "3d · 2n", precio: 6800, folio: "02-calendario", ciclo: "seco-niebla-nov-abr" },
  { id: "estancia", tag: "ESTANCIA · TODO EL AÑO", titulo: "Descanso en niebla", sub: "Cuarto silencioso, caminata suave y escritura sin prisa.", img: "/images/lam-02a-cuarto-descanso.webp", dur: "3d · 2n", precio: 7900, folio: "03-estancias", ciclo: "todo-el-anio" },
  { id: "sendero", tag: "EXPERIENCIA · ENE–DIC", titulo: "Escucha del alma", sub: "Respiración, silencio guiado y vereda matinal entre encinos.", img: "/images/lam-02b-sendero-silencio.webp", dur: "2 días", precio: 4500, folio: "02-calendario", ciclo: "todo-el-anio" },
  { id: "oficios", tag: "TALLER · ENE–DIC", titulo: "Tintes y fuego lento", sub: "Pigmentos minerales, hongos silvestres y cocina tradicional Mixteca.", img: "/images/lam-03a-pigmentos-papel.webp", dur: "2 días", precio: 3500, folio: "04-oficios", ciclo: "todo-el-anio" },
  { id: "cocina", tag: "TALLER · JUL–OCT", titulo: "Cocina de lluvia", sub: "Hongos silvestres, quelites e ingredientes de temporada al comal.", img: "/images/lam-03b-cocina-lenta.webp", dur: "2 días", precio: 4500, folio: "04-oficios", ciclo: "lluvias-jun-oct" },
  { id: "casa", tag: "ANFITRIONES · ÑUU SAVI", titulo: "Itahi y Sil", sub: "Diálogo biocultural, desarrollo humano y hospitalidad comunitaria.", img: "/images/lam-01b-retrato-casa.webp", dur: "1n / 2d", precio: 3800, folio: "02-calendario", ciclo: "seco-niebla-nov-abr" },
];
export function LluviaCanvas({ activo }: { activo: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!activo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const size = () => { cv.width = window.innerWidth; cv.height = window.innerHeight; };
    size();
    window.addEventListener("resize", size);
    const hilos = Array.from({ length: 95 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, l: 14 + Math.random() * 18, v: 9 + Math.random() * 7 }));
    const gotas = Array.from({ length: 22 }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: 2 + Math.random() * 3.5, v: 0.4 + Math.random() * 0.9 }));
    const tick = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = "rgba(246,241,233,0.28)";
      ctx.lineWidth = 1;
      for (const h of hilos) {
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x - 2, h.y + h.l); ctx.stroke();
        h.y += h.v; h.x -= 0.7;
        if (h.y > cv.height) { h.y = -20; h.x = Math.random() * cv.width; }
      }
      for (const g of gotas) {
        ctx.beginPath(); ctx.fillStyle = "rgba(246,241,233,0.22)"; ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.strokeStyle = "rgba(246,241,233,0.14)"; ctx.moveTo(g.x, g.y); ctx.lineTo(g.x, g.y - 26); ctx.stroke();
        g.y += g.v;
        if (g.y > cv.height + 30) { g.y = -10; g.x = Math.random() * cv.width; }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [activo]);
  return activo ? <canvas ref={ref} className="fixed inset-0 z-10 pointer-events-none" /> : null;
}