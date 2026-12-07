import { exigirSesionPagina } from "@/lib/sesionServidor";
import PanelAdmin from "./PanelAdmin";

export default async function PaginaAdmin({ searchParams }) {
  const sesion = await exigirSesionPagina("admin");
  const { vista } = await searchParams;
  return <PanelAdmin usuario={sesion.usuario} vistaInicial={vista === "curso" ? "curso" : "nuevo"} />;
}
