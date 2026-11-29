// Cambia la contraseña de un usuario.
// Uso: npm run cambiar-password -- <usuario> <nueva-contraseña> [--produccion]
import { config } from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Usuario from "../src/models/Usuario.js";

const args = process.argv.slice(2);
const produccion = args.includes("--produccion");
const [usuario, nueva] = args.filter((a) => a !== "--produccion");
config({ path: produccion ? ".env.production.local" : ".env.local", quiet: true });

if (!usuario || !nueva) {
  console.error("Uso: npm run cambiar-password -- <usuario> <nueva-contraseña> [--produccion]");
  process.exit(1);
}
if (nueva.length < 10) {
  console.error("La contraseña debe tener 10 caracteres o más");
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error("Falta MONGODB_URI");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
const r = await Usuario.updateOne({ usuario: usuario.toLowerCase() }, { $set: { passwordHash: await bcrypt.hash(nueva, 10) } });
console.log(r.matchedCount ? `Contraseña de "${usuario}" actualizada` : `No existe el usuario "${usuario}"`);
await mongoose.disconnect();
