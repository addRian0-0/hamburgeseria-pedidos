// Tiempo de espera de un pedido, para los paneles.

/** Minutos completos transcurridos desde `fecha` hasta `ahora` (ms). null si aún no hay reloj. */
export function minutosDesde(fecha, ahora) {
  if (!ahora) return null;
  return Math.max(0, Math.floor((ahora - new Date(fecha).getTime()) / 60000));
}

/** Color del semáforo de espera: a tiempo (< 10 min), demorado (10 a 19) o urgente (20 o más). */
export function semaforo(minutos) {
  if (minutos === null || minutos < 10) return "a_tiempo";
  if (minutos < 20) return "demorado";
  return "urgente";
}
