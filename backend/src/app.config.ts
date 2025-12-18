import 'dotenv/config';
import { StringValue } from 'ms';

function requiredEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`ENV ${name} is required`);
  return v;
}

function isMsStringValue(v: string): v is StringValue {
  return /^\d+(\.\d+)?(ms|s|m|h|d|w|y)$/.test(v);
}

function envMs(name: string, fallback: StringValue): StringValue {
  const value = process.env[name];
  if (typeof value === 'string' && isMsStringValue(value)) return value;
  return fallback;
}

export const PORT = process.env.PORT || 3000;
export const DB_ADDRESS = process.env.DB_ADDRESS!;

export const AUTH_ACCESS_TOKEN_SECRET = requiredEnv('AUTH_ACCESS_TOKEN_SECRET');
export const AUTH_REFRESH_TOKEN_SECRET = requiredEnv('AUTH_REFRESH_TOKEN_SECRET');

export const AUTH_ACCESS_TOKEN_EXPIRY = envMs('AUTH_ACCESS_TOKEN_EXPIRY', '10m');
export const AUTH_REFRESH_TOKEN_EXPIRY = envMs('AUTH_REFRESH_TOKEN_EXPIRY', '7d');
