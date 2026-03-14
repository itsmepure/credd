import type { FastifyInstance } from "fastify";
import { approvalsController } from "./controller.js";

export async function approvalRoutes(instance: FastifyInstance): Promise<void> {
  instance.get("/api/v1/approvals", approvalsController.list);
  instance.get("/api/v1/approvals/:id", approvalsController.getById);
  instance.post("/api/v1/approvals/:id/approve", approvalsController.approve);
  instance.post("/api/v1/approvals/:id/decline", approvalsController.decline);
  instance.get(
    "/api/v1/transactions/:id/approval",
    approvalsController.getByTransactionId
  );
}
