import type { FastifyInstance } from "fastify";
import { accountsController } from "./controller.js";

export async function accountRoutes(instance: FastifyInstance): Promise<void> {
  instance.post("/api/v1/accounts", accountsController.create);
  instance.get("/api/v1/accounts", accountsController.list);
  instance.get("/api/v1/accounts/:id", accountsController.getById);
  instance.get("/api/v1/agents/:agentId/accounts", accountsController.listByAgent);
  instance.patch("/api/v1/accounts/:id/status", accountsController.updateStatus);
}
