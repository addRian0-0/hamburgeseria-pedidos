"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePolling } from "@/components/usePolling";
import { useAhora } from "@/components/useAhora";
import { cambiarEstadoPedido, pesos } from "@/components/api";
import Tickets from "@/components/Tickets";
import Personalizacion from "@/components/Personalizacion";
import RielAdmin from "@/components/RielAdmin";
import { agregarProducto, aItemsAPI, alternar, cambiarCantidad, esPersonalizable, precioLinea } from "@/lib/carrito";
import { minutosDesde } from "@/lib/tiempo";

const FORMAS = [
  { valor: "efectivo", texto: "Efectivo", icono: "💵" },
  { valor: "tarjeta", texto: "Tarjeta", icono: "💳" },
  { valor: "transferencia", texto: "Transferencia", icono: "📲" },
];
const NOMBRE_FORMA = Object.fromEntries(FORMAS.map((f) => [f.valor, f.texto]));

const CATEGORIAS = [
  { id: "hamburguesa", texto: "Hamburguesas" },
  { id: "complemento", texto: "Papas y más" },
  { id: "bebida", texto: "Bebidas" },
  { id: "postre", texto: "Postres" },
  { id: "extra", texto: "Extras" },
];

const COLUMNAS = [
  { estado: "pendiente", texto: "Pendiente", nota: "Esperando a cocina", tono: "bg-recibo" },
  { estado: "en_preparacion", texto: "En preparación", nota: "En la plancha", tono: "bg-mostaza/25" },
  { estado: "listo", texto: "¡Listo!", nota: "Entregar al cliente", tono: "bg-pepinillo/20" },
];

const precioCorto = (n) => `$${n}`;

