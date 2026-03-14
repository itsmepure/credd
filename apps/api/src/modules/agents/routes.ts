import type { FastifyInstance } from "fastify";
import { agentsController } from "./controller.js";

export async function agentRoutes(instance: FastifyInstance, prefix: string): Promise<void> {
  instance.get(`${prefix}`, agentsController.list);
  instance.get(`${prefix}/:id`, agentsController.getById);
  instance.post(`${prefix}`, agentsController.create);
}
