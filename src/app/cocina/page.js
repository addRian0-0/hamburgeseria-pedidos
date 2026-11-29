import { exigirSesionPagina } from "@/lib/sesionServidor";
import Encabezado from "@/components/Encabezado";
import PanelCocina from "./PanelCocina";

export default async function PaginaCocina() {
  const sesion = await exigirSesionPagina("cocinero");
  return (
    <>
      <Encabezado titulo="Panel del cocinero" usuario={sesion.usuario} />
      <PanelCocina />
    </>
  );
}
