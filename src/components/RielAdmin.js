"use client";
import Link from "next/link";
import HamburguesaDibujo from "./HamburguesaDibujo";
import { useCerrarSesion } from "./useCerrarSesion";

const ITEMS = [
  { id: "nuevo", texto: "Nuevo pedido", icono: "＋", href: "/admin" },
  { id: "curso", texto: "En curso", icono: "◷", href: "/admin?vista=curso" },
  { id: "ventas", texto: "Reporte de ventas", icono: "▥", href: "/admin/reportes" },
];

/**
 * Barra de navegación del administrador: a la izquierda en computadora y abajo en celular.
 * Si recibe onVista, "Nuevo pedido" y "En curso" cambian de vista sin recargar.
 */
export default function RielAdmin({ activo, onVista, listos = 0, usuario }) {
  const salir = useCerrarSesion();
  const clase = (on) =>
    `flex min-w-16 flex-col items-center gap-1 rounded-md px-2 py-2 text-center text-[10px] font-bold uppercase leading-tight tracking-wide transition ${
      on ? "bg-mostaza text-tinta" : "text-papel/70 hover:bg-white/10 hover:text-papel"
    }`;

  return (
    <nav
      aria-label="Menú del administrador"
      className="fixed inset-x-0 bottom-0 z-20 flex justify-around gap-1 border-t-4 border-mostaza bg-carbon px-2 py-2 md:inset-y-0 md:left-0 md:right-auto md:w-24 md:flex-col md:justify-start md:gap-2 md:border-r-4 md:border-t-0 md:py-5 print:hidden"
    >
      <Link href="/admin" className="mb-4 hidden flex-col items-center gap-2 md:flex" aria-label="Inicio">
        <HamburguesaDibujo className="h-11 w-14" />
        <span className="font-display text-[9px] uppercase tracking-widest text-mostaza">Caja</span>
      </Link>
      {ITEMS.map((it) => {
        const on = activo === it.id;
        const contenido = (
          <>
            <span className="relative text-2xl leading-none">
              {it.icono}
              {it.id === "curso" && listos > 0 && (
                <span className="absolute -right-3 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-tomate px-1 text-[10px] text-white ring-2 ring-carbon">
                  {listos}
                </span>
              )}
            </span>
            {it.texto}
          </>
        );
        if (onVista && it.id !== "ventas") {
          return (
            <button key={it.id} type="button" onClick={() => onVista(it.id)} className={clase(on)} aria-current={on ? "page" : undefined}>
              {contenido}
            </button>
          );
        }
        return (
          <Link key={it.id} href={it.href} className={clase(on)} aria-current={on ? "page" : undefined}>
            {contenido}
          </Link>
        );
      })}
      <div className="flex flex-col items-center gap-1 md:mt-auto">
        <span className="hidden max-w-20 truncate text-[10px] text-papel/50 md:block">{usuario}</span>
        <button type="button" onClick={salir} className={clase(false)}>
          <span className="text-2xl leading-none">⏻</span>
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}
