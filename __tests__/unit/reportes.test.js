// Pruebas de unidad (caja blanca) del reporte de ventas.
import { diaLocal, rangoFechas, resumirVentas } from "@/lib/reportes";

describe("diaLocal (zona horaria de CDMX, UTC-6)", () => {
  test("una venta a las 23:30 de CDMX cuenta en ese día, aunque en UTC ya sea el siguiente", () => {
    expect(diaLocal("2026-12-02T05:30:00Z")).toBe("2026-12-01");
  });
  test("una venta a las 00:10 de CDMX cuenta en el día nuevo", () => {
    expect(diaLocal("2026-12-02T06:10:00Z")).toBe("2026-12-02");
  });
});

describe("rangoFechas", () => {
  test("un solo día abarca de las 00:00 a las 24:00 hora local", () => {
    const { inicio, fin } = rangoFechas("2026-12-01", "2026-12-01");
    expect(inicio.toISOString()).toBe("2026-12-01T06:00:00.000Z");
    expect(fin.toISOString()).toBe("2026-12-02T06:00:00.000Z");
  });
  test.each([
    ["2026-12-05", "2026-12-01", "mayor"],
    ["2026/12/01", "2026-12-01", "formato"],
    ["2026-02-30", "2026-03-01", "formato"],
    ["", "", "formato"],
    ["2025-01-01", "2026-12-31", "366"],
  ])("rechaza %s a %s", (d, h, msg) => {
    expect(rangoFechas(d, h).error).toContain(msg);
  });
  test("acepta un periodo de exactamente 366 días (límite)", () => {
    expect(rangoFechas("2028-01-01", "2028-12-31").error).toBeUndefined();
  });
});

describe("resumirVentas", () => {
  const pedidos = [
    { total: 210, formaPago: "efectivo", createdAt: "2026-12-01T18:00:00Z" },
    { total: 85.5, formaPago: "tarjeta", createdAt: "2026-12-01T20:00:00Z" },
    { total: 0.1, formaPago: "transferencia", createdAt: "2026-12-03T17:00:00Z" },
    { total: 0.2, formaPago: "transferencia", createdAt: "2026-12-03T18:00:00Z" },
  ];

  test("suma el periodo, por forma de pago y por día en orden", () => {
    const r = resumirVentas(pedidos);
    expect(r.pedidos).toBe(4);
    expect(r.total).toBe(295.8);
    expect(r.porFormaPago).toEqual({ efectivo: 210, tarjeta: 85.5, transferencia: 0.3 });
    expect(r.porDia.map((d) => [d.dia, d.pedidos, d.total])).toEqual([
      ["2026-12-01", 2, 295.5],
      ["2026-12-03", 2, 0.3],
    ]);
  });

  test("sin pedidos devuelve ceros", () => {
    expect(resumirVentas([])).toEqual({
      pedidos: 0,
      total: 0,
      porFormaPago: { efectivo: 0, tarjeta: 0, transferencia: 0 },
      porDia: [],
    });
  });
});
