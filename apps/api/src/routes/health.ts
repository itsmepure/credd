import type { FastifyInstance } from "fastify";
import { sendSuccess } from "../core/http/response.js";

export async function healthRoutes(instance: FastifyInstance): Promise<void> {
  instance.get("/health", async (_request, reply) =>
    sendSuccess(reply, { status: "ok" })
  );
  instance.get("/api/v1/health", async (_request, reply) =>
    sendSuccess(reply, { status: "ok" })
  );
}
