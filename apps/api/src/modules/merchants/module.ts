import type { FastifyInstance } from "fastify";
import { sendSuccess } from "../../core/http/response.js";

export async function merchantsModule(instance: FastifyInstance): Promise<void> {
  instance.get("/api/v1/merchants", async (_request, reply) =>
    sendSuccess(reply, [])
  );
}
