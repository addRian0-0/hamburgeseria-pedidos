import { conectarDB } from "@/lib/db";
import { exigirRol } from "@/lib/auth";
import { ESTADOS } from "@/lib/constantes";
import { crearPedido, listarPedidos } from "@/lib/servicioPedidos";
import { leerJSON, responderError } from "@/lib/respuestas";

// GET /api/pedidos?estado=pendiente,en_preparacion
export async function GET(request) {
  const { error } = exigirRol(request, ["admin", "cocinero"]);
  if (error) return error;
  try {
    const param = request.nextUrl.searchParams.get("estado");
    const estados = param ? param.split(",").filter((e) => ESTADOS.includes(e)) : [];
    await conectarDB();
    return Response.json(await listarPedidos({ estados }));
  } catch (err) {
    return responderError(err);
  }
}

// POST /api/pedidos  { items: [{productoId, cantidad, notas}], formaPago, cliente }
export async function POST(request) {
  const { sesion, error } = exigirRol(request, ["admin"]);
  if (error) return error;
  try {
    const datos = await leerJSON(request);
    await conectarDB();
    const pedido = await crearPedido(datos, sesion);
    return Response.json(pedido, { status: 201 });
  } catch (err) {
    return responderError(err);
  }
}
