import type { FastifyInstance } from "fastify";
import { cardsController } from "./controller.js";

export async function cardRoutes(instance: FastifyInstance): Promise<void> {
  instance.post("/api/v1/cards", cardsController.create);
  instance.get("/api/v1/cards", cardsController.list);
  instance.get("/api/v1/cards/:id", cardsController.getById);
  instance.get("/api/v1/accounts/:accountId/cards", cardsController.listByAccount);
  instance.patch("/api/v1/cards/:id/status", cardsController.updateStatus);
  instance.patch("/api/v1/cards/:id/spending", cardsController.toggleSpending);
}
