import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { agentsService } from "./service.js";
import { createAgentSchema } from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";
import type { CreateAgentBody } from "./schemas.js";

type GetByIdParams = { id: string };

export const agentsController = {
  async list(_request: FastifyRequest, reply: FastifyReply) {
    const agents = await agentsService.list();
    return sendSuccess(reply, agents);
  },

  async getById(request: FastifyRequest<{ Params: GetByIdParams }>, reply: FastifyReply) {
    const agent = await agentsService.getById(request.params.id);
    return sendSuccess(reply, agent);
  },

  async create(
    request: FastifyRequest<{ Body: unknown }>,
    reply: FastifyReply
  ) {
    const parsed = createAgentSchema.safeParse(request.body);
    if (!parsed.success) {
      const msg = parsed.error.errors.map((e) => e.message).join("; ") || "Validation failed";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const body = parsed.data as CreateAgentBody;
    const agent = await agentsService.create({ name: body.name, status: body.status });
    return sendSuccess(reply, agent, 201);
  },
};
