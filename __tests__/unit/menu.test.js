// Pruebas de unidad del catálogo (datos que carga el seed).
import { MENU } from "@/data/menu";
import { CATEGORIAS } from "@/lib/constantes";
import { calcularPedido } from "@/lib/pedidos";
import { minutosDesde, semaforo } from "@/lib/tiempo";

const nombres = MENU.map((p) => p.nombre);

test("no hay productos repetidos", () => {
  expect(new Set(nombres).size).toBe(nombres.length);
});

test("la Hamburguesa BBQ ya no está y se agregó la de Atún", () => {
  expect(nombres).not.toContain("Hamburguesa BBQ");
  expect(nombres).toContain("Hamburguesa de Atún");
});

test.each(["Hamburguesa con Tocino", "Hamburguesa Hawaiana", "Hamburguesa de Pollo", "Hamburguesa Doble", "Hamburguesa Especial"])(
  "existe la variante %s",
  (n) => expect(nombres).toContain(n)
);

test.each(["Papas a la francesa", "Papas especiales", "Papas curly"])("existen las %s", (n) => {
  expect(nombres).toContain(n);
});

test("cada producto tiene categoría válida, precio positivo y extras sin precios negativos ni repetidos", () => {
  for (const p of MENU) {
    expect(CATEGORIAS).toContain(p.categoria);
    expect(p.precio).toBeGreaterThan(0);
    const extras = p.extras || [];
    expect(extras.every((e) => e.precio >= 0)).toBe(true);
    expect(new Set(extras.map((e) => e.nombre)).size).toBe(extras.length);
    expect(new Set(p.ingredientes || []).size).toBe((p.ingredientes || []).length);
  }
});

test("las hamburguesas permiten elegir chiles sin costo", () => {
  const clasica = MENU.find((p) => p.nombre === "Hamburguesa Clásica");
  const catalogo = [{ ...clasica, _id: "c1" }];
  const { total } = calcularPedido(
    [{ productoId: "c1", cantidad: 1, extras: ["Chiles toreados", "Chiles en vinagre", "Chipotle"] }],
    catalogo
  );
  expect(total).toBe(85);
});

test("los precios del caso CP-21 no cambian (2 Clásicas + papas + refresco = $240)", () => {
  const precio = (n) => MENU.find((p) => p.nombre === n).precio;
  expect(2 * precio("Hamburguesa Clásica") + precio("Papas a la francesa") + precio("Refresco 600 ml")).toBe(240);
});

describe("tiempo de espera", () => {
  const t0 = new Date("2026-12-07T18:00:00Z");
  test("minutos completos transcurridos", () => {
    expect(minutosDesde(t0, t0.getTime() + 9.9 * 60000)).toBe(9);
    expect(minutosDesde(t0, t0.getTime() - 5000)).toBe(0); // reloj desfasado: nunca negativo
    expect(minutosDesde(t0, 0)).toBeNull();
  });
  test.each([
    [null, "a_tiempo"],
    [0, "a_tiempo"],
    [9, "a_tiempo"],
    [10, "demorado"],
    [19, "demorado"],
    [20, "urgente"],
  ])("%s min → %s", (m, esperado) => {
    expect(semaforo(m)).toBe(esperado);
  });
});
