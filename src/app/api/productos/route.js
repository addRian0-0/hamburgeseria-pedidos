import { conectarDB } from "@/lib/db";
import Producto from "@/models/Producto";
import { exigirRol } from "@/lib/auth";
import { responderError } from "@/lib/respuestas";

export async function GET(request) {
  const { error } = exigirRol(request, ["admin", "cocinero"]);
  if (error) return error;
  try {
    await conectarDB();
    const productos = await Producto.find({ disponible: true }).sort({ categoria: 1, nombre: 1 }).lean();
    return Response.json(productos);
  } catch (err) {
    return responderError(err);
  }
}
