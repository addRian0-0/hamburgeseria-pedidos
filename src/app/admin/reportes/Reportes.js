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
  const maxDia = periodo ? Math.max(1, ...periodo.porDia.map((d) => d.total)) : 1;
  const ticketPromedio = periodo && periodo.pedidos > 0 ? periodo.total / periodo.pedidos : 0;
  const campo = "mt-1 block rounded border-2 border-tinta bg-recibo px-2 py-1.5 font-mono";
  const chip = "rounded border-2 border-tinta bg-recibo px-3 py-2 font-bold hover:bg-mostaza";

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-tomate">Ventas</p>
        <h1 className="font-display text-4xl uppercase leading-none md:text-5xl">Reporte de ventas</h1>
      </header>

      <section className="rounded-md border-2 border-tinta bg-recibo p-4">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            consultar(desde, hasta);
          }}
        >
          <label className="text-xs font-bold uppercase tracking-wider">
            Desde
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} required className={campo} />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider">
            Hasta
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} required className={campo} />
          </label>
          <button disabled={cargando} className="rounded border-2 border-tinta bg-tomate px-5 py-2 font-display uppercase text-white disabled:opacity-50">
            {cargando ? "Consultando..." : "Consultar"}
          </button>
          <div className="flex flex-wrap gap-2 text-sm">
            <button type="button" onClick={() => rapido(hoyLocal(), hoyLocal())} className={chip}>Hoy</button>
            <button type="button" onClick={() => rapido(hoyLocal(-6), hoyLocal())} className={chip}>Últimos 7 días</button>
            <button type="button" onClick={() => rapido(inicioDeMes(), hoyLocal())} className={chip}>Este mes</button>
          </div>
        </form>
        <p className="mt-3 text-xs text-tinta/60">Solo se cuentan los pedidos entregados. Los cancelados no suman.</p>
      </section>

      {error && <p role="alert" className="rounded border-2 border-tomate bg-tomate/10 px-3 py-2 text-sm font-semibold text-tomate">{error}</p>}

      {datos && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-md border-2 border-tinta bg-mostaza p-4">
              <div className="text-xs font-bold uppercase tracking-wider">Ventas del periodo</div>
              <div className="font-display text-3xl" data-testid="total-periodo">{pesos(periodo.total)}</div>
              <div className="text-sm">{periodo.pedidos} pedidos</div>
            </div>
            <div className="rounded-md border-2 border-tinta bg-recibo p-4">
              <div className="text-xs font-bold uppercase tracking-wider text-tinta/60">Ticket promedio</div>
              <div className="font-display text-3xl">{pesos(ticketPromedio)}</div>
              <div className="text-sm text-tinta/60">por pedido</div>
            </div>
            <div className="rounded-md border-2 border-tinta bg-recibo p-4">
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-tinta/60">Por forma de pago</div>
              {Object.entries(periodo.porFormaPago).map(([f, v]) => (
                <div key={f} className="flex justify-between font-mono text-sm"><span>{FORMAS[f]}</span><span>{pesos(v)}</span></div>
              ))}
            </div>
            <div className="rounded-md border-2 border-tinta bg-carbon p-4 text-papel">
              <div className="text-xs font-bold uppercase tracking-wider text-mostaza">Ventas totales (histórico)</div>
              <div className="font-display text-3xl" data-testid="total-historico">{pesos(datos.ventasTotales.total)}</div>
              <div className="text-sm text-papel/60">{datos.ventasTotales.pedidos} pedidos</div>
            </div>
          </div>

          <section className="overflow-x-auto rounded-md border-2 border-tinta bg-recibo p-4">
            <h2 className="mb-3 font-display text-xl uppercase">Ventas por día</h2>
            {periodo.porDia.length === 0 ? (
              <p className="text-sm text-tinta/60">No hay ventas entregadas en este periodo.</p>
            ) : (
              <table className="w-full font-mono text-sm">
                <thead>
                  <tr className="border-b-2 border-tinta text-left text-xs uppercase tracking-wider">
                    <th className="py-2">Día</th>
                    <th className="hidden w-1/4 md:table-cell" aria-label="Gráfica"></th>
                    <th className="text-right">Pedidos</th>
                    <th className="text-right">Efectivo</th>
                    <th className="text-right">Tarjeta</th>
                    <th className="text-right">Transferencia</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {periodo.porDia.map((d) => (
                    <tr key={d.dia} className="border-b border-dashed border-tinta/25 last:border-b-0">
                      <td className="py-2">{d.dia}</td>
                      <td className="hidden px-3 md:table-cell">
                        <div className="h-3 rounded-sm bg-tinta/10">
                          <div className="h-3 rounded-sm bg-tomate" style={{ width: `${Math.round((d.total / maxDia) * 100)}%` }} />
                        </div>
                      </td>
                      <td className="text-right">{d.pedidos}</td>
                      <td className="text-right">{pesos(d.porFormaPago.efectivo)}</td>
                      <td className="text-right">{pesos(d.porFormaPago.tarjeta)}</td>
                      <td className="text-right">{pesos(d.porFormaPago.transferencia)}</td>
                      <td className="text-right font-bold">{pesos(d.total)}</td>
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
