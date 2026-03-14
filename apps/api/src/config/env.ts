function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  nodeEnv: getEnv("NODE_ENV", "development"),
  apiPort: parseInt(getEnv("API_PORT", "3001"), 10),
  apiHost: getEnv("API_HOST", "0.0.0.0"),
  databaseUrl: getEnv("DATABASE_URL", "postgresql://credd:credd@localhost:5432/credd"),
  redisUrl: getEnv("REDIS_URL", "redis://localhost:6379"),
  logLevel: getEnv("LOG_LEVEL", "info"),
} as const;
