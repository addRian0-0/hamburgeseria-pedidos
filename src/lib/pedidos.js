import { ESTADOS, FORMAS_PAGO, MAX_CANTIDAD_POR_PRODUCTO, MAX_EXTRAS_POR_PRODUCTO, TRANSICIONES } from "./constantes.js";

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
    for (const campo of ["sin", "extras"]) {
      const lista = item?.[campo];
      if (lista === undefined) continue;
      if (!Array.isArray(lista) || !lista.every((x) => typeof x === "string" && x.trim() !== "" && x.length <= 60)) {
        errores.push(`Renglón ${n}: "${campo}" debe ser una lista de nombres de ingredientes`);
      } else if (new Set(lista).size !== lista.length) {
        errores.push(`Renglón ${n}: hay ingredientes repetidos en "${campo}"`);
      }
    }
    if (Array.isArray(item?.extras) && item.extras.length > MAX_EXTRAS_POR_PRODUCTO) {
      errores.push(`Renglón ${n}: máximo ${MAX_EXTRAS_POR_PRODUCTO} extras por producto`);
    }
  });
  return errores;
}

export function esFormaPagoValida(forma) {
  return FORMAS_PAGO.includes(forma);
}

/**
 * Calcula los renglones y el total usando SIEMPRE los precios del catálogo
 * (nunca el precio que venga del navegador).
 * Cada renglón puede quitar ingredientes base ("sin") y agregar extras con costo.
 * @param items [{ productoId, cantidad, notas, sin: ["Cebolla"], extras: ["Queso extra"] }]
 * @param catalogo [{ _id, nombre, precio, disponible, ingredientes: [..], extras: [{ nombre, precio }] }]
 */
export function calcularPedido(items, catalogo) {
  const porId = new Map(catalogo.map((p) => [String(p._id), p]));
  const renglones = items.map((item) => {
    const producto = porId.get(String(item.productoId));
    if (!producto) throw new Error(`Producto no encontrado: ${item.productoId}`);
    if (producto.disponible === false) throw new Error(`Producto no disponible: ${producto.nombre}`);

    const ingredientes = producto.ingredientes || [];
    const sin = item.sin || [];
    for (const ing of sin) {
      if (!ingredientes.includes(ing)) {
        throw new Error(`"${ing}" no es un ingrediente de ${producto.nombre}, no se puede quitar`);
      }
    }

    const extrasCatalogo = new Map((producto.extras || []).map((e) => [e.nombre, e.precio]));
    const extras = (item.extras || []).map((nombre) => {
      if (!extrasCatalogo.has(nombre)) {
        throw new Error(`"${nombre}" no es un extra disponible para ${producto.nombre}`);
      }
      return { nombre, precio: extrasCatalogo.get(nombre) };
    });

    const precioUnitario = redondear(producto.precio + extras.reduce((s, e) => s + e.precio, 0));
    return {
      producto: producto._id,
      nombre: producto.nombre,
      precioBase: producto.precio,
      sin,
      extras,
      precioUnitario,
      cantidad: item.cantidad,
      notas: item.notas?.trim() || "",
      subtotal: redondear(precioUnitario * item.cantidad),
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
