import { exigirSesionPagina } from "@/lib/sesionServidor";
import RielAdmin from "@/components/RielAdmin";
import Reportes from "./Reportes";

export default async function PaginaReportes() {
  const sesion = await exigirSesionPagina("admin");
  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-24">
      <RielAdmin activo="ventas" usuario={sesion.usuario} />
      <Reportes />
    </div>
  );
}
