import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { accountsService } from "./service.js";
import {
  createAccountSchema,
  accountIdParamSchema,
  agentAccountsParamSchema,
  updateAccountStatusSchema,
} from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

type AccountIdParams = { id: string };
type AgentIdParams = { agentId: string };

export const accountsController = {
  async create(
    request: FastifyRequest<{ Body: unknown }>,
    reply: FastifyReply
  ) {
    const parsed = createAccountSchema.safeParse(request.body);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Validation failed";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const account = await accountsService.createAccount({
      agentId: parsed.data.agentId,
      name: parsed.data.name,
      currency: parsed.data.currency,
      accountRef: parsed.data.accountRef,
      metadata: parsed.data.metadata,
    });
    return sendSuccess(reply, account, 201);
  },

  async list(_request: FastifyRequest, reply: FastifyReply) {
    const accounts = await accountsService.listAccounts();
    return sendSuccess(reply, accounts);
  },

  async getById(
    request: FastifyRequest<{ Params: AccountIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = accountIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid account ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const account = await accountsService.getAccountById(parsed.data.id);
    return sendSuccess(reply, account);
  },

  async listByAgent(
    request: FastifyRequest<{ Params: AgentIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = agentAccountsParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid agent ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const accounts = await accountsService.listAccountsByAgent(parsed.data.agentId);
    return sendSuccess(reply, accounts);
  },

  async updateStatus(
    request: FastifyRequest<{
      Params: AccountIdParams;
      Body: unknown;
    }>,
    reply: FastifyReply
  ) {
    const paramParsed = accountIdParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      const msg =
        paramParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid account ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const bodyParsed = updateAccountStatusSchema.safeParse(request.body);
    if (!bodyParsed.success) {
      const msg =
        bodyParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid status";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const account = await accountsService.updateAccountStatus(paramParsed.data.id, {
      status: bodyParsed.data.status,
    });
    return sendSuccess(reply, account);
  },
};
