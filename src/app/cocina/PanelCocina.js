"use client";
import { useState } from "react";
import { usePolling } from "@/components/usePolling";
import { cambiarEstadoPedido } from "@/components/api";
import Personalizacion from "@/components/Personalizacion";
import Encabezado from "@/components/Encabezado";
import { useAhora } from "@/components/useAhora";
import { minutosDesde, semaforo } from "@/lib/tiempo";

// Colores del semáforo de espera de cada comanda.
const COLOR_TIEMPO = {
  a_tiempo: { barra: "bg-pepinillo", texto: "text-pepinillo", etiqueta: "A tiempo" },
  demorado: { barra: "bg-mostaza", texto: "text-[#9a6b00]", etiqueta: "Demorado" },
  urgente: { barra: "bg-tomate", texto: "text-tomate", etiqueta: "Urgente" },
};

function Comanda({ pedido, ahora, onMover }) {
  const min = minutosDesde(pedido.createdAt, ahora);
  const color = COLOR_TIEMPO[semaforo(min)];
  const enPlancha = pedido.estado === "en_preparacion";
  const piezas = pedido.renglones.reduce((s, r) => s + r.cantidad, 0);

  return (
    <article className="relative">
      {/* pinza de la comanda */}
      <div className="absolute -top-2 left-1/2 z-10 h-4 w-16 -translate-x-1/2 rounded-sm bg-[#9c9187]" aria-hidden />
      <div className="recibo bg-recibo pb-6 text-tinta">
        <div className={`h-2 ${color.barra}`} />
        <div className="flex items-start justify-between gap-2 border-b-2 border-dashed border-tinta/25 px-4 pb-2 pt-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-tinta/50">Comanda</p>
            <strong className="font-display text-4xl leading-none">#{pedido.folio}</strong>
            {pedido.cliente && <p className="mt-1 text-sm font-semibold">{pedido.cliente}</p>}
          </div>
          <div className="text-right font-mono text-xs">
            <p className={`text-2xl font-bold leading-none ${color.texto}`}>{min === null ? "–" : `${min} min`}</p>
            <p className={`font-bold uppercase ${color.texto}`}>{color.etiqueta}</p>
            <p className="mt-1 text-tinta/50">
              {new Date(pedido.createdAt).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>
        <ul className="space-y-2 px-4 py-3 font-mono text-sm">
          {pedido.renglones.map((r, i) => (
            <li key={i}>
              <span className="mr-2 inline-block min-w-8 rounded bg-carbon px-1.5 text-center font-bold text-papel">{r.cantidad}</span>
              <strong className="uppercase">{r.nombre}</strong>
              <Personalizacion renglon={r} className="mt-0.5 pl-10 text-xs" />
            </li>
          ))}
        </ul>
        <p className="px-4 pb-3 text-xs text-tinta/50">{piezas} pieza{piezas === 1 ? "" : "s"}</p>
        <div className="px-4">
          {enPlancha ? (
            <button
              onClick={() => onMover(pedido._id, "listo")}
              className="w-full rounded border-2 border-tinta bg-pepinillo py-3 font-display text-lg uppercase text-white"
            >
              Pedido listo
            </button>
          ) : (
            <button
              onClick={() => onMover(pedido._id, "en_preparacion")}
              className="w-full rounded border-2 border-tinta bg-mostaza py-3 font-display text-lg uppercase text-tinta"
            >
              Enviar al parrillero
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function Riel({ titulo, subtitulo, pedidos, ahora, onMover, acento }) {
  return (
    <section className="min-w-0">
      <div className="mb-6 flex items-end justify-between border-b-4 border-papel/15 pb-2">
        <div>
          <h2 className={`font-display text-2xl uppercase ${acento}`}>{titulo}</h2>
          <p className="text-xs text-papel/50">{subtitulo}</p>
        </div>
        <span className="font-display text-4xl text-papel/80">{pedidos.length}</span>
      </div>
      {pedidos.length === 0 ? (
        <p className="rounded-md border-2 border-dashed border-papel/20 p-6 text-center text-sm text-papel/40">Nada por aquí</p>
      ) : (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 2xl:grid-cols-3">
          {pedidos.map((p) => (
            <Comanda key={p._id} pedido={p} ahora={ahora} onMover={onMover} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function PanelCocina({ usuario }) {
  const { datos: pedidos, error, recargar } = usePolling("/api/pedidos?estado=pendiente,en_preparacion");
  const [mensaje, setMensaje] = useState("");
  const ahora = useAhora(15000);

  async function mover(id, estado) {
    setMensaje("");
    try {
      await cambiarEstadoPedido(id, estado);
      recargar();
    } catch (err) {
      setMensaje(err.message);
    }
  }

  const lista = pedidos || [];
  const nuevas = lista.filter((p) => p.estado === "pendiente");
  const enPlancha = lista.filter((p) => p.estado === "en_preparacion");
  const urgentes = lista.filter((p) => semaforo(minutosDesde(p.createdAt, ahora)) === "urgente").length;

  return (
    <div className="min-h-screen bg-carbon text-papel">
      <Encabezado etiqueta="Cocina" titulo="Órdenes por preparar" usuario={usuario}>
        <span className="rounded bg-papel/10 px-3 py-1 font-mono">
          {lista.length} en cola{urgentes > 0 && <b className="ml-2 text-tomate">· {urgentes} urgente{urgentes === 1 ? "" : "s"}</b>}
        </span>
        {ahora > 0 && (
          <span className="font-mono text-lg font-bold text-mostaza">
            {new Date(ahora).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </Encabezado>

      <main className="p-4 md:p-8">
        {(error || mensaje) && (
          <p role="alert" className="mb-4 rounded border-2 border-tomate bg-tomate/15 px-3 py-2 text-sm font-semibold text-[#ffb4a6]">
            {error || mensaje}
          </p>
        )}
        {pedidos?.length === 0 ? (
          <div className="mx-auto mt-16 max-w-md text-center">
            <p className="font-display text-3xl uppercase text-mostaza">No hay órdenes pendientes</p>
            <p className="mt-2 text-papel/50">La plancha está libre. Las nuevas comandas aparecen aquí solas.</p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-2">
            <Riel titulo="Nuevas" subtitulo="Por empezar" pedidos={nuevas} ahora={ahora} onMover={mover} acento="text-mostaza" />
            <Riel titulo="En la plancha" subtitulo="Con el parrillero" pedidos={enPlancha} ahora={ahora} onMover={mover} acento="text-[#ff8a70]" />
          </div>
        )}
      </main>
    </div>
  );
}
