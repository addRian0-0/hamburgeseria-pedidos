// Lógica del carrito del administrador (sin React, para poder probarla).
// Cada línea es un producto con su propia personalización:
// { clave, productoId, cantidad, sin: [], extras: [], notas }
import { MAX_CANTIDAD_POR_PRODUCTO } from "./constantes.js";
import { redondear } from "./pedidos.js";

export function esPersonalizable(producto) {
  return (producto.ingredientes?.length || 0) + (producto.extras?.length || 0) > 0;
}

/**
 * Agrega un producto al carrito.
 * - Si se puede personalizar, siempre crea una línea nueva (para que una
 *   hamburguesa "sin cebolla" y otra normal queden separadas).
 * - Si no, suma 1 a la línea que ya exista.
 */
export function agregarProducto(lineas, producto, clave) {
  if (!esPersonalizable(producto)) {
    const existente = lineas.find((l) => l.productoId === producto._id);
    if (existente) return cambiarCantidad(lineas, existente.clave, 1);
  }
  return [...lineas, { clave, productoId: producto._id, cantidad: 1, sin: [], extras: [], notas: "" }];
}

export function cambiarCantidad(lineas, clave, delta) {
  return lineas
    .map((l) => (l.clave === clave ? { ...l, cantidad: Math.min(l.cantidad + delta, MAX_CANTIDAD_POR_PRODUCTO) } : l))
    .filter((l) => l.cantidad > 0);
}

/** Marca o desmarca un ingrediente base (lista "sin") o un extra (lista "extras"). */
export function alternar(lineas, clave, campo, nombre) {
  return lineas.map((l) => {
    if (l.clave !== clave) return l;
    const lista = l[campo];
    return { ...l, [campo]: lista.includes(nombre) ? lista.filter((x) => x !== nombre) : [...lista, nombre] };
  });
}

/** Precio unitario estimado en pantalla (el servidor lo recalcula). */
export function precioLinea(linea, producto) {
  if (!producto) return 0;
  const extras = (producto.extras || []).filter((e) => linea.extras.includes(e.nombre));
  return redondear(producto.precio + extras.reduce((s, e) => s + e.precio, 0));
}

export function aItemsAPI(lineas) {
  return lineas.map((l) => ({ productoId: l.productoId, cantidad: l.cantidad, sin: l.sin, extras: l.extras, notas: l.notas }));
}
