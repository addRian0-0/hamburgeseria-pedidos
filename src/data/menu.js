// MENÚ CON PRECIOS SIMULADOS (aprobado para la revisión).
// - ingredientes: los que el cliente puede pedir que se QUITEN (sin costo).
// - extras: los que se pueden AGREGAR, cada uno con su precio.
// Si cambias algo aquí, vuelve a correr "npm run seed".

const EXTRAS_HAMBURGUESA = [
  { nombre: "Queso extra", precio: 15 },
  { nombre: "Tocino", precio: 20 },
  { nombre: "Carne extra", precio: 35 },
  { nombre: "Aguacate", precio: 15 },
  { nombre: "Jalapeños", precio: 10 },
  { nombre: "Cebolla caramelizada", precio: 12 },
  { nombre: "Champiñones", precio: 15 },
];

export const MENU = [
  {
    nombre: "Hamburguesa Clásica", categoria: "hamburguesa", precio: 85,
    descripcion: "Carne de res, queso americano, lechuga, jitomate y cebolla",
    ingredientes: ["Queso americano", "Lechuga", "Jitomate", "Cebolla", "Pepinillos", "Catsup", "Mostaza", "Mayonesa"],
    extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa Doble", categoria: "hamburguesa", precio: 120,
    descripcion: "Doble carne y doble queso",
    ingredientes: ["Queso americano", "Lechuga", "Jitomate", "Cebolla", "Pepinillos", "Catsup", "Mostaza", "Mayonesa"],
    extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa BBQ", categoria: "hamburguesa", precio: 110,
    descripcion: "Tocino, aros de cebolla y salsa BBQ",
    ingredientes: ["Queso cheddar", "Tocino", "Aros de cebolla", "Salsa BBQ", "Lechuga"],
    extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa Hawaiana", categoria: "hamburguesa", precio: 105,
    descripcion: "Piña asada, jamón y queso",
    ingredientes: ["Piña asada", "Jamón", "Queso manchego", "Lechuga", "Jitomate", "Mayonesa"],
    extras: EXTRAS_HAMBURGUESA,
  },
  {
    nombre: "Hamburguesa de Pollo", categoria: "hamburguesa", precio: 95,
    descripcion: "Pechuga empanizada, lechuga y mayonesa",
    ingredientes: ["Queso americano", "Lechuga", "Jitomate", "Mayonesa"],
    extras: EXTRAS_HAMBURGUESA.filter((e) => e.nombre !== "Carne extra"),
  },
  {
    nombre: "Papas a la francesa", categoria: "complemento", precio: 40,
    ingredientes: ["Sal"],
    extras: [{ nombre: "Queso cheddar", precio: 15 }, { nombre: "Tocino", precio: 20 }, { nombre: "Chili con carne", precio: 25 }],
  },
  {
    nombre: "Papas gajo", categoria: "complemento", precio: 45,
    ingredientes: ["Sal", "Paprika"],
    extras: [{ nombre: "Queso cheddar", precio: 15 }, { nombre: "Tocino", precio: 20 }],
  },
  {
    nombre: "Aros de cebolla", categoria: "complemento", precio: 50,
    extras: [{ nombre: "Aderezo ranch", precio: 10 }, { nombre: "Salsa BBQ", precio: 10 }],
  },
  { nombre: "Refresco 600 ml", categoria: "bebida", precio: 30, ingredientes: ["Hielo"] },
  { nombre: "Agua de sabor 1 L", categoria: "bebida", precio: 35, ingredientes: ["Hielo"] },
  {
    nombre: "Malteada", categoria: "bebida", precio: 60,
    ingredientes: ["Crema batida", "Cereza"],
    extras: [{ nombre: "Chispas de chocolate", precio: 10 }, { nombre: "Galleta", precio: 12 }],
  },
];
