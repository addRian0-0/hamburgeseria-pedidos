"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePolling } from "@/components/usePolling";
import { cambiarEstadoPedido, pesos } from "@/components/api";
import Tickets from "@/components/Tickets";
import Personalizacion from "@/components/Personalizacion";
import { agregarProducto, aItemsAPI, alternar, cambiarCantidad, esPersonalizable, precioLinea } from "@/lib/carrito";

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
  const [lineas, setLineas] = useState([]); // [{ clave, productoId, cantidad, sin, extras, notas }]
  const [ticket, setTicket] = useState(null); // { pedido, vez } a imprimir
  const [cliente, setCliente] = useState("");
  const [formaPago, setFormaPago] = useState("");
  const [mensaje, setMensaje] = useState(null);
  const [aviso, setAviso] = useState("");
  const { datos: pedidos, error, recargar } = usePolling("/api/pedidos?estado=pendiente,en_preparacion,listo");
  const listosVistos = useRef(null);
  const siguienteClave = useRef(1);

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

  const porId = useMemo(() => new Map(productos.map((p) => [p._id, p])), [productos]);
  const renglones = lineas.map((l) => {
    const producto = porId.get(l.productoId);
    const unitario = precioLinea(l, producto);
    return { ...l, producto, unitario, subtotal: unitario * l.cantidad };
  });
  // Total solo informativo: el servidor lo vuelve a calcular con los precios del catálogo
  const total = renglones.reduce((s, r) => s + r.subtotal, 0);

  function agregar(producto) {
    setLineas((ls) => agregarProducto(ls, producto, siguienteClave.current++));
  }

  async function enviar() {
    setMensaje(null);
    if (!lineas.length) return setMensaje({ tipo: "error", texto: "Agrega al menos un producto" });
    if (!formaPago) return setMensaje({ tipo: "error", texto: "Selecciona la forma de pago" });
    const res = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cliente, formaPago, items: aItemsAPI(lineas) }),
    });
    const json = await res.json();
    if (!res.ok) return setMensaje({ tipo: "error", texto: json.error });
    setMensaje({ tipo: "ok", texto: `Pedido #${json.folio} enviado a cocina por ${pesos(json.total)}` });
    setLineas([]);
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
                <button key={p._id} onClick={() => agregar(p)}
                  className="rounded-lg bg-white p-3 text-left shadow hover:ring-2 hover:ring-amber-500">
                  <div className="font-medium">{p.nombre}</div>
                  <div className="text-sm text-stone-500">{pesos(p.precio)}</div>
                  {lineas.some((l) => l.productoId === p._id) && (
                    <div className="mt-1 text-xs font-bold text-amber-700">
                      × {lineas.filter((l) => l.productoId === p._id).reduce((s, l) => s + l.cantidad, 0)}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="space-y-3 rounded-lg bg-white p-4 shadow">
          <h3 className="font-semibold">Resumen</h3>
          {renglones.length === 0 && <p className="text-sm text-stone-500">Sin productos</p>}
          {renglones.map((r) => (
            <div key={r.clave} className="space-y-2 border-b pb-3 text-sm last:border-b-0" data-testid="linea">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{r.producto?.nombre}</span>
                <span className="flex items-center gap-2">
                  <button onClick={() => setLineas((ls) => cambiarCantidad(ls, r.clave, -1))} className="rounded bg-stone-200 px-2" aria-label={`Quitar ${r.producto?.nombre}`}>−</button>
                  {r.cantidad}
                  <button onClick={() => setLineas((ls) => cambiarCantidad(ls, r.clave, 1))} className="rounded bg-stone-200 px-2" aria-label={`Agregar ${r.producto?.nombre}`}>+</button>
                  <span className="w-20 text-right">{pesos(r.subtotal)}</span>
                </span>
              </div>
              {r.producto && esPersonalizable(r.producto) && (
                <div className="space-y-1 rounded bg-stone-50 p-2">
                  {r.producto.ingredientes?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="mr-1 text-xs text-stone-500">Quitar:</span>
                      {r.producto.ingredientes.map((ing) => {
                        const quitado = r.sin.includes(ing);
                        return (
                          <button key={ing} type="button" aria-pressed={quitado}
                            onClick={() => setLineas((ls) => alternar(ls, r.clave, "sin", ing))}
                            className={`rounded-full border px-2 py-0.5 text-xs ${quitado ? "border-red-400 bg-red-50 text-red-700 line-through" : "bg-white"}`}>
                            {ing}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {r.producto.extras?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="mr-1 text-xs text-stone-500">Agregar:</span>
                      {r.producto.extras.map((ex) => {
                        const puesto = r.extras.includes(ex.nombre);
                        return (
                          <button key={ex.nombre} type="button" aria-pressed={puesto}
                            onClick={() => setLineas((ls) => alternar(ls, r.clave, "extras", ex.nombre))}
                            className={`rounded-full border px-2 py-0.5 text-xs ${puesto ? "border-green-500 bg-green-50 font-semibold text-green-800" : "bg-white"}`}>
                            {puesto ? "✓ " : "+ "}{ex.nombre} {pesos(ex.precio)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
              <input
                placeholder="Especificaciones (ej. término medio, sin sal)"
                aria-label={`Especificaciones de ${r.producto?.nombre}`}
                maxLength={200}
                value={r.notas}
                onChange={(e) => setLineas((ls) => ls.map((l) => (l.clave === r.clave ? { ...l, notas: e.target.value } : l)))}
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
                  <Personalizacion renglon={r} className="pl-4 text-xs" />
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
