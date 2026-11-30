// Pruebas de unidad (caja blanca) del carrito del administrador.
import { agregarProducto, aItemsAPI, alternar, cambiarCantidad, esPersonalizable, precioLinea } from "@/lib/carrito";

const burger = { _id: "h1", precio: 85, ingredientes: ["Cebolla"], extras: [{ nombre: "Tocino", precio: 20 }] };
const refresco = { _id: "r1", precio: 30 };

test("un producto personalizable crea una línea nueva en cada clic", () => {
  let l = agregarProducto([], burger, 1);
  l = agregarProducto(l, burger, 2);
  expect(l).toHaveLength(2);
});

test("un producto sin opciones suma cantidad en la misma línea", () => {
  let l = agregarProducto([], refresco, 1);
  l = agregarProducto(l, refresco, 2);
  expect(l).toHaveLength(1);
  expect(l[0].cantidad).toBe(2);
});

test("bajar la cantidad a 0 elimina la línea", () => {
  const l = cambiarCantidad(agregarProducto([], refresco, 1), 1, -1);
  expect(l).toEqual([]);
});

test("la cantidad no pasa de 50", () => {
  const l = cambiarCantidad(agregarProducto([], refresco, 1), 1, 100);
  expect(l[0].cantidad).toBe(50);
});

test("alternar agrega y quita el ingrediente de la lista", () => {
  let l = agregarProducto([], burger, 1);
  l = alternar(l, 1, "sin", "Cebolla");
  expect(l[0].sin).toEqual(["Cebolla"]);
  l = alternar(l, 1, "sin", "Cebolla");
  expect(l[0].sin).toEqual([]);
});

test("cambiar una línea no afecta a las demás del mismo producto", () => {
  let l = agregarProducto(agregarProducto([], burger, 1), burger, 2);
  l = alternar(l, 2, "extras", "Tocino");
  expect(l[0].extras).toEqual([]);
  expect(l[1].extras).toEqual(["Tocino"]);
});

test("precioLinea suma los extras elegidos", () => {
  const l = alternar(agregarProducto([], burger, 1), 1, "extras", "Tocino");
  expect(precioLinea(l[0], burger)).toBe(105);
  expect(precioLinea(l[0], undefined)).toBe(0);
});

test("esPersonalizable", () => {
  expect(esPersonalizable(burger)).toBe(true);
  expect(esPersonalizable(refresco)).toBe(false);
});

test("aItemsAPI manda solo lo necesario, sin precios", () => {
  const l = alternar(agregarProducto([], burger, 1), 1, "sin", "Cebolla");
  expect(aItemsAPI(l)).toEqual([{ productoId: "h1", cantidad: 1, sin: ["Cebolla"], extras: [], notas: "" }]);
});
