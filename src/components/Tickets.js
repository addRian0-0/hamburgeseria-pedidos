"use client";
import { pesos } from "./api";

const FORMA = { efectivo: "Efectivo", tarjeta: "Tarjeta", transferencia: "Transferencia" };

function fechaHora(f) {
  return new Date(f).toLocaleString("es-MX", { timeZone: "America/Mexico_City", dateStyle: "short", timeStyle: "short" });
}

/**
 * Los dos tickets de un pedido. Solo se ven al imprimir (ver globals.css):
 * 1) Cliente: productos, importe y forma de pago.
 * 2) Cocina: folio, productos y especificaciones, sin precios.
 */
export default function Tickets({ pedido }) {
  if (!pedido) return null;
  return (
    <div className="zona-impresion" aria-hidden="true">
      <section className="ticket" data-testid="ticket-cliente">
        <h2 className="text-center font-bold">HAMBURGUESERÍA</h2>
        <p className="text-center">Ticket del cliente</p>
        <p>Folio: #{pedido.folio}</p>
        <p>Fecha: {fechaHora(pedido.createdAt)}</p>
        {pedido.cliente && <p>Cliente: {pedido.cliente}</p>}
        <hr />
        <table className="w-full">
          <tbody>
            {pedido.renglones.map((r, i) => (
              <tr key={i}>
                <td>
                  {r.cantidad} × {r.nombre}
                  <br /><small>{pesos(r.precioBase ?? r.precioUnitario)} c/u</small>
                  {(r.sin || []).map((x) => <div key={x}><small>  SIN {x}</small></div>)}
                  {(r.extras || []).map((e) => <div key={e.nombre}><small>  + {e.nombre}{e.precio > 0 ? ` ${pesos(e.precio)} c/u` : ""}</small></div>)}
                </td>
                <td className="text-right align-top">{pesos(r.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <hr />
        <p className="flex justify-between font-bold"><span>TOTAL</span><span>{pesos(pedido.total)}</span></p>
        <p>Forma de pago: {FORMA[pedido.formaPago] || pedido.formaPago}</p>
        <p className="text-center">¡Gracias por su compra!</p>
      </section>

      <section className="ticket" data-testid="ticket-cocina">
        <h2 className="text-center font-bold">COCINA</h2>
        <p className="text-center text-2xl font-bold">#{pedido.folio}</p>
        <p>{fechaHora(pedido.createdAt)}{pedido.cliente && ` · ${pedido.cliente}`}</p>
        <hr />
        <ul>
          {pedido.renglones.map((r, i) => (
            <li key={i} className="mb-1">
              <strong>{r.cantidad} × {r.nombre}</strong>
              {(r.sin || []).map((x) => <div key={x}>  ** SIN {x.toUpperCase()} **</div>)}
              {(r.extras || []).map((e) => <div key={e.nombre}>  + {e.nombre}</div>)}
              {r.notas && <div>→ {r.notas}</div>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
