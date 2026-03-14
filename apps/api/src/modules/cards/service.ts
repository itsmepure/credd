import type {
  Card,
  CreateCardInput,
  UpdateCardStatusInput,
  ToggleCardSpendingInput,
} from "./types.js";
import { cardsRepository } from "./repository.js";
import { cardEvents } from "./events.js";
import { agentsRepository } from "../agents/repository.js";
import { accountsRepository } from "../accounts/repository.js";
import { NotFoundError } from "../../core/errors/index.js";
import { AppError } from "../../core/errors/index.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

const VALID_TRANSITIONS: Record<string, string[]> = {
  active: ["frozen", "terminated"],
  frozen: ["active"],
  terminated: [],
};

export const cardsService = {
  async createCard(input: CreateCardInput): Promise<Card> {
    const agent = await agentsRepository.findById(input.agentId);
    if (!agent) {
      throw new NotFoundError(`Agent ${input.agentId} not found`);
    }
    const account = await accountsRepository.getAccountById(input.accountId);
    if (!account) {
      throw new NotFoundError(`Account ${input.accountId} not found`);
    }
    if (account.agentId !== input.agentId) {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        "Account does not belong to the provided agent",
        400
      );
    }
    const card = await cardsRepository.createCard(input);
    cardEvents.emitCreated(card.id, card.agentId, card.accountId);
    return card;
  },

  async getCardById(id: string): Promise<Card> {
    const card = await cardsRepository.getCardById(id);
    if (!card) {
      throw new NotFoundError(`Card ${id} not found`);
    }
    return card;
  },

  async listCards(): Promise<Card[]> {
    return cardsRepository.listCards();
  },

  async listCardsByAccount(accountId: string): Promise<Card[]> {
    const account = await accountsRepository.getAccountById(accountId);
    if (!account) {
      throw new NotFoundError(`Account ${accountId} not found`);
    }
    return cardsRepository.listCardsByAccount(accountId);
  },

  async updateCardStatus(id: string, input: UpdateCardStatusInput): Promise<Card> {
    const card = await cardsRepository.getCardById(id);
    if (!card) {
      throw new NotFoundError(`Card ${id} not found`);
    }
    const allowed = VALID_TRANSITIONS[card.status];
    if (!allowed?.includes(input.status)) {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        `Invalid status transition from ${card.status} to ${input.status}. Allowed: ${allowed?.join(", ") ?? "none"}`,
        400
      );
    }
    const updated = await cardsRepository.updateCardStatus(id, input);
    cardEvents.emitStatusChanged(card.id, card.status, updated.status);
    return updated;
  },

  async toggleSpending(id: string, input: ToggleCardSpendingInput): Promise<Card> {
    const card = await cardsRepository.getCardById(id);
    if (!card) {
      throw new NotFoundError(`Card ${id} not found`);
    }
    if (card.status === "terminated") {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        "Cannot toggle spending on a terminated card",
        400
      );
    }
    const updated = await cardsRepository.updateSpendingEnabled(id, input);
    cardEvents.emitSpendingToggled(updated.id, updated.spendingEnabled);
    return updated;
  },
};
