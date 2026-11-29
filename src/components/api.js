export async function cambiarEstadoPedido(id, estado) {
  const res = await fetch(`/api/pedidos/${id}/estado`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "No se pudo actualizar el pedido");
  return json;
}

export const pesos = (n) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
