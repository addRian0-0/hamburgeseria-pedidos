// MENÚ CON PRECIOS SIMULADOS.
// - ingredientes: lo que lleva el producto; el cliente puede pedir que se QUITEN (sin costo).
// - extras: lo que se puede AGREGAR. Precio 0 = sin costo (por ejemplo, los chiles).
// Si cambias algo aquí, vuelve a correr "npm run seed".

// Lo que lleva una hamburguesa: verduras, queso y aderezos (catsup, mayonesa, mostaza)
const BASE = ["Queso americano", "Lechuga", "Jitomate", "Cebolla", "Pepinillos", "Catsup", "Mayonesa", "Mostaza"];

// Chiles a elegir, sin costo
const CHILES = [
  { nombre: "Chiles en vinagre", precio: 0 },
  { nombre: "Chiles toreados", precio: 0 },
  { nombre: "Chipotle", precio: 0 },
];

const EXTRAS_HAMBURGUESA = [
  ...CHILES,
  { nombre: "Queso extra", precio: 15 },
  { nombre: "Tocino", precio: 20 },
  { nombre: "Carne extra", precio: 35 },
  { nombre: "Aguacate", precio: 15 },
  { nombre: "Cebolla caramelizada", precio: 12 },
  { nombre: "Champiñones", precio: 15 },
];

const sinCarneExtra = EXTRAS_HAMBURGUESA.filter((e) => e.nombre !== "Carne extra");

export const MENU = [
  // ---------- Hamburguesas: una base con variantes ----------
  {
    nombre: "Hamburguesa Clásica", categoria: "hamburguesa", precio: 85,
    descripcion: "Carne de res a la plancha con queso, verduras y aderezos",
    ingredientes: BASE, extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa con Tocino", categoria: "hamburguesa", precio: 105,
    descripcion: "La clásica con tocino crujiente",
    ingredientes: [...BASE, "Tocino"], extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa Hawaiana", categoria: "hamburguesa", precio: 105,
    descripcion: "Piña asada, jamón y queso manchego",
    ingredientes: ["Piña asada", "Jamón", "Queso manchego", "Lechuga", "Jitomate", "Catsup", "Mayonesa", "Mostaza"],
    extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa de Pollo", categoria: "hamburguesa", precio: 95,
    descripcion: "Pechuga empanizada en lugar de carne de res",
    ingredientes: ["Queso americano", "Lechuga", "Jitomate", "Cebolla", "Catsup", "Mayonesa", "Mostaza"],
    extras: sinCarneExtra,
  },
  {
    nombre: "Hamburguesa de Atún", categoria: "hamburguesa", precio: 100,
    descripcion: "Medallón de atún a la plancha con aderezo de chipotle",
    ingredientes: ["Lechuga", "Jitomate", "Cebolla", "Pepinillos", "Mayonesa", "Aderezo de chipotle"],
    extras: sinCarneExtra,
  },
  {
    nombre: "Hamburguesa Doble", categoria: "hamburguesa", precio: 120,
    descripcion: "Doble carne y doble queso",
    ingredientes: BASE, extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa Especial", categoria: "hamburguesa", precio: 140,
    descripcion: "Doble carne, tocino, jamón, aguacate y queso manchego",
    ingredientes: [...BASE, "Tocino", "Jamón", "Aguacate", "Queso manchego"],
    extras: EXTRAS_HAMBURGUESA,
  },

  // ---------- Papas fritas y complementos ----------
  {
    nombre: "Papas a la francesa", categoria: "complemento", precio: 40,
    ingredientes: ["Sal"],
    extras: [{ nombre: "Queso cheddar", precio: 15 }, { nombre: "Tocino", precio: 20 }, { nombre: "Chili con carne", precio: 25 }],
  },
  {
    nombre: "Papas especiales", categoria: "complemento", precio: 65,
    descripcion: "Bañadas en queso cheddar con tocino y jalapeños",
    ingredientes: ["Queso cheddar", "Tocino", "Jalapeños", "Sal"],
    extras: [{ nombre: "Chili con carne", precio: 25 }, { nombre: "Queso extra", precio: 15 }],
  },
  {
    nombre: "Papas curly", categoria: "complemento", precio: 50,
    descripcion: "Papas en espiral sazonadas",
    ingredientes: ["Sal", "Paprika"],
    extras: [{ nombre: "Queso cheddar", precio: 15 }, { nombre: "Tocino", precio: 20 }],
  },
  {
    nombre: "Aros de cebolla", categoria: "complemento", precio: 50,
    extras: [{ nombre: "Aderezo ranch", precio: 10 }, { nombre: "Salsa BBQ", precio: 10 }],
  },

  // ---------- Bebidas ----------
  { nombre: "Refresco 600 ml", categoria: "bebida", precio: 30, ingredientes: ["Hielo"] },
  { nombre: "Agua de sabor 1 L", categoria: "bebida", precio: 35, ingredientes: ["Hielo"] },
  {
    nombre: "Malteada", categoria: "bebida", precio: 60,
    ingredientes: ["Crema batida", "Cereza"],
    extras: [{ nombre: "Chispas de chocolate", precio: 10 }, { nombre: "Galleta", precio: 12 }],
  },
];
