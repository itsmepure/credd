import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { monitoringService } from "./service.js";
import { recentActivityQuerySchema } from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

type RecentActivityQuery = { limit?: string };

export const monitoringController = {
  async overview(_request: FastifyRequest, reply: FastifyReply) {
    const data = await monitoringService.getOverview();
    return sendSuccess(reply, data);
  },

  async transactionsSummary(_request: FastifyRequest, reply: FastifyReply) {
    const data = await monitoringService.getTransactionSummary();
    return sendSuccess(reply, data);
  },

  async approvalsSummary(_request: FastifyRequest, reply: FastifyReply) {
    const data = await monitoringService.getApprovalsSummary();
    return sendSuccess(reply, data);
  },

  async agentsActivity(_request: FastifyRequest, reply: FastifyReply) {
    const data = await monitoringService.getAgentsActivity();
    return sendSuccess(reply, data);
  },

  async recentActivity(
    request: FastifyRequest<{ Querystring: RecentActivityQuery }>,
    reply: FastifyReply
  ) {
    const parsed = recentActivityQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid query";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const limit = parsed.data?.limit ?? 20;
    const data = await monitoringService.getRecentActivity(limit);
    return sendSuccess(reply, data);
  },
};
