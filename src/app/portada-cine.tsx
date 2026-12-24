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
        className="niima-cine h-full w-full object-cover opacity-65"
      >
        <source src="/images/ruta/portada-niima.mp4" type="video/mp4" />
      </video>
      <div className="pointer-events-none absolute inset-0 bg-[#2C3325]/45" />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <svg viewBox="0 0 120 120" className="h-20 w-20" aria-hidden="true">
          <path
            d="M60 14 C32 34, 24 68, 60 106 C96 68, 88 34, 60 14 Z M60 28 L60 98"
            fill="#F2ECE4"
            stroke="#F2ECE4"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="niima-logo-trazo"
          />
        </svg>
        <h1 className="niima-texto-anim f-serif text-3xl sm:text-5xl text-[#E8D5C4]">
          NIIMA. Soul
        </h1>
      </div>
    </section>
  );
}
