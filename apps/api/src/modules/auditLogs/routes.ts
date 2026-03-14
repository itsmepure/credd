import type { FastifyInstance } from "fastify";
import { auditLogsController } from "./controller.js";

export async function auditLogsRoutes(instance: FastifyInstance): Promise<void> {
  instance.get("/api/v1/audit-logs", auditLogsController.list);
  instance.get("/api/v1/audit-logs/:id", auditLogsController.getById);
  instance.get(
    "/api/v1/entities/:entityType/:entityId/audit-logs",
    auditLogsController.listByEntity
  );
}
