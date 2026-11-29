// Pruebas de unidad y de seguridad del manejo de sesiones.
import jwt from "jsonwebtoken";
import { compararPassword, exigirRol, firmarToken, hashPassword, verificarToken } from "@/lib/auth";

const SECRETO = "secreto-de-pruebas-con-mas-de-32-caracteres";

beforeAll(() => {
  process.env.JWT_SECRET = SECRETO;
});

const reqCon = (token) => ({ cookies: { get: () => (token ? { value: token } : undefined) } });

describe("contraseñas", () => {
  test("el hash no es la contraseña en texto plano y se puede verificar", async () => {
    const hash = await hashPassword("cocina123");
    expect(hash).not.toBe("cocina123");
    expect(await compararPassword("cocina123", hash)).toBe(true);
    expect(await compararPassword("otra", hash)).toBe(false);
  });
});

describe("tokens JWT", () => {
  test("un token válido conserva usuario y rol", () => {
    const token = firmarToken({ _id: "123", usuario: "admin", rol: "admin" });
    expect(verificarToken(token)).toMatchObject({ sub: "123", usuario: "admin", rol: "admin" });
  });

  test("rechaza un token alterado", () => {
    const token = firmarToken({ _id: "1", usuario: "cocinero", rol: "cocinero" });
    const [h, , f] = token.split(".");
    const payloadFalso = Buffer.from(JSON.stringify({ sub: "1", usuario: "cocinero", rol: "admin" })).toString("base64url");
    expect(verificarToken(`${h}.${payloadFalso}.${f}`)).toBeNull();
  });

  test("rechaza un token firmado con otro secreto", () => {
    const token = jwt.sign({ rol: "admin" }, "otro-secreto-cualquiera-de-32-caracteres!!");
    expect(verificarToken(token)).toBeNull();
  });

  test("rechaza un token expirado", () => {
    const token = jwt.sign({ rol: "admin", exp: Math.floor(Date.now() / 1000) - 10 }, SECRETO);
    expect(verificarToken(token)).toBeNull();
  });

  test("falla si JWT_SECRET es demasiado corto", () => {
    process.env.JWT_SECRET = "corto";
    expect(() => firmarToken({ _id: "1", usuario: "a", rol: "admin" })).toThrow();
    process.env.JWT_SECRET = SECRETO;
  });
});

describe("exigirRol", () => {
  test("sin sesión responde 401", () => {
    expect(exigirRol(reqCon(null), ["admin"]).error.status).toBe(401);
  });

  test("el cocinero no puede usar rutas de administrador (403)", () => {
    const token = firmarToken({ _id: "1", usuario: "cocinero", rol: "cocinero" });
    expect(exigirRol(reqCon(token), ["admin"]).error.status).toBe(403);
  });

  test("el administrador sí puede", () => {
    const token = firmarToken({ _id: "1", usuario: "admin", rol: "admin" });
    expect(exigirRol(reqCon(token), ["admin"]).sesion.rol).toBe("admin");
  });
});
