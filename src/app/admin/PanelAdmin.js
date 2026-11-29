"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePolling } from "@/components/usePolling";
import { cambiarEstadoPedido, pesos } from "@/components/api";
import Tickets from "@/components/Tickets";

const FORMAS = [
  { valor: "efectivo", texto: "Efectivo" },
  { valor: "tarjeta", texto: "Tarjeta" },
  { valor: "transferencia", texto: "Transferencia" },
];

const ETIQUETA_ESTADO = {
  pendiente: "Pendiente",
  en_preparacion: "En preparación",
  listo: "¡Listo!",
};

export default function PanelAdmin() {
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState({}); // { productoId: cantidad }
  const [notas, setNotas] = useState({}); // { productoId: "sin cebolla" }
  const [ticket, setTicket] = useState(null); // { pedido, vez } a imprimir
  const [cliente, setCliente] = useState("");
  const [formaPago, setFormaPago] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [aviso, setAviso] = useState("");
  const { datos: pedidos, error, recargar } = usePolling("/api/pedidos?estado=pendiente,en_preparacion,listo");
  const listosVistos = useRef(null);

  useEffect(() => {
    fetch("/api/productos").then((r) => r.json()).then(setProductos).catch(() => setMensaje({ tipo: "error", texto: "No se pudo cargar el menú" }));
  }, []);

  // Notificación: cuando aparece un pedido "listo" que no habíamos visto
  useEffect(() => {
    if (!pedidos) return;
    const listos = pedidos.filter((p) => p.estado === "listo");
    const ids = new Set(listos.map((p) => p._id));
    if (listosVistos.current) {
      const nuevos = listos.filter((p) => !listosVistos.current.has(p._id));
      if (nuevos.length) setAviso(`Pedido listo para entregar: #${nuevos.map((p) => p.folio).join(", #")}`);
    }
    listosVistos.current = ids;
  }, [pedidos]);

  const renglones = useMemo(
    () =>
      productos
        .filter((p) => carrito[p._id])
        .map((p) => ({ ...p, cantidad: carrito[p._id], notas: notas[p._id] || "", subtotal: p.precio * carrito[p._id] })),
    [productos, carrito, notas]
  );
  // Total solo informativo: el servidor lo vuelve a calcular con los precios del catálogo
  const total = renglones.reduce((s, r) => s + r.subtotal, 0);

  function cambiarCantidad(id, delta) {
    setCarrito((c) => {
      const n = (c[id] || 0) + delta;
      const copia = { ...c };
      if (n <= 0) delete copia[id];
      else copia[id] = Math.min(n, 50);
      return copia;
    });
  }

  async function enviar() {
    setMensaje(null);
    if (!renglones.length) return setMensaje({ tipo: "error", texto: "Agrega al menos un producto" });
    if (!formaPago) return setMensaje({ tipo: "error", texto: "Selecciona la forma de pago" });
    const res = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente,
        formaPago,
        items: renglones.map((r) => ({ productoId: r._id, cantidad: r.cantidad, notas: r.notas })),
      }),
    });
    const json = await res.json();
    if (!res.ok) return setMensaje({ tipo: "error", texto: json.error });
    setMensaje({ tipo: "ok", texto: `Pedido #${json.folio} enviado a cocina por ${pesos(json.total)}` });
    setCarrito({});
    setNotas({});
    setCliente("");
    setFormaPago("");
    recargar();
    imprimir(json);
  }

  // Abre el diálogo de impresión con los dos tickets (cliente y cocina)
  function imprimir(pedido) {
    setTicket({ pedido, vez: Date.now() }); // "vez" permite reimprimir el mismo pedido
  }

  useEffect(() => {
    if (!ticket) return;
    const t = setTimeout(() => window.print(), 100); // espera a que se dibujen los tickets
    return () => clearTimeout(t);
  }, [ticket]);

  async function mover(id, estado) {
    try {
      await cambiarEstadoPedido(id, estado);
      recargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  const categorias = [...new Set(productos.map((p) => p.categoria))];

  return (
    <main className="grid gap-4 p-4 lg:grid-cols-3">
      <section className="space-y-4 lg:col-span-2">
        <h2 className="text-xl font-bold">Nuevo pedido</h2>
        {categorias.map((cat) => (
          <div key={cat}>
            <h3 className="mb-2 font-semibold capitalize text-stone-600">{cat}</h3>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {productos.filter((p) => p.categoria === cat).map((p) => (
                <button key={p._id} onClick={() => cambiarCantidad(p._id, 1)}
                  className="rounded-lg bg-white p-3 text-left shadow hover:ring-2 hover:ring-amber-500">
                  <div className="font-medium">{p.nombre}</div>
                  <div className="text-sm text-stone-500">{pesos(p.precio)}</div>
                  {carrito[p._id] && <div className="mt-1 text-xs font-bold text-amber-700">× {carrito[p._id]}</div>}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="space-y-3 rounded-lg bg-white p-4 shadow">
          <h3 className="font-semibold">Resumen</h3>
          {renglones.length === 0 && <p className="text-sm text-stone-500">Sin productos</p>}
          {renglones.map((r) => (
            <div key={r._id} className="space-y-1 border-b pb-2 text-sm last:border-b-0">
              <div className="flex items-center justify-between">
                <span>{r.nombre}</span>
                <span className="flex items-center gap-2">
                  <button onClick={() => cambiarCantidad(r._id, -1)} className="rounded bg-stone-200 px-2" aria-label={`Quitar ${r.nombre}`}>−</button>
                  {r.cantidad}
                  <button onClick={() => cambiarCantidad(r._id, 1)} className="rounded bg-stone-200 px-2" aria-label={`Agregar ${r.nombre}`}>+</button>
                  <span className="w-20 text-right">{pesos(r.subtotal)}</span>
                </span>
              </div>
              <input
                placeholder="Especificaciones (ej. sin cebolla, término medio)"
                aria-label={`Especificaciones de ${r.nombre}`}
                maxLength={200}
                value={r.notas}
                onChange={(e) => setNotas((n) => ({ ...n, [r._id]: e.target.value }))}
                className="w-full rounded border px-2 py-1 text-xs"
              />
            </div>
          ))}
          <div className="flex justify-between border-t pt-2 font-bold">
            <span>Total</span><span data-testid="total">{pesos(total)}</span>
          </div>
          <input placeholder="Nombre del cliente (opcional)" maxLength={80} value={cliente}
            onChange={(e) => setCliente(e.target.value)} className="w-full rounded border px-3 py-2" />
          <div className="flex gap-2">
            {FORMAS.map((f) => (
              <label key={f.valor} className={`flex-1 cursor-pointer rounded border px-3 py-2 text-center text-sm ${formaPago === f.valor ? "border-amber-600 bg-amber-50 font-semibold" : ""}`}>
                <input type="radio" name="formaPago" value={f.valor} checked={formaPago === f.valor}
                  onChange={() => setFormaPago(f.valor)} className="sr-only" />
                {f.texto}
              </label>
            ))}
          </div>
          {mensaje && (
            <p role="alert" className={`rounded px-3 py-2 text-sm ${mensaje.tipo === "ok" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"}`}>{mensaje.texto}</p>
          )}
          <button onClick={enviar} className="w-full rounded bg-amber-600 py-2 font-semibold text-white hover:bg-amber-700">
            Confirmar y enviar a cocina
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Pedidos en curso</h2>
        {aviso && (
          <div role="status" className="flex items-start justify-between gap-2 rounded bg-green-600 px-3 py-2 text-white">
            <span>🔔 {aviso}</span>
            <button onClick={() => setAviso("")} aria-label="Cerrar aviso">✕</button>
          </div>
        )}
        {error && <p className="text-sm text-red-700">{error}</p>}
        {pedidos?.length === 0 && <p className="text-sm text-stone-500">No hay pedidos en curso</p>}
        {pedidos?.map((p) => (
          <article key={p._id} className={`rounded-lg bg-white p-3 shadow ${p.estado === "listo" ? "ring-2 ring-green-500" : ""}`}>
            <div className="flex justify-between">
              <strong>#{p.folio} {p.cliente && `· ${p.cliente}`}</strong>
              <span className="text-sm">{ETIQUETA_ESTADO[p.estado]}</span>
            </div>
            <ul className="text-sm text-stone-600">
              {p.renglones.map((r, i) => (
                <li key={i}>
                  {r.cantidad} × {r.nombre}
                  {r.notas && <em className="block pl-4 text-xs text-stone-500">{r.notas}</em>}
                </li>
              ))}
            </ul>
            <div className="mt-1 text-sm">{pesos(p.total)} · {p.formaPago}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => imprimir(p)} className="rounded bg-stone-200 px-3 py-1 text-sm">Imprimir tickets</button>
              {p.estado === "listo" && (
                <button onClick={() => mover(p._id, "entregado")} className="rounded bg-green-600 px-3 py-1 text-sm text-white">Entregado</button>
              )}
              {p.estado !== "listo" && (
                <button onClick={() => mover(p._id, "cancelado")} className="rounded bg-stone-200 px-3 py-1 text-sm">Cancelar</button>
              )}
            </div>
          </article>
        ))}
      </section>
      <Tickets pedido={ticket?.pedido} />
    </main>
  );
}
