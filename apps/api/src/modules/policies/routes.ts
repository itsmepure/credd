import type { FastifyInstance } from "fastify";
import { policiesController } from "./controller.js";

export async function policyRoutes(instance: FastifyInstance): Promise<void> {
  instance.post("/api/v1/policies", policiesController.create);
  instance.get("/api/v1/policies", policiesController.list);
  instance.get(
    "/api/v1/policies/:id/assignments",
    policiesController.listAssignmentsByPolicyId
  );
  instance.get("/api/v1/policies/:id", policiesController.getById);
  instance.patch("/api/v1/policies/:id/status", policiesController.updateStatus);

  instance.post("/api/v1/policy-assignments", policiesController.createAssignment);
  instance.get("/api/v1/policy-assignments", policiesController.listAssignments);

  instance.get(
    "/api/v1/agents/:agentId/policies",
    policiesController.listByAgent
  );
  instance.get(
    "/api/v1/accounts/:accountId/policies",
    policiesController.listByAccount
  );
  instance.get(
    "/api/v1/cards/:cardId/policies",
    policiesController.listByCard
  );
}
