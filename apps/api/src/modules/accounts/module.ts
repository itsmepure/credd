import type { FastifyInstance } from "fastify";
import { accountRoutes } from "./routes.js";

export async function accountsModule(instance: FastifyInstance): Promise<void> {
  await instance.register(
    async (app) => {
      await accountRoutes(app);
    },
    { prefix: "/" }
  );
}
