import { sesionDesdeRequest } from "@/lib/auth";

export async function GET(request) {
  const sesion = sesionDesdeRequest(request);
  if (!sesion) return Response.json({ error: "No has iniciado sesión" }, { status: 401 });
  return Response.json({ usuario: sesion.usuario, rol: sesion.rol });
}
