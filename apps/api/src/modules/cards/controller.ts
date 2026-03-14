import type { FastifyRequest, FastifyReply } from "fastify";
import { sendSuccess, sendError } from "../../core/http/response.js";
import { cardsService } from "./service.js";
import {
  createCardSchema,
  cardIdParamSchema,
  accountCardsParamSchema,
  updateCardStatusSchema,
  toggleCardSpendingSchema,
} from "./schemas.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

type CardIdParams = { id: string };
type AccountIdParams = { accountId: string };

export const cardsController = {
  async create(
    request: FastifyRequest<{ Body: unknown }>,
    reply: FastifyReply
  ) {
    const parsed = createCardSchema.safeParse(request.body);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Validation failed";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const card = await cardsService.createCard({
      agentId: parsed.data.agentId,
      accountId: parsed.data.accountId,
      last4: parsed.data.last4,
      brand: parsed.data.brand,
      network: parsed.data.network,
      cardRef: parsed.data.cardRef,
      metadata: parsed.data.metadata,
    });
    return sendSuccess(reply, card, 201);
  },

  async list(_request: FastifyRequest, reply: FastifyReply) {
    const cards = await cardsService.listCards();
    return sendSuccess(reply, cards);
  },

  async getById(
    request: FastifyRequest<{ Params: CardIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = cardIdParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid card ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const card = await cardsService.getCardById(parsed.data.id);
    return sendSuccess(reply, card);
  },

  async listByAccount(
    request: FastifyRequest<{ Params: AccountIdParams }>,
    reply: FastifyReply
  ) {
    const parsed = accountCardsParamSchema.safeParse(request.params);
    if (!parsed.success) {
      const msg =
        parsed.error.errors.map((e) => e.message).join("; ") || "Invalid account ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const cards = await cardsService.listCardsByAccount(parsed.data.accountId);
    return sendSuccess(reply, cards);
  },

  async updateStatus(
    request: FastifyRequest<{
      Params: CardIdParams;
      Body: unknown;
    }>,
    reply: FastifyReply
  ) {
    const paramParsed = cardIdParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      const msg =
        paramParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid card ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const bodyParsed = updateCardStatusSchema.safeParse(request.body);
    if (!bodyParsed.success) {
      const msg =
        bodyParsed.error.errors.map((e) => e.message).join("; ") || "Invalid status";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const card = await cardsService.updateCardStatus(paramParsed.data.id, {
      status: bodyParsed.data.status,
    });
    return sendSuccess(reply, card);
  },

  async toggleSpending(
    request: FastifyRequest<{
      Params: CardIdParams;
      Body: unknown;
    }>,
    reply: FastifyReply
  ) {
    const paramParsed = cardIdParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      const msg =
        paramParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid card ID";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const bodyParsed = toggleCardSpendingSchema.safeParse(request.body);
    if (!bodyParsed.success) {
      const msg =
        bodyParsed.error.errors.map((e) => e.message).join("; ") ||
        "Invalid payload: spendingEnabled must be boolean";
      return sendError(reply, ErrorCodes.VALIDATION_ERROR, msg, 400);
    }
    const card = await cardsService.toggleSpending(paramParsed.data.id, {
      spendingEnabled: bodyParsed.data.spendingEnabled,
    });
    return sendSuccess(reply, card);
  },
};
