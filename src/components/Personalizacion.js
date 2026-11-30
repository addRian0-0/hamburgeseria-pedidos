import { pesos } from "./api";

/**
 * Muestra lo que se quitó y lo que se agregó a un producto del pedido.
 * conPrecios: en el ticket del cliente se ve el costo de cada extra.
 */
export default function Personalizacion({ renglon, conPrecios = false, className = "" }) {
  const sin = renglon.sin || [];
  const extras = renglon.extras || [];
  if (!sin.length && !extras.length && !renglon.notas) return null;
  return (
    <div className={className}>
      {sin.map((s) => (
        <div key={`sin-${s}`} className="font-semibold text-red-700 print:text-black">SIN {s}</div>
      ))}
      {extras.map((e) => (
        <div key={`ext-${e.nombre}`} className="font-semibold text-green-700 print:text-black">
          + {e.nombre}{conPrecios && ` (${pesos(e.precio)})`}
        </div>
      ))}
      {renglon.notas && <em className="block text-stone-500 print:text-black">“{renglon.notas}”</em>}
    </div>
  );
}
