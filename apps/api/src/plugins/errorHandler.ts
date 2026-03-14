import type { FastifyInstance, FastifyError } from "fastify";
import { AppError } from "../core/errors/index.js";
import { sendError } from "../core/http/response.js";
import { ErrorCodes } from "../core/constants/errorCodes.js";

export async function registerErrorHandler(instance: FastifyInstance): Promise<void> {
  instance.setErrorHandler((error: FastifyError, _request, reply) => {
    if (error instanceof AppError) {
      return sendError(reply, error.code, error.message, error.statusCode);
    }
    instance.log.error(error);
    return sendError(
      reply,
      ErrorCodes.INTERNAL_ERROR,
      "Internal server error",
      500
    );
  });
}
