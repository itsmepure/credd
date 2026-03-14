import type { FastifyInstance } from "fastify";
import { cardRoutes } from "./routes.js";

export async function cardsModule(instance: FastifyInstance): Promise<void> {
  await instance.register(
    async (app) => {
      await cardRoutes(app);
    },
    { prefix: "/" }
  );
}
