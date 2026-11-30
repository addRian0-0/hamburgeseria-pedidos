"use client";
import { useState } from "react";
import { usePolling } from "@/components/usePolling";
import { cambiarEstadoPedido } from "@/components/api";
import Personalizacion from "@/components/Personalizacion";

export default function PanelCocina() {
  const { datos: pedidos, error, recargar } = usePolling("/api/pedidos?estado=pendiente,en_preparacion");
  const [mensaje, setMensaje] = useState("");

  async function mover(id, estado) {
    setMensaje("");
    try {
      await cambiarEstadoPedido(id, estado);
      recargar();
    } catch (err) {
      setMensaje(err.message);
    }
  }

  return (
    <main className="p-4">
      <h2 className="mb-3 text-xl font-bold">Órdenes por preparar</h2>
      {(error || mensaje) && <p role="alert" className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error || mensaje}</p>}
      {pedidos?.length === 0 && <p className="text-stone-500">No hay órdenes pendientes 🎉</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {pedidos?.map((p) => (
          <article key={p._id} className={`rounded-lg bg-white p-4 shadow ${p.estado === "en_preparacion" ? "ring-2 ring-amber-500" : ""}`}>
            <div className="flex justify-between">
              <strong className="text-lg">#{p.folio}</strong>
              <span className="text-sm text-stone-500">
                {new Date(p.createdAt).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            {p.cliente && <div className="text-sm text-stone-600">{p.cliente}</div>}
            <ul className="my-2 space-y-1">
              {p.renglones.map((r, i) => (
                <li key={i}>
                  <strong>{r.cantidad} ×</strong> {r.nombre}
                  <Personalizacion renglon={r} className="pl-5 text-sm" />
                </li>
              ))}
            </ul>
            {p.estado === "pendiente" ? (
              <button onClick={() => mover(p._id, "en_preparacion")} className="w-full rounded bg-amber-600 py-2 font-semibold text-white">Enviar al parrillero</button>
            ) : (
              <button onClick={() => mover(p._id, "listo")} className="w-full rounded bg-green-600 py-2 font-semibold text-white">Pedido listo</button>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
