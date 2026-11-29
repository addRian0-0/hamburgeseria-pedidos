"use client";
import { useCallback, useEffect, useState } from "react";
import { pesos } from "@/components/api";

const FORMAS = { efectivo: "Efectivo", tarjeta: "Tarjeta", transferencia: "Transferencia" };

function hoyLocal(desfaseDias = 0) {
  const d = new Date(Date.now() + desfaseDias * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(d);
}

function inicioDeMes() {
  return hoyLocal().slice(0, 8) + "01";
}

export default function Reportes() {
  const [desde, setDesde] = useState(hoyLocal());
  const [hasta, setHasta] = useState(hoyLocal());
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const consultar = useCallback(async (d, h) => {
    setCargando(true);
    setError("");
    try {
      const res = await fetch(`/api/reportes?desde=${d}&hasta=${h}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "No se pudo generar el reporte");
      setDatos(json);
    } catch (err) {
      setError(err.message);
      setDatos(null);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => consultar(hoyLocal(), hoyLocal()), 0);
    return () => clearTimeout(t);
  }, [consultar]);

  function rapido(d, h) {
    setDesde(d);
    setHasta(h);
    consultar(d, h);
  }

  const periodo = datos?.periodo;

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-4">
      <section className="rounded-lg bg-white p-4 shadow">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            consultar(desde, hasta);
          }}
        >
          <label className="text-sm">
            Desde
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} required className="mt-1 block rounded border px-2 py-1" />
          </label>
          <label className="text-sm">
            Hasta
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} required className="mt-1 block rounded border px-2 py-1" />
          </label>
          <button disabled={cargando} className="rounded bg-amber-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
            {cargando ? "Consultando..." : "Consultar"}
          </button>
          <div className="flex gap-2 text-sm">
            <button type="button" onClick={() => rapido(hoyLocal(), hoyLocal())} className="rounded bg-stone-200 px-3 py-2">Hoy</button>
            <button type="button" onClick={() => rapido(hoyLocal(-6), hoyLocal())} className="rounded bg-stone-200 px-3 py-2">Últimos 7 días</button>
            <button type="button" onClick={() => rapido(inicioDeMes(), hoyLocal())} className="rounded bg-stone-200 px-3 py-2">Este mes</button>
          </div>
        </form>
        <p className="mt-2 text-xs text-stone-500">Solo se cuentan los pedidos entregados. Los cancelados no suman.</p>
      </section>

      {error && <p role="alert" className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

      {datos && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-white p-4 shadow">
              <div className="text-sm text-stone-500">Ventas del periodo</div>
              <div className="text-2xl font-bold" data-testid="total-periodo">{pesos(periodo.total)}</div>
              <div className="text-sm text-stone-500">{periodo.pedidos} pedidos</div>
            </div>
            <div className="rounded-lg bg-white p-4 shadow">
              <div className="text-sm text-stone-500">Por forma de pago</div>
              {Object.entries(periodo.porFormaPago).map(([f, v]) => (
                <div key={f} className="flex justify-between text-sm"><span>{FORMAS[f]}</span><span>{pesos(v)}</span></div>
              ))}
            </div>
            <div className="rounded-lg bg-white p-4 shadow">
              <div className="text-sm text-stone-500">Ventas totales (histórico)</div>
              <div className="text-2xl font-bold" data-testid="total-historico">{pesos(datos.ventasTotales.total)}</div>
              <div className="text-sm text-stone-500">{datos.ventasTotales.pedidos} pedidos</div>
            </div>
          </div>

          <section className="overflow-x-auto rounded-lg bg-white p-4 shadow">
            <h2 className="mb-2 font-semibold">Ventas por día</h2>
            {periodo.porDia.length === 0 ? (
              <p className="text-sm text-stone-500">No hay ventas entregadas en este periodo.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-stone-500">
                    <th className="py-1">Día</th>
                    <th className="text-right">Pedidos</th>
                    <th className="text-right">Efectivo</th>
                    <th className="text-right">Tarjeta</th>
                    <th className="text-right">Transferencia</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {periodo.porDia.map((d) => (
                    <tr key={d.dia} className="border-b last:border-b-0">
                      <td className="py-1">{d.dia}</td>
                      <td className="text-right">{d.pedidos}</td>
                      <td className="text-right">{pesos(d.porFormaPago.efectivo)}</td>
                      <td className="text-right">{pesos(d.porFormaPago.tarjeta)}</td>
                      <td className="text-right">{pesos(d.porFormaPago.transferencia)}</td>
                      <td className="text-right font-semibold">{pesos(d.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </main>
  );
}
