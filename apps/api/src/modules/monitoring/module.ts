import type { FastifyInstance } from "fastify";
import { monitoringRoutes } from "./routes.js";

export async function monitoringModule(instance: FastifyInstance): Promise<void> {
  await instance.register(monitoringRoutes);
}
