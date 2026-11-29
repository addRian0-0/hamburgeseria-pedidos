import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const COOKIE_SESION = "sesion";
const DURACION = "12h"; // un turno de trabajo

function secreto() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET falta o tiene menos de 32 caracteres");
  return s;
}

export function hashPassword(plano) {
  return bcrypt.hash(plano, 10);
}

export function compararPassword(plano, hash) {
  return bcrypt.compare(plano, hash);
}

export function firmarToken(usuario) {
  return jwt.sign(
    { sub: String(usuario._id), usuario: usuario.usuario, rol: usuario.rol },
    secreto(),
    { expiresIn: DURACION }
  );
}

/** Devuelve el payload del token o null si es inválido o expiró. */
export function verificarToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, secreto());
  } catch {
    return null;
  }
}

/** Lee la sesión desde la cookie de una petición de la API. */
export function sesionDesdeRequest(request) {
  return verificarToken(request.cookies.get(COOKIE_SESION)?.value);
}

/**
 * Comprueba que haya sesión y que el rol esté permitido.
 * Devuelve { sesion } o { error: Response } para regresarlo directo.
 */
export function exigirRol(request, rolesPermitidos) {
  const sesion = sesionDesdeRequest(request);
  if (!sesion) {
    return { error: Response.json({ error: "No has iniciado sesión" }, { status: 401 }) };
  }
  if (!rolesPermitidos.includes(sesion.rol)) {
    return { error: Response.json({ error: "No tienes permiso para esta acción" }, { status: 403 }) };
  }
  return { sesion };
}

export const opcionesCookie = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 12,
};
