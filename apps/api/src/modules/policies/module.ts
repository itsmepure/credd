import type { FastifyInstance } from "fastify";
import { policyRoutes } from "./routes.js";

export async function policiesModule(instance: FastifyInstance): Promise<void> {
  await instance.register(
    async (app) => {
      await policyRoutes(app);
    },
    { prefix: "/" }
  );
}
