// Pruebas de integración: lógica + base de datos MongoDB real en memoria.
import os from "node:os";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import Producto from "@/models/Producto";
import Pedido from "@/models/Pedido";
import { cambiarEstado, crearPedido, ErrorNegocio, listarPedidos, reporteVentas } from "@/lib/servicioPedidos";

jest.setTimeout(60000);

let mongo;
const admin = { usuario: "admin", rol: "admin" };
const cocinero = { usuario: "cocinero", rol: "cocinero" };
let hamburguesa, papas;

// La primera vez se descarga MongoDB (~120 MB); se da hasta 10 minutos.
// Las siguientes veces usa la copia guardada en node_modules/.cache y tarda segundos.
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  // El driver de MongoDB 7 carga "os" con import() dinámico, que Jest no permite
  // sin --experimental-vm-modules; sin esto el servidor rechaza el saludo con
  // "Missing required sub-document 'driver'". Se le pasa el módulo directamente.
  await mongoose.connect(mongo.getUri(), { runtimeAdapters: { os } });
}, 10 * 60 * 1000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
  [hamburguesa, papas] = await Producto.create([
    {
      nombre: "Hamburguesa Clásica",
      categoria: "hamburguesa",
      precio: 85,
      ingredientes: ["Cebolla", "Jitomate"],
      extras: [{ nombre: "Queso extra", precio: 15 }, { nombre: "Tocino", precio: 20 }],
    },
    { nombre: "Papas", categoria: "complemento", precio: 40 },
  ]);
});

const nuevoPedido = () =>
  crearPedido(
    {
      formaPago: "efectivo",
      items: [
        { productoId: String(hamburguesa._id), cantidad: 2 },
        { productoId: String(papas._id), cantidad: 1 },
      ],
    },
    admin
  );

test("crea un pedido pendiente con total calculado y folio consecutivo", async () => {
  const p1 = await nuevoPedido();
  const p2 = await nuevoPedido();
  expect(p1.total).toBe(210);
  expect(p1.estado).toBe("pendiente");
  expect(p2.folio).toBe(p1.folio + 1);
});

test("rechaza forma de pago inválida", async () => {
  await expect(
    crearPedido({ formaPago: "cripto", items: [{ productoId: String(papas._id), cantidad: 1 }] }, admin)
  ).rejects.toBeInstanceOf(ErrorNegocio);
});

test("rechaza un id de producto que no es ObjectId", async () => {
  await expect(
    crearPedido({ formaPago: "tarjeta", items: [{ productoId: "abc", cantidad: 1 }] }, admin)
  ).rejects.toThrow("Producto inválido");
});

test("ciclo completo: pendiente → en_preparacion → listo → entregado con historial", async () => {
  const p = await nuevoPedido();
  await cambiarEstado(p._id, "en_preparacion", cocinero);
  await cambiarEstado(p._id, "listo", cocinero);
  const final = await cambiarEstado(p._id, "entregado", admin);
  expect(final.estado).toBe("entregado");
  expect(final.historial.map((h) => h.estado)).toEqual(["pendiente", "en_preparacion", "listo", "entregado"]);
});

test("el cocinero solo ve pendientes y en preparación; el entregado sale de la lista", async () => {
  const p = await nuevoPedido();
  await nuevoPedido();
  await cambiarEstado(p._id, "en_preparacion", cocinero);
  await cambiarEstado(p._id, "listo", cocinero);
  await cambiarEstado(p._id, "entregado", admin);
  const cocina = await listarPedidos({ estados: ["pendiente", "en_preparacion"] });
  expect(cocina).toHaveLength(1);
  expect(await Pedido.countDocuments()).toBe(2); // el entregado se conserva en el historial
});

test("no permite transiciones inválidas (409)", async () => {
  const p = await nuevoPedido();
  await expect(cambiarEstado(p._id, "listo", cocinero)).rejects.toMatchObject({ status: 409 });
  await expect(cambiarEstado(p._id, "entregado", admin)).rejects.toMatchObject({ status: 409 });
});

test("pedido inexistente responde 404", async () => {
  await expect(cambiarEstado(new mongoose.Types.ObjectId(), "listo", cocinero)).rejects.toMatchObject({ status: 404 });
});

test("guarda las especificaciones (notas) de cada producto", async () => {
  const p = await crearPedido(
    { formaPago: "tarjeta", items: [{ productoId: String(hamburguesa._id), cantidad: 1, notas: "  sin cebolla  " }] },
    admin
  );
  expect(p.renglones[0].notas).toBe("sin cebolla");
});

test("reporte de ventas: solo cuenta entregados y agrupa por día", async () => {
  const entregar = async (p) => {
    await cambiarEstado(p._id, "en_preparacion", cocinero);
    await cambiarEstado(p._id, "listo", cocinero);
    await cambiarEstado(p._id, "entregado", admin);
  };
  const a = await nuevoPedido(); // 210
  const b = await nuevoPedido(); // 210
  const c = await nuevoPedido(); // se cancela
  await nuevoPedido(); // queda pendiente
  await entregar(a);
  await entregar(b);
  await cambiarEstado(c._id, "cancelado", admin);
  // mover las fechas para probar el desglose (directo en la colección,
  // porque Mongoose no deja cambiar createdAt)
  await Pedido.collection.updateOne({ _id: b._id }, { $set: { createdAt: new Date("2026-12-01T18:00:00Z") } });
  await Pedido.collection.updateOne({ _id: a._id }, { $set: { createdAt: new Date("2026-12-02T18:00:00Z") } });

  const r = await reporteVentas({ desde: "2026-12-01", hasta: "2026-12-02" });
  expect(r.periodo.total).toBe(420);
  expect(r.periodo.porDia.map((d) => [d.dia, d.total])).toEqual([["2026-12-01", 210], ["2026-12-02", 210]]);
  expect(r.ventasTotales).toEqual({ total: 420, pedidos: 2 });

  const unDia = await reporteVentas({ desde: "2026-12-02", hasta: "2026-12-02" });
  expect(unDia.periodo.total).toBe(210);
});

test("reporte de ventas rechaza fechas inválidas", async () => {
  await expect(reporteVentas({ desde: "ayer", hasta: "hoy" })).rejects.toBeInstanceOf(ErrorNegocio);
});

test("guarda los ingredientes quitados y los extras con su precio del catálogo", async () => {
  const p = await crearPedido(
    {
      formaPago: "efectivo",
      items: [{ productoId: String(hamburguesa._id), cantidad: 2, sin: ["Cebolla"], extras: ["Tocino"] }],
    },
    admin
  );
  const guardado = await Pedido.findById(p._id).lean();
  expect(guardado.renglones[0].sin).toEqual(["Cebolla"]);
  expect(guardado.renglones[0].extras).toEqual([{ nombre: "Tocino", precio: 20 }]);
  expect(guardado.renglones[0].precioUnitario).toBe(105);
  expect(guardado.total).toBe(210);
});

test("rechaza un extra no permitido y no guarda el pedido", async () => {
  await expect(
    crearPedido(
      { formaPago: "efectivo", items: [{ productoId: String(papas._id), cantidad: 1, extras: ["Tocino"] }] },
      admin
    )
  ).rejects.toThrow("no es un extra disponible");
  expect(await Pedido.countDocuments()).toBe(0);
});
