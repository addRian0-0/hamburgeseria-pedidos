import mongoose from "mongoose";

// En Vercel cada función puede reutilizar la conexión entre peticiones, y en
// desarrollo Next.js recarga los módulos; por eso la conexión se guarda en global.
const cache = globalThis._mongoose || (globalThis._mongoose = { conn: null, promise: null });

export async function conectarDB() {
  if (cache.conn) return cache.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Falta la variable de entorno MONGODB_URI");
  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10, // el plan gratuito M0 de Atlas admite pocas conexiones
      serverSelectionTimeoutMS: 8000, // falla rápido si Atlas no responde
      autoIndex: process.env.NODE_ENV !== "production", // en producción los índices los crea el seed
    });
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}
