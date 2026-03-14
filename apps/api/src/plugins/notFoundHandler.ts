import type { FastifyInstance } from "fastify";
import { sendError } from "../core/http/response.js";
import { ErrorCodes } from "../core/constants/errorCodes.js";

export async function registerNotFoundHandler(instance: FastifyInstance): Promise<void> {
  instance.setNotFoundHandler((_request, reply) => {
    return sendError(reply, ErrorCodes.NOT_FOUND, "Route not found", 404);
  });
}
