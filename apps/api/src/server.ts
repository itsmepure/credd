import "dotenv/config";
import { env } from "./config/env.js";
import { buildApp } from "./app.js";
import { prisma } from "./lib/prisma.js";

async function main() {
  const app = await buildApp();

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, "Shutting down");
    await app.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  try {
    await app.listen({ port: env.apiPort, host: env.apiHost });
    app.log.info({ port: env.apiPort }, "API server listening");
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
