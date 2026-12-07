/** Hamburguesa dibujada solo con CSS (sin imágenes). El tamaño lo da className (alto y ancho). */
export default function HamburguesaDibujo({ className = "" }) {
  return (
    <div aria-hidden="true" className={`flex flex-col items-center justify-end gap-[3%] ${className}`}>
      <div className="relative h-[32%] w-full rounded-t-[999px] border-2 border-tinta bg-[#e9a53f]">
        <span className="absolute left-[25%] top-[35%] h-[12%] w-[6%] rotate-12 rounded-full bg-recibo" />
        <span className="absolute left-[48%] top-[22%] h-[12%] w-[6%] -rotate-12 rounded-full bg-recibo" />
        <span className="absolute left-[68%] top-[40%] h-[12%] w-[6%] rotate-45 rounded-full bg-recibo" />
      </div>
      <div className="h-[8%] w-[106%] rounded-full border-2 border-tinta bg-[#6cb33f]" />
      <div className="h-[9%] w-[100%] border-2 border-tinta bg-mostaza [clip-path:polygon(0_0,100%_0,100%_100%,80%_100%,74%_160%,68%_100%,30%_100%,24%_150%,18%_100%,0_100%)]" />
      <div className="h-[20%] w-[102%] rounded-xl border-2 border-tinta bg-[#5b3726]" />
      <div className="h-[16%] w-full rounded-b-2xl border-2 border-tinta bg-[#e9a53f]" />
    </div>
  );
}
