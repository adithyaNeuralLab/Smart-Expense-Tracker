import mongoose from 'mongoose';
import { env, getDataDir } from './env.js';

let activeMode = 'uninitialized'; // 'mongo' | 'local'

export function getStorageMode() {
  return activeMode;
}

export function isMongoConnected() {
  return activeMode === 'mongo' && mongoose.connection.readyState === 1;
}

export async function connectDB() {
  const mode = env.storageMode;
  const uri = env.mongodbUri;

  if (mode === 'local' || (!uri && mode === 'auto')) {
    getDataDir();
    activeMode = 'local';
    console.log(`Using standalone local persistent storage at ${getDataDir()}`);
    return { mode: activeMode };
  }

  if (!uri && mode === 'mongo') {
    throw new Error('MONGODB_URI is required when STORAGE_MODE=mongo');
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: mode === 'auto' ? 3000 : 10000,
    });
    activeMode = 'mongo';
    console.log('MongoDB connected successfully');
    return { mode: activeMode };
  } catch (err) {
    if (mode === 'auto') {
      console.warn(`MongoDB unavailable (${err.message}). Falling back to local persistent storage.`);
      getDataDir();
      activeMode = 'local';
      return { mode: activeMode };
    }
    console.error('MongoDB connection failed:', err.message);
    throw err;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  activeMode = 'uninitialized';
}
