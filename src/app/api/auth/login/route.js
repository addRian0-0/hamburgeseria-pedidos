import { NextResponse } from "next/server";
import { conectarDB } from "@/lib/db";
import Usuario from "@/models/Usuario";
import { COOKIE_SESION, compararPassword, firmarToken, opcionesCookie } from "@/lib/auth";
import { leerJSON, responderError } from "@/lib/respuestas";

export async function POST(request) {
  try {
    const { usuario, password } = await leerJSON(request);
    if (typeof usuario !== "string" || typeof password !== "string" || !usuario || !password) {
      return NextResponse.json({ error: "Usuario y contraseña son obligatorios" }, { status: 400 });
    }
    await conectarDB();
    const u = await Usuario.findOne({ usuario: usuario.trim().toLowerCase(), activo: true });
    // Mismo mensaje si no existe o si la contraseña falla, para no revelar usuarios
    if (!u || !(await compararPassword(password, u.passwordHash))) {
      return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 });
    }
    const res = NextResponse.json({ usuario: u.usuario, nombre: u.nombre, rol: u.rol });
    res.cookies.set(COOKIE_SESION, firmarToken(u), opcionesCookie);
    return res;
  } catch (err) {
    return responderError(err);
  }
}
