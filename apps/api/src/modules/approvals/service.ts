import type {
  ApprovalRequest,
  ApproveApprovalInput,
  DeclineApprovalInput,
} from "./types.js";
import type { Transaction } from "../transactions/types.js";
import { approvalsRepository } from "./repository.js";
import { approvalEvents } from "./events.js";
import { NotFoundError } from "../../core/errors/index.js";
import { AppError } from "../../core/errors/index.js";
import { ErrorCodes } from "../../core/constants/errorCodes.js";

export interface ApproveDeclineResult {
  approval: ApprovalRequest;
  transaction: Transaction;
}

export const approvalsService = {
  async listApprovals(status?: string): Promise<ApprovalRequest[]> {
    return approvalsRepository.listApprovals(status);
  },

  async getApprovalById(id: string): Promise<ApprovalRequest> {
    const approval = await approvalsRepository.getApprovalById(id);
    if (!approval) {
      throw new NotFoundError(`Approval request ${id} not found`);
    }
    return approval;
  },

  async getApprovalByTransactionId(transactionId: string): Promise<ApprovalRequest> {
    const approval = await approvalsRepository.getApprovalByTransactionId(transactionId);
    if (!approval) {
      throw new NotFoundError(
        `No approval request found for transaction ${transactionId}`
      );
    }
    return approval;
  },

  async approveApprovalRequest(
    id: string,
    input: ApproveApprovalInput
  ): Promise<ApproveDeclineResult> {
    const approval = await approvalsRepository.getApprovalById(id);
    if (!approval) {
      throw new NotFoundError(`Approval request ${id} not found`);
    }
    if (approval.status !== "PENDING") {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        `Approval request is already ${approval.status}`,
        400
      );
    }
    const transaction = await approvalsRepository.getTransactionById(
      approval.transactionId
    );
    if (!transaction) {
      throw new NotFoundError(`Transaction ${approval.transactionId} not found`);
    }
    if (transaction.approvalStatus !== "PENDING") {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        "Transaction is not pending approval",
        400
      );
    }
    try {
      const result = await approvalsRepository.approveApprovalRequest(id, input);
      approvalEvents.emitApproved(result.approval.id, result.transaction.id);
      approvalEvents.emitTransactionApproved(result.transaction.id);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Approval update failed";
      if (msg.includes("already") || msg.includes("not found")) {
        throw new AppError(ErrorCodes.BAD_REQUEST, msg, 400);
      }
      throw err;
    }
  },

  async declineApprovalRequest(
    id: string,
    input: DeclineApprovalInput
  ): Promise<ApproveDeclineResult> {
    const approval = await approvalsRepository.getApprovalById(id);
    if (!approval) {
      throw new NotFoundError(`Approval request ${id} not found`);
    }
    if (approval.status !== "PENDING") {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        `Approval request is already ${approval.status}`,
        400
      );
    }
    const transaction = await approvalsRepository.getTransactionById(
      approval.transactionId
    );
    if (!transaction) {
      throw new NotFoundError(`Transaction ${approval.transactionId} not found`);
    }
    if (transaction.approvalStatus !== "PENDING") {
      throw new AppError(
        ErrorCodes.BAD_REQUEST,
        "Transaction is not pending approval",
        400
      );
    }
    try {
      const result = await approvalsRepository.declineApprovalRequest(id, input);
      approvalEvents.emitDeclined(
        result.approval.id,
        result.transaction.id,
        input.decisionReason
      );
      approvalEvents.emitTransactionDeclined(
        result.transaction.id,
        input.decisionReason
      );
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Approval update failed";
      if (msg.includes("already") || msg.includes("not found")) {
        throw new AppError(ErrorCodes.BAD_REQUEST, msg, 400);
      }
      throw err;
    }
  },
};
