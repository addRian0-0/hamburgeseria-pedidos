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

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={entrar} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-center text-2xl font-bold">🍔 Hamburguesería</h1>
        <p className="text-center text-sm text-stone-500">Inicia sesión para continuar</p>
        <label className="block">
          <span className="text-sm font-medium">Usuario</span>
          <input data-testid="usuario" className="mt-1 w-full rounded border px-3 py-2" value={usuario}
            onChange={(e) => setUsuario(e.target.value)} autoComplete="username" required />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Contraseña</span>
          <input data-testid="password" type="password" className="mt-1 w-full rounded border px-3 py-2" value={password}
            onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p role="alert" className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button disabled={cargando} className="w-full rounded bg-amber-600 py-2 font-semibold text-white hover:bg-amber-700 disabled:opacity-50">
          {cargando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
