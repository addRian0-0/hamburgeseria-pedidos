import mongoose from "mongoose";

// Sirve para generar folios consecutivos (1, 2, 3...) sin repetir.
const ContadorSchema = new mongoose.Schema(
  { _id: { type: String, required: true }, valor: { type: Number, default: 0 } },
  { collection: "contadores", versionKey: false }
);

const Contador = mongoose.models.Contador || mongoose.model("Contador", ContadorSchema);

export async function siguienteFolio(nombre = "pedidos") {
  const doc = await Contador.findOneAndUpdate(
    { _id: nombre },
    { $inc: { valor: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return doc.valor;
}

export default Contador;
