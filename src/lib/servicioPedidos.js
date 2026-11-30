// Lógica de pedidos que usa la base de datos. Las rutas de la API solo
// llaman a estas funciones; así se pueden probar sin levantar el servidor.
import mongoose from "mongoose";
import Pedido from "../models/Pedido.js";
import Producto from "../models/Producto.js";
import { siguienteFolio } from "../models/Contador.js";
import { calcularPedido, esFormaPagoValida, puedeCambiarEstado, redondear, validarItems } from "./pedidos.js";
import { rangoFechas, resumirVentas } from "./reportes.js";

export class ErrorNegocio extends Error {
  constructor(mensaje, status = 400) {
    super(mensaje);
    this.status = status;
  }
}

export async function crearPedido({ items, formaPago, cliente }, sesion) {
  const errores = validarItems(items);
  if (!esFormaPagoValida(formaPago)) errores.push("Forma de pago inválida (efectivo, tarjeta o transferencia)");
  if (cliente !== undefined && (typeof cliente !== "string" || cliente.length > 80)) {
    errores.push("El nombre del cliente debe tener máximo 80 caracteres");
  }
  if (errores.length) throw new ErrorNegocio(errores.join(". "));

  const ids = items.map((i) => i.productoId);
  if (!ids.every((id) => mongoose.isValidObjectId(id))) throw new ErrorNegocio("Producto inválido");
  const catalogo = await Producto.find({ _id: { $in: ids } }).lean();

  let calculo;
  try {
    calculo = calcularPedido(items, catalogo);
  } catch (err) {
    throw new ErrorNegocio(err.message);
  }

  return Pedido.create({
    folio: await siguienteFolio(),
    cliente: cliente?.trim() || "",
    renglones: calculo.renglones,
    total: calculo.total,
    formaPago,
    estado: "pendiente",
    historial: [{ estado: "pendiente", usuario: sesion.usuario }],
    creadoPor: sesion.usuario,
  });
}

export async function cambiarEstado(id, nuevoEstado, sesion) {
  if (!mongoose.isValidObjectId(id)) throw new ErrorNegocio("Pedido no encontrado", 404);
  const pedido = await Pedido.findById(id);
  if (!pedido) throw new ErrorNegocio("Pedido no encontrado", 404);
  if (!puedeCambiarEstado(pedido.estado, nuevoEstado, sesion.rol)) {
    throw new ErrorNegocio(`No se puede pasar de "${pedido.estado}" a "${nuevoEstado}" con el rol ${sesion.rol}`, 409);
  }
  // Actualización condicionada al estado actual: si otro usuario lo cambió
  // al mismo tiempo, no se pisa su cambio.
  const actualizado = await Pedido.findOneAndUpdate(
    { _id: id, estado: pedido.estado },
    { $set: { estado: nuevoEstado }, $push: { historial: { estado: nuevoEstado, usuario: sesion.usuario } } },
    { returnDocument: "after" }
  );
  if (!actualizado) throw new ErrorNegocio("El pedido cambió mientras tanto, recarga la lista", 409);
  return actualizado;
}

export async function listarPedidos({ estados } = {}) {
  const filtro = estados?.length ? { estado: { $in: estados } } : {};
  return Pedido.find(filtro).sort({ createdAt: 1 }).limit(200).lean();
}

/**
 * Reporte de ventas: solo cuentan los pedidos ENTREGADOS.
 * La fecha de la venta es la fecha en que se registró el pedido.
 */
export async function reporteVentas({ desde, hasta }) {
  const rango = rangoFechas(desde, hasta);
  if (rango.error) throw new ErrorNegocio(rango.error);

  const enPeriodo = await Pedido.find(
    { estado: "entregado", createdAt: { $gte: rango.inicio, $lt: rango.fin } },
    { total: 1, formaPago: 1, createdAt: 1 }
  ).lean();

  const [historico] = await Pedido.aggregate([
    { $match: { estado: "entregado" } },
    { $group: { _id: null, total: { $sum: "$total" }, pedidos: { $sum: 1 } } },
  ]);

  return {
    desde,
    hasta,
    periodo: resumirVentas(enPeriodo),
    ventasTotales: { total: redondear(historico?.total || 0), pedidos: historico?.pedidos || 0 },
  };
}
