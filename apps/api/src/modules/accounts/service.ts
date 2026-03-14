import type { Account, CreateAccountInput, UpdateAccountStatusInput } from "./types.js";
import { accountsRepository } from "./repository.js";
import { accountEvents } from "./events.js";
import { agentsRepository } from "../agents/repository.js";
import { NotFoundError } from "../../core/errors/index.js";
import { AppError } from "../../core/errors/index.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

const VALID_TRANSITIONS: Record<string, string[]> = {
  active: ["frozen", "closed"],
  frozen: ["active"],
  closed: [],
};

export const accountsService = {
  async createAccount(input: CreateAccountInput): Promise<Account> {
    const agent = await agentsRepository.findById(input.agentId);
    if (!agent) {
      throw new NotFoundError(`Agent ${input.agentId} not found`);
    }
    const account = await accountsRepository.createAccount({
      ...input,
      currency: input.currency,
    });
    accountEvents.emitCreated(account.id, account.agentId, account.currency);
    return account;
  },

  async getAccountById(id: string): Promise<Account> {
    const account = await accountsRepository.getAccountById(id);
    if (!account) {
      throw new NotFoundError(`Account ${id} not found`);
    }
    return account;
  },

  async listAccounts(): Promise<Account[]> {
    return accountsRepository.listAccounts();
  },

  async listAccountsByAgent(agentId: string): Promise<Account[]> {
    const agent = await agentsRepository.findById(agentId);
    if (!agent) {
      throw new NotFoundError(`Agent ${agentId} not found`);
    }
    return accountsRepository.listAccountsByAgent(agentId);
  },

  async updateAccountStatus(
    id: string,
    input: UpdateAccountStatusInput
  ): Promise<Account> {
    const account = await accountsRepository.getAccountById(id);
    if (!account) {
      throw new NotFoundError(`Account ${id} not found`);
    }
    const allowed = VALID_TRANSITIONS[account.status];
    if (!allowed?.includes(input.status)) {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        `Invalid status transition from ${account.status} to ${input.status}. Allowed: ${allowed?.join(", ") ?? "none"}`,
        400
      );
    }
    const updated = await accountsRepository.updateAccountStatus(id, input);
    accountEvents.emitStatusChanged(account.id, account.status, updated.status);
    return updated;
  },
};
