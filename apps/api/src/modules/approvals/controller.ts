import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { approvalsService } from "./service.js";
import {
  approvalIdParamSchema,
  transactionApprovalParamSchema,
  approveApprovalSchema,
  declineApprovalSchema,
} from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

type ApprovalIdParams = { id: string };
type TransactionIdParams = { id: string };
type ListQuery = { status?: string };

export const approvalsController = {
  async list(
    request: FastifyRequest<{ Querystring: ListQuery }>,
    reply: FastifyReply
  ) {
    const status = request.query?.status;
    const approvals = await approvalsService.listApprovals(status);
    return sendSuccess(reply, approvals);
  },

  async getById(
    request: FastifyRequest<{ Params: ApprovalIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = approvalIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid approval ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    try {
      const approval = await approvalsService.getApprovalById(parsed.data.id);
      return sendSuccess(reply, approval);
    } catch (err) {
      throw err;
    }
  },

  async getByTransactionId(
    request: FastifyRequest<{ Params: TransactionIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = transactionApprovalParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid transaction ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    try {
      const approval = await approvalsService.getApprovalByTransactionId(
        parsed.data.id
      );
      return sendSuccess(reply, approval);
    } catch (err) {
      throw err;
    }
  },

  async approve(
    request: FastifyRequest<{ Params: ApprovalIdParams; Body: unknown }>,
    reply: FastifyReply
  ) {
    const paramResult = approvalIdParamSchema.safeParse(request.params);
    if (!paramResult.success) {
      const msg =
        paramResult.error.errors.map((e) => e.message).join("; ") ||
        "Invalid approval ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const bodyResult = approveApprovalSchema.safeParse(request.body);
    if (!bodyResult.success) {
      const msg =
        bodyResult.error.errors.map((e) => e.message).join("; ") ||
        "Invalid request body";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    try {
      const result = await approvalsService.approveApprovalRequest(
        paramResult.data.id,
        {
          reviewerId: bodyResult.data.reviewerId,
          decisionReason: bodyResult.data.decisionReason,
        }
      );
      return sendSuccess(reply, { approval: result.approval, transaction: result.transaction });
    } catch (err) {
      throw err;
    }
  },

  async decline(
    request: FastifyRequest<{ Params: ApprovalIdParams; Body: unknown }>,
    reply: FastifyReply
  ) {
    const paramResult = approvalIdParamSchema.safeParse(request.params);
    if (!paramResult.success) {
      const msg =
        paramResult.error.errors.map((e) => e.message).join("; ") ||
        "Invalid approval ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const bodyResult = declineApprovalSchema.safeParse(request.body);
    if (!bodyResult.success) {
      const msg =
        bodyResult.error.errors.map((e) => e.message).join("; ") ||
        "Invalid request body";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    try {
      const result = await approvalsService.declineApprovalRequest(
        paramResult.data.id,
        {
          reviewerId: bodyResult.data.reviewerId,
          decisionReason: bodyResult.data.decisionReason,
        }
      );
      return sendSuccess(reply, { approval: result.approval, transaction: result.transaction });
    } catch (err) {
      throw err;
    }
  },
};
