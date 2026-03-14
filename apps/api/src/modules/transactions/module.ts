import type { FastifyInstance } from "fastify";
import { transactionRoutes } from "./routes.js";

export async function transactionsModule(instance: FastifyInstance): Promise<void> {
  await instance.register(
    async (app) => {
      await transactionRoutes(app);
    },
    { prefix: "/" }
  );
}
