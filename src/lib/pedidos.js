import { ESTADOS, FORMAS_PAGO, MAX_CANTIDAD_POR_PRODUCTO, TRANSICIONES } from "./constantes.js";

/** Redondea a 2 decimales para evitar errores de punto flotante (0.1 + 0.2). */
export function redondear(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Valida los renglones que manda el administrador.
 * Devuelve una lista de mensajes de error (vacía si todo está bien).
 */
export function validarItems(items) {
  const errores = [];
  if (!Array.isArray(items) || items.length === 0) {
    return ["El pedido debe tener al menos un producto"];
  }
  items.forEach((item, i) => {
    const n = i + 1;
    if (!item || typeof item.productoId !== "string" || item.productoId.trim() === "") {
      errores.push(`Renglón ${n}: falta el producto`);
    }
    const c = item?.cantidad;
    if (!Number.isInteger(c) || c < 1 || c > MAX_CANTIDAD_POR_PRODUCTO) {
      errores.push(`Renglón ${n}: la cantidad debe ser un entero entre 1 y ${MAX_CANTIDAD_POR_PRODUCTO}`);
    }
    if (item?.notas !== undefined && (typeof item.notas !== "string" || item.notas.length > 200)) {
      errores.push(`Renglón ${n}: las notas deben ser texto de máximo 200 caracteres`);
    }
  });
  return errores;
}

export function esFormaPagoValida(forma) {
  return FORMAS_PAGO.includes(forma);
}

/**
 * Calcula los renglones y el total usando SIEMPRE el precio del catálogo
 * (nunca el precio que venga del navegador).
 * @param items [{ productoId, cantidad, notas }]
 * @param catalogo [{ _id, nombre, precio, disponible }]
 */
export function calcularPedido(items, catalogo) {
  const porId = new Map(catalogo.map((p) => [String(p._id), p]));
  const renglones = items.map((item) => {
    const producto = porId.get(String(item.productoId));
    if (!producto) throw new Error(`Producto no encontrado: ${item.productoId}`);
    if (producto.disponible === false) throw new Error(`Producto no disponible: ${producto.nombre}`);
    return {
      producto: producto._id,
      nombre: producto.nombre,
      precioUnitario: producto.precio,
      cantidad: item.cantidad,
      notas: item.notas?.trim() || "",
      subtotal: redondear(producto.precio * item.cantidad),
    };
  });
  const total = redondear(renglones.reduce((s, r) => s + r.subtotal, 0));
  return { renglones, total };
}

/** Indica si `rol` puede mover un pedido de `actual` a `nuevo`. */
export function puedeCambiarEstado(actual, nuevo, rol) {
  if (!ESTADOS.includes(actual) || !ESTADOS.includes(nuevo)) return false;
  const roles = TRANSICIONES[actual][nuevo];
  return Array.isArray(roles) && roles.includes(rol);
}
