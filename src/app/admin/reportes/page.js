import { exigirSesionPagina } from "@/lib/sesionServidor";
import Encabezado from "@/components/Encabezado";
import Reportes from "./Reportes";

export default async function PaginaReportes() {
  const sesion = await exigirSesionPagina("admin");
  return (
    <>
      <Encabezado titulo="Reporte de ventas" usuario={sesion.usuario} enlace={{ href: "/admin", texto: "← Pedidos" }} />
      <Reportes />
    </>
  );
}
