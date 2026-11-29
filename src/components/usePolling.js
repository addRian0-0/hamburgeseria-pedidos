"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Consulta `url` cada `intervaloMs` milisegundos.
 * Se usa polling porque Vercel no mantiene WebSockets abiertos.
 */
export function usePolling(url, intervaloMs = 5000) {
  const router = useRouter();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  const recargar = useCallback(async () => {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.status === 401) {
        router.replace("/"); // la sesión expiró
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Error al cargar");
      setDatos(json);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [url, router]);

  useEffect(() => {
    const primera = setTimeout(recargar, 0);
    const id = setInterval(recargar, intervaloMs);
    return () => {
      clearTimeout(primera);
      clearInterval(id);
    };
  }, [recargar, intervaloMs]);

  return { datos, error, recargar };
}
