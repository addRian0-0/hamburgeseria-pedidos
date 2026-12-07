import { pesos } from "./api";

/**
 * Muestra lo que se quitó y lo que se agregó a un producto del pedido.
 * conPrecios: muestra el costo de cada extra (los de $0 no muestran precio).
 */
export default function Personalizacion({ renglon, conPrecios = false, className = "" }) {
  const sin = renglon.sin || [];
  const extras = renglon.extras || [];
  if (!sin.length && !extras.length && !renglon.notas) return null;
  return (
    <div className={className}>
      {sin.map((s) => (
        <div key={`sin-${s}`} className="font-bold text-tomate print:text-black">SIN {s}</div>
      ))}
      {extras.map((e) => (
        <div key={`ext-${e.nombre}`} className="font-bold text-pepinillo print:text-black">
          + {e.nombre}
          {conPrecios && e.precio > 0 && ` (${pesos(e.precio)})`}
        </div>
      ))}
      {renglon.notas && <em className="block opacity-70 print:text-black">“{renglon.notas}”</em>}
    </div>
  );
}
