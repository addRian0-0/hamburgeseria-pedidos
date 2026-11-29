import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_SESION, verificarToken } from "./auth.js";

/** Para páginas del servidor: exige sesión con el rol indicado o redirige al login. */
export async function exigirSesionPagina(rol) {
  const token = (await cookies()).get(COOKIE_SESION)?.value;
  const sesion = verificarToken(token);
  if (!sesion) redirect("/");
  if (sesion.rol !== rol) redirect(sesion.rol === "admin" ? "/admin" : "/cocina");
  return sesion;
}
