import type { FastifyInstance } from "fastify";
import { agentRoutes } from "./routes.js";

const PREFIX = "/api/v1/agents";

export async function agentsModule(instance: FastifyInstance): Promise<void> {
  await instance.register(
    async (app) => {
      await agentRoutes(app, PREFIX);
    },
    { prefix: "/" }
  );
}
