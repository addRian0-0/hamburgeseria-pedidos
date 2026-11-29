import mongoose from "mongoose";
import { conectarDB } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/salud: comprueba que la app y la base de datos responden.
// No revela datos internos; sirve para verificar el despliegue.
export async function GET() {
  try {
    await conectarDB();
    await mongoose.connection.db.admin().ping();
    return Response.json({ ok: true, baseDeDatos: "conectada" });
  } catch {
    return Response.json({ ok: false, baseDeDatos: "sin conexión" }, { status: 503 });
  }
}
