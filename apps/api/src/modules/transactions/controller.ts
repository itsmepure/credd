import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { transactionsService } from "./service.js";
import {
  transactionAttemptSchema,
  transactionIdParamSchema,
  accountTransactionsParamSchema,
  agentTransactionsParamSchema,
} from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

type TransactionIdParams = { id: string };
type AccountIdParams = { accountId: string };
type AgentIdParams = { agentId: string };

const DEFAULT_LIST_LIMIT = 100;
const MAX_LIST_LIMIT = 500;

function getLimit(query: unknown): number {
  const q = query as { limit?: string } | undefined;
  if (!q?.limit) return DEFAULT_LIST_LIMIT;
  const n = parseInt(q.limit, 10);
  if (Number.isNaN(n) || n < 1) return DEFAULT_LIST_LIMIT;
  return Math.min(n, MAX_LIST_LIMIT);
}

export const transactionsController = {
  async attempt(
    request: FastifyRequest<{ Body: unknown }>,
    reply: FastifyReply
  ) {
    const parsed = transactionAttemptSchema.safeParse(request.body);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Validation failed";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const result = await transactionsService.attemptTransaction({
      agentId: parsed.data.agentId,
      accountId: parsed.data.accountId,
      cardId: parsed.data.cardId,
      merchantId: parsed.data.merchantId,
      amountMinor: parsed.data.amountMinor,
      currency: parsed.data.currency,
      direction: parsed.data.direction,
      metadata: parsed.data.metadata,
    });
    return sendSuccess(reply, result, 201);
  },

  async list(
    request: FastifyRequest<{ Querystring: unknown }>,
    reply: FastifyReply
  ) {
    const limit = getLimit(request.query);
    const transactions = await transactionsService.listTransactions(limit);
    return sendSuccess(reply, transactions);
  },

  async getById(
    request: FastifyRequest<{ Params: TransactionIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = transactionIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid transaction ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const transaction = await transactionsService.getTransactionById(parsed.data.id);
    return sendSuccess(reply, transaction);
  },

  async listByAccount(
    request: FastifyRequest<{
      Params: AccountIdParams;
      Querystring: unknown;
    }>,
    reply: FastifyReply
  ) {
    const paramParsed = accountTransactionsParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      const msg =
        paramParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid account ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const limit = getLimit(request.query);
    const transactions = await transactionsService.listTransactionsByAccount(
      paramParsed.data.accountId,
      limit
    );
    return sendSuccess(reply, transactions);
  },

  async listByAgent(
    request: FastifyRequest<{
      Params: AgentIdParams;
      Querystring: unknown;
    }>,
    reply: FastifyReply
  ) {
    const paramParsed = agentTransactionsParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      const msg =
        paramParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid agent ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const limit = getLimit(request.query);
    const transactions = await transactionsService.listTransactionsByAgent(
      paramParsed.data.agentId,
      limit
    );
    return sendSuccess(reply, transactions);
  },
};
