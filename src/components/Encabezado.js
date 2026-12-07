"use client";
import HamburguesaDibujo from "./HamburguesaDibujo";
import { useCerrarSesion } from "./useCerrarSesion";

/** Barra superior oscura (pantalla de cocina). */
export default function Encabezado({ etiqueta, titulo, usuario, children }) {
  const salir = useCerrarSesion();
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-mostaza bg-carbon px-4 py-3 text-papel md:px-8">
      <div className="flex items-center gap-3">
        <HamburguesaDibujo className="h-9 w-11" />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-mostaza">{etiqueta}</p>
          <h1 className="font-display text-xl uppercase leading-none md:text-2xl">{titulo}</h1>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {children}
        <span className="text-papel/60">{usuario}</span>
        <button onClick={salir} className="rounded border-2 border-papel/30 px-3 py-1 font-bold hover:border-mostaza hover:text-mostaza">
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