export default function PanelAdmin({ usuario, vistaInicial = "nuevo" }) {
  const [vista, setVista] = useState(vistaInicial);
  const [productos, setProductos] = useState([]);
  const [categoria, setCategoria] = useState(null);
  const [lineas, setLineas] = useState([]); // [{ clave, productoId, cantidad, sin, extras, notas }]
  const [abierta, setAbierta] = useState(null); // línea que se está personalizando
  const [cliente, setCliente] = useState("");
  const [formaPago, setFormaPago] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [confirmado, setConfirmado] = useState(null); // pedido recién creado
  const [ticket, setTicket] = useState(null); // { pedido, vez } a imprimir
  const [aviso, setAviso] = useState("");
  const { datos: pedidos, error, recargar } = usePolling("/api/pedidos?estado=pendiente,en_preparacion,listo");
  const ahora = useAhora();
  const listosVistos = useRef(null);
  const siguienteClave = useRef(1);

  useEffect(() => {
    fetch("/api/productos")
      .then((r) => r.json())
      .then(setProductos)
      .catch(() => setMensaje({ tipo: "error", texto: "No se pudo cargar el menú" }));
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

  // Abre el diálogo de impresión con los dos tickets (cliente y cocina)
  useEffect(() => {
    if (!ticket) return;
    const t = setTimeout(() => window.print(), 100); // espera a que se dibujen los tickets
    return () => clearTimeout(t);
  }, [ticket]);

  const porId = useMemo(() => new Map(productos.map((p) => [p._id, p])), [productos]);
  const categorias = CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.id));
  const catActiva = categoria ?? categorias[0]?.id;
  const visibles = productos.filter((p) => p.categoria === catActiva);

  const renglones = lineas.map((l) => {
    const producto = porId.get(l.productoId);
    const unitario = precioLinea(l, producto);
    const extrasDetalle = (producto?.extras || []).filter((e) => l.extras.includes(e.nombre));
    return { ...l, producto, extrasDetalle, subtotal: unitario * l.cantidad };
  });
  // Total solo informativo: el servidor lo vuelve a calcular con los precios del catálogo
  const total = renglones.reduce((s, r) => s + r.subtotal, 0);
  const piezas = lineas.reduce((s, l) => s + l.cantidad, 0);
  const listos = (pedidos || []).filter((p) => p.estado === "listo").length;

  function enOrden(productoId) {
    return lineas.filter((l) => l.productoId === productoId).reduce((s, l) => s + l.cantidad, 0);
  }

  function agregar(producto) {
    const clave = siguienteClave.current++;
    setLineas((ls) => agregarProducto(ls, producto, clave));
    if (esPersonalizable(producto)) setAbierta(clave);
  }

  function editarLinea(clave, cambio) {
    setLineas((ls) => ls.map((l) => (l.clave === clave ? { ...l, ...cambio } : l)));
  }

  function imprimir(pedido) {
    setTicket({ pedido, vez: Date.now() }); // "vez" permite reimprimir el mismo pedido
  }

  async function enviar() {
    setMensaje(null);
    if (!lineas.length) return setMensaje({ tipo: "error", texto: "Agrega al menos un producto" });
    if (!formaPago) return setMensaje({ tipo: "error", texto: "Selecciona la forma de pago" });
    setEnviando(true); // evita que un doble clic cree dos pedidos
    try {
      const res = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cliente, formaPago, items: aItemsAPI(lineas) }),
      });
      const json = await res.json();
      if (!res.ok) return setMensaje({ tipo: "error", texto: json.error });
      setConfirmado(json);
      setLineas([]);
      setAbierta(null);
      setCliente("");
      setFormaPago("");
      recargar();
      imprimir(json);
    } catch {
      setMensaje({ tipo: "error", texto: "No se pudo enviar el pedido, revisa la conexión" });
    } finally {
      setEnviando(false);
    }
  }

  async function mover(id, estado) {
    try {
      await cambiarEstadoPedido(id, estado);
      recargar();
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    }
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-24">
      <RielAdmin activo={vista} onVista={setVista} listos={listos} usuario={usuario} />

      <main className="mx-auto max-w-[1500px] p-4 md:p-8">
        {vista === "nuevo" ? (
          <div className="grid gap-8 xl:grid-cols-[1fr_400px]">
            {/* ---------------- Menú ---------------- */}
            <section>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-tomate">Caja</p>
              <h1 className="mb-5 font-display text-4xl uppercase leading-none md:text-5xl">Nuevo pedido</h1>

              <div role="tablist" aria-label="Categorías del menú" className="mb-6 flex gap-2 overflow-x-auto pb-1">
                {categorias.map((c) => {
                  const on = c.id === catActiva;
                  return (
                    <button key={c.id} role="tab" aria-selected={on} onClick={() => setCategoria(c.id)}
                      className={`shrink-0 rounded border-2 border-tinta px-4 py-1.5 text-sm font-bold uppercase tracking-wide transition ${
                        on ? "bg-tinta text-mostaza" : "bg-recibo hover:bg-mostaza/40"
                      }`}>
                      {c.texto}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {visibles.map((p) => {
                  const n = enOrden(p._id);
                  return (
                    <button key={p._id} onClick={() => agregar(p)}
                      className="relative flex min-h-32 flex-col sm:min-h-40 justify-between overflow-hidden rounded-md border-2 border-tinta bg-recibo p-4 text-left transition hover:border-tomate">
                      <span className="absolute right-0 top-0 rounded-bl-md border-b-2 border-l-2 border-tinta bg-mostaza px-3 py-1.5 font-display text-base">
                        {precioCorto(p.precio)}
                      </span>
                      <span className="break-words pr-14 font-display text-lg uppercase leading-tight">{p.nombre}</span>
                      <span className="mt-2 line-clamp-2 text-xs text-tinta/60">{p.descripcion}</span>
                      <span className="mt-3 flex items-center justify-between gap-2 text-[11px] font-bold uppercase">
                        {n > 0 ? (
                          <span className="rounded-sm bg-tomate px-2 py-0.5 text-white">× {n} en la orden</span>
                        ) : (
                          <span className="text-tinta/40">Toca para agregar</span>
                        )}
                        {esPersonalizable(p) && <span className="text-tinta/40">✎</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ---------------- Orden (ticket) ---------------- */}
            <aside className="xl:sticky xl:top-8 xl:self-start">
              <div>
                <div className="recibo border-x-2 border-t-2 border-tinta px-5 pt-5 font-mono text-sm">
                  <div className="text-center">
                    <p className="font-display text-xl uppercase tracking-[0.25em]">Orden</p>
                    <p className="text-xs text-tinta/50">{piezas ? `${piezas} pieza${piezas === 1 ? "" : "s"}` : "vacía"}</p>
                  </div>
                  <hr className="my-3 border-dashed border-tinta/40" />

                  {renglones.length === 0 && (
                    <p className="py-8 text-center text-tinta/50">
                      Elige productos del menú
                      <br />
                      para armar la orden
                    </p>
                  )}

                  <ol className="space-y-3">
                    {renglones.map((r) => {
                      const nombre = r.producto?.nombre;
                      const abierto = abierta === r.clave;
                      const ingredientes = r.producto?.ingredientes || [];
                      const extras = r.producto?.extras || [];
                      return (
                        <li key={r.clave} data-testid="linea">
                          <div className="flex items-start gap-2">
                            <div className="flex items-center rounded-md border border-tinta bg-white font-sans">
                              <button onClick={() => setLineas((ls) => cambiarCantidad(ls, r.clave, -1))}
                                className="px-2 py-0.5 font-bold" aria-label={`Quitar ${nombre}`}>−</button>
                              <span className="w-5 text-center font-bold">{r.cantidad}</span>
                              <button onClick={() => setLineas((ls) => cambiarCantidad(ls, r.clave, 1))}
                                className="px-2 py-0.5 font-bold" aria-label={`Agregar ${nombre}`}>+</button>
                            </div>
                            <button type="button" className="min-w-0 flex-1 text-left" aria-expanded={abierto}
                              onClick={() => setAbierta(abierto ? null : r.clave)}>
                              <span className="block font-bold uppercase leading-tight">{nombre}</span>
                              <Personalizacion renglon={{ sin: r.sin, extras: r.extrasDetalle, notas: r.notas }} className="text-xs" />
                              <span className="text-[11px] text-tomate underline underline-offset-2">
                                {abierto ? "Listo" : esPersonalizable(r.producto || {}) ? "Personalizar" : "Agregar nota"}
                              </span>
                            </button>
                            <span className="font-bold tabular-nums">{pesos(r.subtotal)}</span>
                          </div>

                          {abierto && (
                            <div className="mt-2 space-y-3 rounded border border-dashed border-tinta/40 bg-papel/60 p-3 font-sans">
                              {ingredientes.length > 0 && (
                                <fieldset>
                                  <legend className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-tinta/60">
                                    Lleva · toca para quitar
                                  </legend>
                                  <div className="flex flex-wrap gap-1.5">
                                    {ingredientes.map((ing) => {
                                      const quitado = r.sin.includes(ing);
                                      return (
                                        <button key={ing} type="button" aria-pressed={quitado}
                                          onClick={() => setLineas((ls) => alternar(ls, r.clave, "sin", ing))}
                                          className={`rounded-md border-2 px-2 py-1 text-xs font-semibold ${
                                            quitado ? "border-tomate bg-tomate text-white line-through" : "border-tinta/20 bg-white"
                                          }`}>
                                          {ing}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </fieldset>
                              )}
                              {extras.length > 0 && (
                                <fieldset>
                                  <legend className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-tinta/60">Agregar</legend>
                                  <div className="flex flex-wrap gap-1.5">
                                    {extras.map((ex) => {
                                      const puesto = r.extras.includes(ex.nombre);
                                      return (
                                        <button key={ex.nombre} type="button" aria-pressed={puesto}
                                          onClick={() => setLineas((ls) => alternar(ls, r.clave, "extras", ex.nombre))}
                                          className={`rounded-md border-2 px-2 py-1 text-xs font-semibold ${
                                            puesto ? "border-pepinillo bg-pepinillo text-white" : "border-tinta/20 bg-white"
                                          }`}>
                                          {puesto ? "✓ " : "+ "}
                                          {ex.nombre}{" "}
                                          <span className="opacity-70">{ex.precio > 0 ? pesos(ex.precio) : "gratis"}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </fieldset>
                              )}
                              <input
                                placeholder="Especificaciones (ej. término medio, bien dorada)"
                                aria-label={`Especificaciones de ${nombre}`}
                                maxLength={200}
                                value={r.notas}
                                onChange={(e) => editarLinea(r.clave, { notas: e.target.value })}
                                className="w-full rounded-md border-2 border-tinta/20 bg-white px-2 py-1.5 text-xs outline-none focus:border-tinta"
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>

                  <hr className="my-4 border-dashed border-tinta/40" />
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-lg uppercase">Total</span>
                    <span data-testid="total" className="font-display text-3xl tabular-nums">{pesos(total)}</span>
                  </div>

                  <div className="mt-4 space-y-4 font-sans">
                    <input placeholder="Nombre del cliente (opcional)" maxLength={80} value={cliente}
                      onChange={(e) => setCliente(e.target.value)}
                      className="w-full border-b-2 border-tinta bg-transparent px-1 py-2 outline-none placeholder:text-tinta/40 focus:border-tomate" />
                    <div>
                      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-tinta/60">¿Cómo paga?</p>
                      <div className="grid grid-cols-3 gap-2">
                        {FORMAS.map((f) => {
                          const on = formaPago === f.valor;
                          return (
                            <label key={f.valor}
                              className={`flex cursor-pointer flex-col items-center gap-1 rounded-md border-2 py-2 text-xs font-bold transition ${
                                on ? "border-tinta bg-mostaza" : "border-tinta/20 bg-white hover:border-tinta/50"
                              }`}>
                              <input type="radio" name="formaPago" value={f.valor} checked={on}
                                onChange={() => setFormaPago(f.valor)} className="sr-only" />
                              <span className="text-xl leading-none">{f.icono}</span>
                              {f.texto}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                    {mensaje && (
                      <p role="alert" className="rounded border-2 border-tomate bg-tomate/10 px-3 py-2 text-sm font-semibold text-tomate">
                        {mensaje.texto}
                      </p>
                    )}
                    <button onClick={enviar} disabled={enviando}
                      className="w-full rounded-md border-2 border-tinta bg-tomate py-3 font-display text-base uppercase tracking-wide text-white disabled:opacity-60">
                      {enviando ? "Enviando..." : "Confirmar y enviar a cocina"}
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          /* ---------------- Pedidos en curso (tablero) ---------------- */
          <section>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-tomate">Seguimiento</p>
            <h1 className="mb-6 font-display text-4xl uppercase leading-none md:text-5xl">Pedidos en curso</h1>
            {error && <p className="mb-4 text-sm font-semibold text-tomate">{error}</p>}
            {mensaje?.tipo === "error" && (
              <p role="alert" className="mb-4 rounded border-2 border-tomate bg-tomate/10 px-3 py-2 text-sm font-semibold text-tomate">
                {mensaje.texto}
              </p>
            )}
            {pedidos?.length === 0 && <p className="mb-4 text-tinta/60">No hay pedidos en curso</p>}
            <div className="grid gap-5 lg:grid-cols-3">
              {COLUMNAS.map((col) => {
                const lista = (pedidos || []).filter((p) => p.estado === col.estado);
                return (
                  <div key={col.estado} className={`rounded-md border-2 border-tinta p-3 ${col.tono}`}>
                    <div className="mb-3 flex items-center justify-between px-1">
                      <div>
                        <h2 className="font-display text-lg uppercase leading-none">{col.texto}</h2>
                        <p className="text-[11px] text-tinta/60">{col.nota}</p>
                      </div>
                      <span className="flex h-8 min-w-8 items-center justify-center rounded bg-tinta px-2 font-display text-papel">
                        {lista.length}
                      </span>
                    </div>
                    {lista.length === 0 && <p className="py-8 text-center text-sm text-tinta/40">Sin pedidos</p>}
                    <div className="space-y-3">
                      {lista.map((p) => {
                        const min = minutosDesde(p.createdAt, ahora);
                        return (
                          <article key={p._id} className="rounded-md border-2 border-tinta bg-white p-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <strong className="font-display text-2xl leading-none">#{p.folio}</strong>
                                {p.cliente && <p className="text-sm font-semibold">{p.cliente}</p>}
                              </div>
                              {min !== null && <span className="rounded-sm bg-papel px-2 py-0.5 text-[11px] font-bold">hace {min} min</span>}
                            </div>
                            <ul className="my-2 space-y-1 text-sm">
                              {p.renglones.map((r, i) => (
                                <li key={i}>
                                  <span className="font-bold">{r.cantidad}×</span> {r.nombre}
                                  <Personalizacion renglon={r} className="pl-5 text-xs" />
                                </li>
                              ))}
                            </ul>
                            <p className="text-sm">
                              <span className="font-bold">{pesos(p.total)}</span> · {NOMBRE_FORMA[p.formaPago] || p.formaPago}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold uppercase">
                              {p.estado === "listo" && (
                                <button onClick={() => mover(p._id, "entregado")}
                                  className="rounded border-2 border-tinta bg-pepinillo px-3 py-1.5 text-white">Entregado</button>
                              )}
                              <button onClick={() => imprimir(p)} className="rounded border-2 border-tinta bg-white px-3 py-1.5">
                                Imprimir tickets
                              </button>
                              {p.estado !== "listo" && (
                                <button onClick={() => mover(p._id, "cancelado")}
                                  className="rounded border-2 border-tinta/30 px-3 py-1.5 text-tinta/70 hover:border-tomate hover:text-tomate">
                                  Cancelar
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Aviso de pedido listo */}
      {aviso && (
        <div role="status"
          className="fixed right-4 top-4 z-40 flex max-w-sm items-start gap-3 rounded-md border-2 border-tinta bg-pepinillo p-4 text-white print:hidden">
          <span className="text-2xl">🔔</span>
          <div className="flex-1">
            <p className="font-display uppercase">¡Pedido listo!</p>
            <p className="text-sm">{aviso}</p>
            {vista !== "curso" && (
              <button onClick={() => { setVista("curso"); setAviso(""); }} className="mt-1 text-xs font-bold underline">
                Ver pedidos en curso
              </button>
            )}
          </div>
          <button onClick={() => setAviso("")} aria-label="Cerrar aviso" className="font-bold">✕</button>
        </div>
      )}

      {/* Número de pedido para el cliente */}
      {confirmado && (
        <div role="dialog" aria-modal="true" aria-labelledby="folio-confirmado"
          className="fixed inset-0 z-30 flex items-center justify-center bg-tinta/70 p-4 print:hidden">
          <div className="w-full max-w-sm rounded-md border-2 border-tinta bg-mostaza p-6 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em]">Número de pedido</p>
            <p id="folio-confirmado" className="font-display text-8xl leading-none">#{confirmado.folio}</p>
            <p role="status" className="mt-3 text-sm font-semibold">
              Pedido #{confirmado.folio} enviado a cocina por {pesos(confirmado.total)}
            </p>
            <p className="text-sm">
              Pago: {NOMBRE_FORMA[confirmado.formaPago]} · Entrega este número y el ticket al cliente.
            </p>
            <div className="mt-5 grid gap-2">
              <button onClick={() => imprimir(confirmado)}
                className="rounded-md border-2 border-tinta bg-white py-2 font-bold uppercase">Imprimir tickets</button>
              <button onClick={() => setConfirmado(null)}
                className="rounded-md border-2 border-tinta bg-tomate py-2 font-display uppercase text-white">Nuevo pedido</button>
            </div>
          </div>
        </div>
      )}

      <Tickets pedido={ticket?.pedido} />
    </div>
  );
}
