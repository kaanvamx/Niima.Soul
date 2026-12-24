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
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-16 sm:pb-24 px-6 text-center">
        <h1 className="niima-texto-anim f-serif text-5xl sm:text-7xl text-[#E8D5C4]">
          NIIMA.Soul
        </h1>
      </div>
    </section>
  );
}
