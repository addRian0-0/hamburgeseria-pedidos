import { ErrorNegocio } from "./servicioPedidos.js";

/** Convierte cualquier error en una respuesta JSON sin filtrar detalles internos. */
export function responderError(err) {
  if (err instanceof ErrorNegocio) {
    return Response.json({ error: err.message }, { status: err.status });
  }
  console.error(err);
  return Response.json({ error: "Error interno del servidor" }, { status: 500 });
}

export async function leerJSON(request) {
  try {
    return await request.json();
  } catch {
    throw new ErrorNegocio("El cuerpo de la petición no es JSON válido");
  }
}
