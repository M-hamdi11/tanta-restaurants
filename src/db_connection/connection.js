import mongoose from "mongoose";

const cached = (globalThis.__mongooseCache ??= { conn: null, promise: null });

export async function db_connection() {
  if (mongoose.connection.readyState === 1) {
    return cached.conn ?? mongoose;
  }

  if (mongoose.connection.readyState === 0) {
    cached.conn = null;
  }

  const mongoUri = process.env.MONGOURI;
  if (!mongoUri) {
    throw new Error("MONGOURI is not defined in environment variables");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, { bufferCommands: false })
      .then((conn) => {
        console.log("Database connected successfully");
        return conn;
      })
      .catch((err) => {
        console.error("Database connection failed:", err.message);
        throw err;
      })
      .finally(() => {
        cached.promise = null;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
