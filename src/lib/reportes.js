import { FORMAS_PAGO, MAX_DIAS_REPORTE, OFFSET_ZONA, ZONA_HORARIA } from "./constantes.js";
import { redondear } from "./pedidos.js";

const FORMATO_DIA = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_HORARIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Día local del negocio (AAAA-MM-DD) de una fecha. */
export function diaLocal(fecha) {
  return FORMATO_DIA.format(new Date(fecha));
}

const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function esFechaReal(texto) {
  if (!RE_FECHA.test(texto)) return false;
  const d = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texto;
}

/**
 * Convierte "desde" y "hasta" (AAAA-MM-DD, hora local) en un rango UTC
 * [inicio, fin) para consultar la base de datos.
 * Devuelve { inicio, fin } o { error }.
 */
export function rangoFechas(desde, hasta) {
  if (!esFechaReal(desde) || !esFechaReal(hasta)) {
    return { error: "Las fechas deben tener el formato AAAA-MM-DD" };
  }
  if (desde > hasta) return { error: "La fecha inicial no puede ser mayor que la final" };
  const inicio = new Date(`${desde}T00:00:00${OFFSET_ZONA}`);
  const fin = new Date(new Date(`${hasta}T00:00:00${OFFSET_ZONA}`).getTime() + 24 * 60 * 60 * 1000);
  const dias = Math.round((fin - inicio) / (24 * 60 * 60 * 1000));
  if (dias > MAX_DIAS_REPORTE) return { error: `El periodo no puede ser mayor a ${MAX_DIAS_REPORTE} días` };
  return { inicio, fin };
}

function porFormaVacio() {
  return Object.fromEntries(FORMAS_PAGO.map((f) => [f, 0]));
}

/**
 * Resume una lista de pedidos entregados: total del periodo, número de
 * pedidos, total por forma de pago y desglose por día (orden cronológico).
 */
export function resumirVentas(pedidos) {
  const dias = new Map();
  const porFormaPago = porFormaVacio();
  let total = 0;

  for (const p of pedidos) {
    const dia = diaLocal(p.createdAt);
    if (!dias.has(dia)) dias.set(dia, { dia, pedidos: 0, total: 0, porFormaPago: porFormaVacio() });
    const d = dias.get(dia);
    d.pedidos += 1;
    d.total = redondear(d.total + p.total);
    d.porFormaPago[p.formaPago] = redondear((d.porFormaPago[p.formaPago] || 0) + p.total);
    porFormaPago[p.formaPago] = redondear((porFormaPago[p.formaPago] || 0) + p.total);
    total = redondear(total + p.total);
  }

  return {
    pedidos: pedidos.length,
    total,
    porFormaPago,
    porDia: [...dias.values()].sort((a, b) => a.dia.localeCompare(b.dia)),
  };
}
