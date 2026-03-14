import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { auditLogsService } from "./service.js";
import {
  auditLogIdParamSchema,
  entityAuditLogParamSchema,
  auditLogFilterQuerySchema,
} from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

type AuditLogIdParams = { id: string };
type EntityParams = { entityType: string; entityId: string };
type ListQuery = {
  entityType?: string;
  entityId?: string;
  action?: string;
  actorType?: string;
  actorId?: string;
  limit?: number;
};

export const auditLogsController = {
  async list(
    request: FastifyRequest<{ Querystring: ListQuery }>,
    reply: FastifyReply
  ) {
    const parsed = auditLogFilterQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid query";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const logs = await auditLogsService.listAuditLogs(parsed.data);
    return sendSuccess(reply, logs);
  },

  async getById(
    request: FastifyRequest<{ Params: AuditLogIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = auditLogIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid audit log ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    try {
      const log = await auditLogsService.getById(parsed.data.id);
      return sendSuccess(reply, log);
    } catch (err) {
      throw err;
    }
  },

  async listByEntity(
    request: FastifyRequest<{ Params: EntityParams; Querystring: { limit?: string } }>,
    reply: FastifyReply
  ) {
    const paramResult = entityAuditLogParamSchema.safeParse(request.params);
    if (!paramResult.success) {
      const msg =
        paramResult.error.errors.map((e) => e.message).join("; ") ||
        "Invalid entityType or entityId";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const limit = request.query?.limit ? parseInt(request.query.limit, 10) : 100;
    const logs = await auditLogsService.listAuditLogsByEntity(
      paramResult.data.entityType,
      paramResult.data.entityId,
      Number.isNaN(limit) ? 100 : Math.min(limit, 500)
    );
    return sendSuccess(reply, logs);
  },
};
