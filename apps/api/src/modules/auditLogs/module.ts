import type { FastifyInstance } from "fastify";
import { auditLogsRoutes } from "./routes.js";
import { subscribeAuditLogToEvents } from "./events.js";

export async function auditLogsModule(instance: FastifyInstance): Promise<void> {
  await instance.register(auditLogsRoutes);
  subscribeAuditLogToEvents();
}
