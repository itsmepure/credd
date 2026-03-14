import type { FastifyReply } from "fastify";
import type { ErrorCode } from "../constants/errorCodes.js";

export function sendSuccess<T>(reply: FastifyReply, data: T, statusCode: number = 200) {
  return reply.status(statusCode).send({
    success: true,
    data,
  });
}

export function sendError(
  reply: FastifyReply,
  code: ErrorCode,
  message: string,
  statusCode: number = 400
) {
  return reply.status(statusCode).send({
    success: false,
    error: {
      code,
      message,
    },
  });
}
