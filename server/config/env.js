import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(SERVER_ROOT, '..');

dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

let cachedJwtSecret = null;

export function getDataDir() {
  const dir = process.env.DATA_DIR || path.join(SERVER_ROOT, 'data');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (cachedJwtSecret) return cachedJwtSecret;

  if (process.env.NODE_ENV === 'production' && process.env.REQUIRE_EXPLICIT_JWT_SECRET === 'true') {
    throw new Error('JWT_SECRET must be set (at least 16 characters) in production.');
  }

  // Persist a cryptographically strong secret locally for dev / standalone desktop mode
  const secretFile = path.join(getDataDir(), '.jwt-secret');
  try {
    if (fs.existsSync(secretFile)) {
      const existing = fs.readFileSync(secretFile, 'utf8').trim();
      if (existing.length >= 32) {
        cachedJwtSecret = existing;
        return cachedJwtSecret;
      }
    }
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(secretFile, generated, { mode: 0o600 });
    cachedJwtSecret = generated;
    return cachedJwtSecret;
  } catch {
    cachedJwtSecret = crypto.randomBytes(48).toString('hex');
    return cachedJwtSecret;
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  host: process.env.HOST || '127.0.0.1',
  mongodbUri: process.env.MONGODB_URI || '',
  storageMode: (process.env.STORAGE_MODE || 'auto').toLowerCase(), // 'auto' | 'mongo' | 'local'
  clientUrl: process.env.CLIENT_URL || '',
  serverRoot: SERVER_ROOT,
  projectRoot: PROJECT_ROOT,
};
