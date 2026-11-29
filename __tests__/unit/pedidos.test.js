// Pruebas de unidad (caja blanca) de la lógica de pedidos.
import { calcularPedido, esFormaPagoValida, puedeCambiarEstado, redondear, validarItems } from "@/lib/pedidos";

const catalogo = [
  { _id: "a1", nombre: "Hamburguesa Clásica", precio: 85, disponible: true },
  { _id: "b2", nombre: "Papas a la francesa", precio: 40, disponible: true },
  { _id: "c3", nombre: "Malteada", precio: 59.9, disponible: true },
  { _id: "d4", nombre: "Producto agotado", precio: 10, disponible: false },
];

describe("calcularPedido", () => {
  test("calcula subtotales y total con los precios del catálogo", () => {
    const { renglones, total } = calcularPedido(
      [{ productoId: "a1", cantidad: 2 }, { productoId: "b2", cantidad: 1 }],
      catalogo
    );
    expect(renglones[0].subtotal).toBe(170);
    expect(renglones[1].subtotal).toBe(40);
    expect(total).toBe(210);
  });

  test("ignora un precio que venga del navegador", () => {
    const { total } = calcularPedido([{ productoId: "a1", cantidad: 1, precio: 1 }], catalogo);
    expect(total).toBe(85);
  });

  test("redondea decimales correctamente", () => {
    const { total } = calcularPedido([{ productoId: "c3", cantidad: 3 }], catalogo);
    expect(total).toBe(179.7);
  });

  test("lanza error si el producto no existe", () => {
    expect(() => calcularPedido([{ productoId: "zz", cantidad: 1 }], catalogo)).toThrow("Producto no encontrado");
  });

  test("lanza error si el producto no está disponible", () => {
    expect(() => calcularPedido([{ productoId: "d4", cantidad: 1 }], catalogo)).toThrow("no disponible");
  });
});

describe("validarItems (valores límite)", () => {
  test.each([
    [[], 1],
    [null, 1],
    [[{ productoId: "a1", cantidad: 0 }], 1],
    [[{ productoId: "a1", cantidad: 1 }], 0],
    [[{ productoId: "a1", cantidad: 50 }], 0],
    [[{ productoId: "a1", cantidad: 51 }], 1],
    [[{ productoId: "a1", cantidad: 1.5 }], 1],
    [[{ productoId: "a1", cantidad: "2" }], 1],
    [[{ productoId: "", cantidad: 1 }], 1],
    [[{ productoId: "a1", cantidad: 1, notas: "x".repeat(201) }], 1],
  ])("items %j produce %i error(es)", (items, n) => {
    expect(validarItems(items)).toHaveLength(n);
  });
});

describe("esFormaPagoValida", () => {
  test.each(["efectivo", "tarjeta", "transferencia"])("acepta %s", (f) => expect(esFormaPagoValida(f)).toBe(true));
  test.each(["bitcoin", "", undefined, "EFECTIVO"])("rechaza %s", (f) => expect(esFormaPagoValida(f)).toBe(false));
});

describe("puedeCambiarEstado", () => {
  test.each([
    ["pendiente", "en_preparacion", "cocinero", true],
    ["en_preparacion", "listo", "cocinero", true],
    ["listo", "entregado", "admin", true],
    ["pendiente", "cancelado", "admin", true],
    ["pendiente", "listo", "cocinero", false], // no se puede saltar estados
    ["listo", "entregado", "cocinero", false], // solo el admin entrega
    ["pendiente", "cancelado", "cocinero", false],
    ["entregado", "pendiente", "admin", false], // estado final
    ["pendiente", "inventado", "admin", false],
  ])("%s → %s como %s = %s", (a, b, rol, esperado) => {
    expect(puedeCambiarEstado(a, b, rol)).toBe(esperado);
  });
});

test("redondear evita el error 0.1 + 0.2", () => {
  expect(redondear(0.1 + 0.2)).toBe(0.3);
});
