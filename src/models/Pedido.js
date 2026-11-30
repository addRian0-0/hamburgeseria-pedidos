import mongoose from "mongoose";
import { ESTADOS, FORMAS_PAGO } from "../lib/constantes.js";

const RenglonSchema = new mongoose.Schema(
  {
    producto: { type: mongoose.Schema.Types.ObjectId, ref: "Producto", required: true },
    nombre: { type: String, required: true }, // copia para el historial aunque cambie el menú
    precioBase: { type: Number, min: 0 }, // precio del producto sin extras
    sin: { type: [String], default: [] }, // ingredientes quitados
    extras: { type: [{ nombre: String, precio: Number, _id: false }], default: [] }, // ingredientes agregados
    precioUnitario: { type: Number, required: true, min: 0 }, // base + extras
    cantidad: { type: Number, required: true, min: 1 },
    notas: { type: String, default: "" },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const CambioEstadoSchema = new mongoose.Schema(
  {
    estado: { type: String, enum: ESTADOS, required: true },
    fecha: { type: Date, default: Date.now },
    usuario: { type: String, required: true },
  },
  { _id: false }
);

const PedidoSchema = new mongoose.Schema(
  {
    folio: { type: Number, required: true, unique: true },
    cliente: { type: String, default: "", trim: true },
    renglones: {
      type: [RenglonSchema],
      validate: [(v) => v.length > 0, "El pedido debe tener al menos un producto"],
    },
    total: { type: Number, required: true, min: 0 },
    formaPago: { type: String, enum: FORMAS_PAGO, required: true },
    estado: { type: String, enum: ESTADOS, default: "pendiente" },
    historial: { type: [CambioEstadoSchema], default: [] }, // trazabilidad
    creadoPor: { type: String, required: true },
  },
  { timestamps: true, collection: "pedidos" }
);

PedidoSchema.index({ estado: 1, createdAt: 1 });
PedidoSchema.index({ createdAt: 1 });

export default mongoose.models.Pedido || mongoose.model("Pedido", PedidoSchema);
