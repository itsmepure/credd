import type { FastifyInstance } from "fastify";
import { monitoringController } from "./controller.js";

export async function monitoringRoutes(instance: FastifyInstance): Promise<void> {
  instance.get("/api/v1/monitoring/overview", monitoringController.overview);
  instance.get(
    "/api/v1/monitoring/transactions/summary",
    monitoringController.transactionsSummary
  );
  instance.get(
    "/api/v1/monitoring/approvals/summary",
    monitoringController.approvalsSummary
  );
  instance.get(
    "/api/v1/monitoring/agents/activity",
    monitoringController.agentsActivity
  );
  instance.get(
    "/api/v1/monitoring/recent-activity",
    monitoringController.recentActivity
  );
}
