"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Encabezado({ titulo, usuario, enlace }) {
  const router = useRouter();
  async function salir() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 bg-stone-900 px-4 py-3 text-white">
      <h1 className="text-lg font-bold">🍔 {titulo}</h1>
      <div className="flex items-center gap-3 text-sm">
        {enlace && (
          <Link href={enlace.href} className="rounded bg-amber-600 px-3 py-1 hover:bg-amber-700">{enlace.texto}</Link>
        )}
        <span>{usuario}</span>
        <button onClick={salir} className="rounded bg-stone-700 px-3 py-1 hover:bg-stone-600">Cerrar sesión</button>
      </div>
    </header>
  );
}
