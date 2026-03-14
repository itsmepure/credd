import type {
  Transaction,
  ApprovalRequest,
  TransactionAttemptInput,
  TransactionDecisionResult,
  MatchedPolicy,
} from "./types.js";
import { transactionsRepository } from "./repository.js";
import { transactionEvents } from "./events.js";
import { agentsRepository } from "../agents/repository.js";
import { accountsRepository } from "../accounts/repository.js";
import { cardsRepository } from "../cards/repository.js";
import { merchantsRepository } from "../merchants/repository.js";
import { NotFoundError } from "../../core/errors/index.js";
import { AppError } from "../../core/errors/index.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";
import { evaluatePolicy } from "./engine/policyEvaluator.js";
import { resolveDecision } from "./engine/decisionResolver.js";

export interface AttemptTransactionResult {
  transaction: Transaction;
  decision: TransactionDecisionResult;
  approvalRequest: ApprovalRequest | null;
}

export const transactionsService = {
  async attemptTransaction(input: TransactionAttemptInput): Promise<AttemptTransactionResult> {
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
    if (account.status !== "active") {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        "Account is not active",
        400
      );
    }

    let card: Awaited<ReturnType<typeof cardsRepository.getCardById>> = null;
    if (input.cardId) {
      card = await cardsRepository.getCardById(input.cardId);
      if (!card) {
        throw new NotFoundError(`Card ${input.cardId} not found`);
      }
      if (card.accountId !== input.accountId) {
        throw new AppError(
          ErrorCodes.BAD_REQUEST,
          "Card does not belong to the provided account",
          400
        );
      }
      if (card.agentId !== input.agentId) {
        throw new AppError(
          ErrorCodes.BAD_REQUEST,
          "Card does not belong to the provided agent",
          400
        );
      }
      if (card.status !== "active") {
        throw new AppError(
          ErrorCodes.BAD_REQUEST,
          "Card is not active",
          400
        );
      }
      if (!card.spendingEnabled) {
        throw new AppError(
          ErrorCodes.BAD_REQUEST,
          "Card spending is disabled",
          400
        );
      }
    }

    if (input.merchantId) {
      const merchant = await merchantsRepository.findById(input.merchantId);
      if (!merchant) {
        throw new NotFoundError(`Merchant ${input.merchantId} not found`);
      }
    }

    const policies = await transactionsRepository.listPoliciesForTransactionContext(
      input.agentId,
      input.accountId,
      input.cardId ?? null
    );

    const ctx = {
      amountMinor: input.amountMinor,
      merchantId: input.merchantId ?? null,
      now: new Date(),
    };

    const matchedPolicies: MatchedPolicy[] = [];
    for (const policy of policies) {
      const result = evaluatePolicy(
        {
          policyId: policy.id,
          policyType: policy.type,
          configJson: policy.configJson,
        },
        ctx
      );
      matchedPolicies.push({
        policyId: policy.id,
        policyType: policy.type,
        outcome: result.outcome,
      });
    }

    const { result: decisionResult, reason: decisionReason } =
      resolveDecision(matchedPolicies);

    const now = new Date();
    let status: Transaction["status"];
    let decision: Transaction["decision"];
    let approvalStatus: Transaction["approvalStatus"];
    let declinedReason: string | null = null;
    let processedAt: Date | null = null;

    if (decisionResult === "ALLOW") {
      status = "approved";
      decision = "ALLOW";
      approvalStatus = "NOT_REQUIRED";
      processedAt = now;
    } else if (decisionResult === "DENY") {
      status = "declined";
      decision = "DENY";
      approvalStatus = "NOT_REQUIRED";
      declinedReason = decisionReason;
      processedAt = now;
    } else {
      status = "pending";
      decision = "REVIEW";
      approvalStatus = "PENDING";
    }

    const transaction = await transactionsRepository.createTransaction({
      agentId: input.agentId,
      accountId: input.accountId,
      cardId: input.cardId ?? null,
      merchantId: input.merchantId ?? null,
      direction: input.direction,
      amountMinor: input.amountMinor,
      currency: input.currency,
      status,
      decision,
      approvalStatus,
      declinedReason,
      processedAt,
      metadataJson: input.metadata ?? null,
    });

    let approvalRequest: ApprovalRequest | null = null;
    if (decisionResult === "REVIEW") {
      approvalRequest = await transactionsRepository.createApprovalRequest({
        transactionId: transaction.id,
        requestedByType: "SYSTEM",
        requestedReason: decisionReason,
      });
    }

    transactionEvents.emitAttempted(transaction.id, transaction.amountMinor);
    if (decisionResult === "ALLOW") {
      transactionEvents.emitApproved(transaction.id);
    } else if (decisionResult === "DENY") {
      transactionEvents.emitDeclined(transaction.id, declinedReason ?? undefined);
    } else {
      transactionEvents.emitApprovalRequested(
        approvalRequest!.id,
        transaction.amountMinor
      );
    }

    return {
      transaction,
      decision: {
        result: decisionResult,
        reason: decisionReason,
        matchedPolicies,
      },
      approvalRequest,
    };
  },

  async getTransactionById(id: string): Promise<Transaction> {
    const tx = await transactionsRepository.getTransactionById(id);
    if (!tx) {
      throw new NotFoundError(`Transaction ${id} not found`);
    }
    return tx;
  },

  async listTransactions(limit?: number): Promise<Transaction[]> {
    return transactionsRepository.listTransactions(limit);
  },

  async listTransactionsByAccount(
    accountId: string,
    limit?: number
  ): Promise<Transaction[]> {
    const account = await accountsRepository.getAccountById(accountId);
    if (!account) {
      throw new NotFoundError(`Account ${accountId} not found`);
    }
    return transactionsRepository.listTransactionsByAccount(accountId, limit);
  },

  async listTransactionsByAgent(
    agentId: string,
    limit?: number
  ): Promise<Transaction[]> {
    const agent = await agentsRepository.findById(agentId);
    if (!agent) {
      throw new NotFoundError(`Agent ${agentId} not found`);
    }
    return transactionsRepository.listTransactionsByAgent(agentId, limit);
  },
};
