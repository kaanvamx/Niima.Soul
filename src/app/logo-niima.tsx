"use client";
const LETRAS = ["N", "I", "I", "M", "A"];
export function LogoNiima({ onClick, onHover }: { onClick?: () => void; onHover?: (activo: boolean) => void }) {
  return (
    <div className="flex justify-center">
      <button type="button" onClick={onClick} onMouseEnter={() => onHover?.(true)} onMouseLeave={() => onHover?.(false)}
        aria-label="NIIMA.soul — Qué es y esencia"
        className="flex items-baseline justify-center gap-[0.45vw] select-none px-2 md:px-4 cursor-pointer bg-transparent border-0">
        {LETRAS.map((ch, i) => (
          <span key={i} style={{ animationDelay: `${i * 95}ms` }}
            className="inline-block font-sans font-semibold text-[19vw] md:text-[16.5vw] leading-[0.8] tracking-[-0.04em] text-[#FFFFFF] scale-y-[1.12] origin-bottom transition-transform duration-500 ease-out hover:-translate-y-2 animate-[niimaIn_0.75s_cubic-bezier(0.22,1,0.36,1)_both]">
            {ch}
          </span>
        ))}
        <span style={{ animationDelay: "520ms" }}
          className="inline-block font-sans font-medium text-[6vw] md:text-[4.8vw] leading-none tracking-[-0.02em] text-[#FFFFFF]/90 lowercase animate-[niimaIn_0.75s_cubic-bezier(0.22,1,0.36,1)_both]">
          .soul
        </span>
      </button>
      <style>{`@keyframes niimaIn{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
