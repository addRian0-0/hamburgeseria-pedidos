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

describe("personalización: quitar ingredientes y agregar extras", () => {
  const burger = {
    _id: "h1",
    nombre: "Hamburguesa Clásica",
    precio: 85,
    ingredientes: ["Cebolla", "Jitomate", "Pepinillos"],
    extras: [
      { nombre: "Queso extra", precio: 15 },
      { nombre: "Tocino", precio: 20 },
    ],
  };

  test("quitar ingredientes no cambia el precio", () => {
    const { renglones, total } = calcularPedido([{ productoId: "h1", cantidad: 1, sin: ["Cebolla", "Pepinillos"] }], [burger]);
    expect(renglones[0].sin).toEqual(["Cebolla", "Pepinillos"]);
    expect(total).toBe(85);
  });

  test("los extras suman su precio por cada unidad", () => {
    const { renglones, total } = calcularPedido(
      [{ productoId: "h1", cantidad: 2, extras: ["Queso extra", "Tocino"] }],
      [burger]
    );
    expect(renglones[0].precioBase).toBe(85);
    expect(renglones[0].precioUnitario).toBe(120);
    expect(renglones[0].extras).toEqual([
      { nombre: "Queso extra", precio: 15 },
      { nombre: "Tocino", precio: 20 },
    ]);
    expect(total).toBe(240);
  });

  test("el precio del extra sale del catálogo aunque el navegador mande otro", () => {
    const { total } = calcularPedido(
      [{ productoId: "h1", cantidad: 1, extras: ["Tocino"], precioExtras: 0 }],
      [burger]
    );
    expect(total).toBe(105);
  });

  test("rechaza quitar un ingrediente que el producto no tiene", () => {
    expect(() => calcularPedido([{ productoId: "h1", cantidad: 1, sin: ["Piña"] }], [burger])).toThrow("no se puede quitar");
  });

  test("rechaza un extra que no está permitido para el producto", () => {
    expect(() => calcularPedido([{ productoId: "h1", cantidad: 1, extras: ["Caviar"] }], [burger])).toThrow("no es un extra disponible");
  });

  test("un producto sin ingredientes ni extras no acepta personalización", () => {
    const refresco = { _id: "r1", nombre: "Refresco", precio: 30 };
    expect(() => calcularPedido([{ productoId: "r1", cantidad: 1, extras: ["Hielo"] }], [refresco])).toThrow();
  });
});

describe("validarItems: listas de personalización (valores límite)", () => {
  const base = { productoId: "a1", cantidad: 1 };
  test.each([
    [{ ...base, sin: [] }, 0],
    [{ ...base, sin: ["Cebolla"] }, 0],
    [{ ...base, sin: "Cebolla" }, 1], // no es lista
    [{ ...base, sin: [""] }, 1], // nombre vacío
    [{ ...base, sin: [5] }, 1], // no es texto
    [{ ...base, sin: ["Cebolla", "Cebolla"] }, 1], // repetido
    [{ ...base, extras: ["x".repeat(60)] }, 0],
    [{ ...base, extras: ["x".repeat(61)] }, 1],
    [{ ...base, extras: Array.from({ length: 10 }, (_, i) => `E${i}`) }, 0],
    [{ ...base, extras: Array.from({ length: 11 }, (_, i) => `E${i}`) }, 1],
  ])("%j produce %i error(es)", (item, n) => {
    expect(validarItems([item])).toHaveLength(n);
  });
});
