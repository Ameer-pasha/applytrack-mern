import mongoose from 'mongoose';

export async function connectDatabase(uri = process.env.MONGO_URI) {
  if (!uri) {
    console.warn('MONGO_URI is not configured. Database-backed endpoints will be unavailable.');
    return false;
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.info(`MongoDB connected: ${mongoose.connection.name}`);
  return true;
}
