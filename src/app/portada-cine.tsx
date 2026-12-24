"use client";

export function PortadaCine() {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#2C3325]">
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/images/ruta/tu-imagen.jpg"
        className="niima-cine h-full w-full object-cover opacity-70"
      >
        <source src="/images/ruta/portada-niima.mp4" type="video/mp4" />
      </video>
      <div className="pointer-events-none absolute inset-0 bg-[#2C3325]/40" />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <svg viewBox="0 0 420 110" className="w-[260px] sm:w-[360px]" aria-label="NIIMA">
          <text
            x="50%"
            y="78"
            textAnchor="middle"
            className="niima-logo-trazo f-sans text-[82px] font-light tracking-[0.22em]"
            fill="#F2ECE4"
            stroke="#F2ECE4"
            strokeWidth="1.6"
          >
            NIIMA
          </text>
        </svg>
        <p className="niima-texto-anim f-serif text-2xl sm:text-4xl text-[#E8D5C4]">
          niima.soul
        </p>
      </div>
    </section>
  );
}
