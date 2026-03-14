import type { FastifyInstance } from "fastify";
import { transactionsController } from "./controller.js";

export async function transactionRoutes(instance: FastifyInstance): Promise<void> {
  instance.post(
    "/api/v1/transactions/attempt",
    transactionsController.attempt
  );
  instance.get("/api/v1/transactions", transactionsController.list);
  instance.get("/api/v1/transactions/:id", transactionsController.getById);
  instance.get(
    "/api/v1/accounts/:accountId/transactions",
    transactionsController.listByAccount
  );
  instance.get(
    "/api/v1/agents/:agentId/transactions",
    transactionsController.listByAgent
  );
}
