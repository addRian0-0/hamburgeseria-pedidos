import mongoose from "mongoose";
import { CATEGORIAS } from "../lib/constantes.js";

// Ingrediente que se puede AGREGAR con costo (por ejemplo "Queso extra" $15)
const ExtraSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    precio: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ProductoSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, unique: true, trim: true },
    descripcion: { type: String, default: "", trim: true },
    categoria: { type: String, enum: CATEGORIAS, required: true },
    precio: { type: Number, required: true, min: 0 },
    // Ingredientes base que el cliente puede pedir que se QUITEN (sin costo)
    ingredientes: { type: [String], default: [] },
    // Ingredientes que se pueden AGREGAR, cada uno con su precio
    extras: { type: [ExtraSchema], default: [] },
    disponible: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "productos" }
);

export default mongoose.models.Producto || mongoose.model("Producto", ProductoSchema);
