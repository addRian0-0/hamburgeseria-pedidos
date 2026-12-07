import { exigirSesionPagina } from "@/lib/sesionServidor";
import PanelCocina from "./PanelCocina";

export default async function PaginaCocina() {
  const sesion = await exigirSesionPagina("cocinero");
  return <PanelCocina usuario={sesion.usuario} />;
}
