import mongoose from "mongoose";
import { ROLES } from "../lib/constantes.js";

const UsuarioSchema = new mongoose.Schema(
  {
    usuario: { type: String, required: true, unique: true, trim: true, lowercase: true },
    nombre: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    rol: { type: String, enum: ROLES, required: true },
    activo: { type: Boolean, default: true },
  },
  { timestamps: true, collection: "usuarios" }
);

// Nunca mandar el hash al navegador
UsuarioSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    return ret;
  },
});

export default mongoose.models.Usuario || mongoose.model("Usuario", UsuarioSchema);
