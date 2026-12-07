"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, password }),
      });
      const datos = await res.json();
      if (!res.ok) throw new Error(datos.error || "No se pudo iniciar sesión");
      router.push(datos.rol === "admin" ? "/admin" : "/cocina");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  const campo =
    "mt-1 w-full rounded-md border-2 border-tinta bg-white px-4 py-3 text-lg outline-none transition focus:border-tomate";

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={entrar} className="w-full max-w-sm space-y-5 rounded-md border-2 border-tinta bg-recibo p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-tomate">Hamburguesería</p>
          <h1 className="font-display text-4xl uppercase leading-none">Inicia sesión</h1>
          <p className="mt-2 text-sm text-tinta/60">Inicia sesión para continuar</p>
        </div>
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-wider">Usuario</span>
          <input data-testid="usuario" className={campo} value={usuario}
            onChange={(e) => setUsuario(e.target.value)} autoComplete="username" required />
        </label>
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-wider">Contraseña</span>
          <input data-testid="password" type="password" className={campo} value={password}
            onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && (
          <p role="alert" className="rounded border-2 border-tomate bg-tomate/10 px-4 py-2 text-sm font-semibold text-tomate">
            {error}
          </p>
        )}
        <button disabled={cargando}
          className="w-full rounded-md border-2 border-tinta bg-mostaza py-3 font-display text-lg uppercase tracking-wide hover:bg-[#e5a90f] disabled:opacity-50">
          {cargando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
