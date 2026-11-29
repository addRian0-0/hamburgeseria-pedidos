import { conectarDB } from "@/lib/db";
import { exigirRol } from "@/lib/auth";
import { cambiarEstado } from "@/lib/servicioPedidos";
import { leerJSON, responderError } from "@/lib/respuestas";

// PATCH /api/pedidos/:id/estado  { estado: "listo" }
export async function PATCH(request, { params }) {
  const { sesion, error } = exigirRol(request, ["admin", "cocinero"]);
  if (error) return error;
  try {
    const { id } = await params;
    const { estado } = await leerJSON(request);
    await conectarDB();
    return Response.json(await cambiarEstado(id, estado, sesion));
  } catch (err) {
    return responderError(err);
  }
}
