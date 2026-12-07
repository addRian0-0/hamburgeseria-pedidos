"use client";
import { useEffect, useState } from "react";

/** Hora actual (ms) que se actualiza cada `intervaloMs`. Empieza en 0 hasta que corre en el navegador. */
export function useAhora(intervaloMs = 30000) {
  const [ahora, setAhora] = useState(0);
  useEffect(() => {
    const tick = () => setAhora(Date.now());
    const primera = setTimeout(tick, 0);
    const id = setInterval(tick, intervaloMs);
    return () => {
      clearTimeout(primera);
      clearInterval(id);
    };
  }, [intervaloMs]);
  return ahora;
}
