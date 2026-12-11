import mongoose from 'mongoose';

/**
 * Connects to MongoDB using Mongoose.
 * Throws if the connection fails so the server does not start half-working.
 */
export async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
