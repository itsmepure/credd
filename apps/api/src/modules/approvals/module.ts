import type { FastifyInstance } from "fastify";
import { approvalRoutes } from "./routes.js";

export async function approvalsModule(instance: FastifyInstance): Promise<void> {
  await instance.register(approvalRoutes);
}
