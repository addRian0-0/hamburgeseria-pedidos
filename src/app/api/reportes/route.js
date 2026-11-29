import { conectarDB } from "@/lib/db";
import { exigirRol } from "@/lib/auth";
import { reporteVentas } from "@/lib/servicioPedidos";
import { responderError } from "@/lib/respuestas";

// GET /api/reportes?desde=2026-12-01&hasta=2026-12-07   (solo administrador)
export async function GET(request) {
  const { error } = exigirRol(request, ["admin"]);
  if (error) return error;
  try {
    const p = request.nextUrl.searchParams;
    await conectarDB();
    return Response.json(await reporteVentas({ desde: p.get("desde") || "", hasta: p.get("hasta") || "" }));
  } catch (err) {
    return responderError(err);
  }
}
