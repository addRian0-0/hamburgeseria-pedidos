// Carga el menú, crea los índices y los usuarios iniciales.
// Desarrollo:  npm run seed        (lee .env.local)
// Producción:  npm run seed:prod   (lee .env.production.local y exige contraseñas seguras)
import { config } from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Producto from "../src/models/Producto.js";
import Usuario from "../src/models/Usuario.js";
import Pedido from "../src/models/Pedido.js";
import { MENU } from "../src/data/menu.js";

const produccion = process.argv.includes("--produccion");
config({ path: produccion ? ".env.production.local" : ".env.local", quiet: true });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error(`Falta MONGODB_URI en ${produccion ? ".env.production.local" : ".env.local"}`);
  process.exit(1);
}

const usuarios = [
  { usuario: "admin", nombre: "Administrador", rol: "admin", password: process.env.SEED_ADMIN_PASSWORD || "admin123" },
  { usuario: "cocinero", nombre: "Cocinero", rol: "cocinero", password: process.env.SEED_COCINERO_PASSWORD || "cocina123" },
];

if (produccion) {
  const debiles = usuarios.filter((u) => u.password.length < 10 || ["admin123", "cocina123"].includes(u.password));
  if (debiles.length) {
    console.error(
      `Contraseña insegura para: ${debiles.map((u) => u.usuario).join(", ")}.\n` +
        "En producción define SEED_ADMIN_PASSWORD y SEED_COCINERO_PASSWORD con 10 caracteres o más."
    );
    process.exit(1);
  }
}

await mongoose.connect(uri);

await Promise.all([Producto.syncIndexes(), Usuario.syncIndexes(), Pedido.syncIndexes()]);
console.log("Índices creados");

for (const p of MENU) {
  const datos = { ingredientes: [], extras: [], descripcion: "", disponible: true, ...p };
  await Producto.updateOne({ nombre: p.nombre }, { $set: datos }, { upsert: true });
}
// Los productos que ya no están en el menú se ocultan (no se borran: siguen en el historial)
const ocultos = await Producto.updateMany({ nombre: { $nin: MENU.map((p) => p.nombre) } }, { $set: { disponible: false } });
console.log(`Productos cargados: ${MENU.length}${ocultos.modifiedCount ? ` (ocultados ${ocultos.modifiedCount} que ya no están en el menú)` : ""}`);

for (const u of usuarios) {
  const existe = await Usuario.findOne({ usuario: u.usuario });
  if (existe) {
    console.log(`Usuario "${u.usuario}" ya existe, no se modifica (usa npm run cambiar-password)`);
    continue;
  }
  await Usuario.create({ usuario: u.usuario, nombre: u.nombre, rol: u.rol, passwordHash: await bcrypt.hash(u.password, 10) });
  console.log(`Usuario creado: ${u.usuario} (${u.rol})`);
}

await mongoose.disconnect();
