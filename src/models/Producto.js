import mongoose from "mongoose";
import { CATEGORIAS } from "../lib/constantes.js";

const ProductoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, unique: true, trim: true },
    descripcion: { type: String, default: "", trim: true },
    categoria: { type: String, enum: CATEGORIAS, required: true },
    precio: { type: Number, required: true, min: 0 },
    disponible: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "productos" }
);

export default mongoose.models.Producto || mongoose.model("Producto", ProductoSchema);
