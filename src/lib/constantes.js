export const ROLES = ["admin", "cocinero"];

export const FORMAS_PAGO = ["efectivo", "tarjeta", "transferencia"];

export const ESTADOS = ["pendiente", "en_preparacion", "listo", "entregado", "cancelado"];

export const CATEGORIAS = ["hamburguesa", "complemento", "bebida", "postre", "extra"];

// Qué cambios de estado están permitidos y qué rol puede hacer cada uno.
export const TRANSICIONES = {
  pendiente: { en_preparacion: ["cocinero"], cancelado: ["admin"] },
  en_preparacion: { listo: ["cocinero"], cancelado: ["admin"] },
  listo: { entregado: ["admin"] },
  entregado: {},
  cancelado: {},
};

export const MAX_CANTIDAD_POR_PRODUCTO = 50;

// Zona horaria del negocio (CDMX no tiene horario de verano desde 2022)
export const ZONA_HORARIA = "America/Mexico_City";
export const OFFSET_ZONA = "-06:00";
export const MAX_DIAS_REPORTE = 366;

// Personalización de cada producto del pedido
export const MAX_EXTRAS_POR_PRODUCTO = 10; // cuántos extras distintos se pueden agregar
