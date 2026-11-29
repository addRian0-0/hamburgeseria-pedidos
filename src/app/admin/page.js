import { exigirSesionPagina } from "@/lib/sesionServidor";
import Encabezado from "@/components/Encabezado";
import PanelAdmin from "./PanelAdmin";

export default async function PaginaAdmin() {
  const sesion = await exigirSesionPagina("admin");
  return (
    <>
      <Encabezado titulo="Panel del administrador" usuario={sesion.usuario} enlace={{ href: "/admin/reportes", texto: "Reporte de ventas" }} />
      <PanelAdmin />
    </>
  );
}
